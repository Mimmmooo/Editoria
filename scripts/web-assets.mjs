#!/usr/bin/env node
// Turn the app's build in dist/ into the website (npm run build:web). The desktop app reads its
// fonts and dictionary from its own folder; the website gets copies it can download a piece at a
// time, and the files a web host and a browser need:
//
//   dist/fonts/              the fonts that come with the app, with their licences
//   dist/fonts/index.json    their faces, like the desktop app's list_fonts (fonts.rs)
//   dist/dictionary/         each block of a dictionary on its own (see src/lib/dictionary)
//   dist/_headers            caching and safety rules for Cloudflare Pages
//   dist/index.html          with an icon, a description and a web app manifest
//
// Only the website gets these: the desktop app keeps dist/ as `npm run build` leaves it.
import { gunzipSync } from "node:zlib";
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const tauri = join(root, "src-tauri");

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

if (!(await readFile(join(dist, "index.html"), "utf8").catch(() => ""))) {
  fail("dist/index.html is missing: run `npm run build` first.");
}

// ---- Fonts ----------------------------------------------------------------------------------

/** The tables of a font file, by tag. */
function tables(data) {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const count = view.getUint16(4);
  const found = new Map();
  for (let index = 0; index < count; index += 1) {
    const record = 12 + 16 * index;
    const tag = String.fromCharCode(...data.subarray(record, record + 4));
    found.set(tag, { offset: view.getUint32(record + 8), length: view.getUint32(record + 12) });
  }
  return { view, found };
}

/** Mac Roman covers the names of old fonts; their English names are plain ASCII. */
const macRoman = (bytes) => String.fromCharCode(...bytes);

/** The first of these names that is set, preferring US English, as fonts.rs `name_of`. */
function nameOf(data, { view, found }, ids) {
  const table = found.get("name");
  if (!table) return null;
  const count = view.getUint16(table.offset + 2);
  const strings = table.offset + view.getUint16(table.offset + 4);
  for (const id of ids) {
    let best = null;
    for (let index = 0; index < count; index += 1) {
      const record = table.offset + 6 + 12 * index;
      if (view.getUint16(record + 6) !== id) continue;
      const platform = view.getUint16(record);
      const encoding = view.getUint16(record + 2);
      const language = view.getUint16(record + 4);
      const start = strings + view.getUint16(record + 10);
      const bytes = data.subarray(start, start + view.getUint16(record + 8));
      let text = null;
      if (platform === 0 || (platform === 3 && [0, 1, 10].includes(encoding))) {
        text = new TextDecoder("utf-16be").decode(bytes);
      } else if (platform === 1 && encoding === 0) text = macRoman(bytes);
      if (text === null) continue;
      const rank = language === 0x0409 ? 0 : language === 0 ? 1 : 2;
      if (!best || rank < best.rank) best = { rank, text };
    }
    const text = best?.text.trim();
    if (text) return text;
  }
  return null;
}

/** Whether the font has a letter, from its Unicode character map (formats 4 and 12). */
function hasLetter({ view, found }, code) {
  const table = found.get("cmap");
  if (!table) return false;
  const count = view.getUint16(table.offset + 2);
  for (let index = 0; index < count; index += 1) {
    const record = table.offset + 4 + 8 * index;
    const platform = view.getUint16(record);
    const encoding = view.getUint16(record + 2);
    const unicode = platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10));
    if (!unicode) continue;
    const at = table.offset + view.getUint32(record + 4);
    const format = view.getUint16(at);
    if (format === 4) {
      const segments = view.getUint16(at + 6) / 2;
      const ends = at + 14;
      const starts = ends + segments * 2 + 2;
      const deltas = starts + segments * 2;
      const ranges = deltas + segments * 2;
      for (let segment = 0; segment < segments; segment += 1) {
        const end = view.getUint16(ends + segment * 2);
        if (code > end) continue;
        const start = view.getUint16(starts + segment * 2);
        if (code < start) break;
        const delta = view.getInt16(deltas + segment * 2);
        const rangeAt = ranges + segment * 2;
        const range = view.getUint16(rangeAt);
        let glyph;
        if (range === 0) glyph = (code + delta) & 0xffff;
        else {
          const raw = view.getUint16(rangeAt + range + (code - start) * 2);
          glyph = raw === 0 ? 0 : (raw + delta) & 0xffff;
        }
        if (glyph !== 0) return true;
        break;
      }
    } else if (format === 12) {
      const groups = view.getUint32(at + 12);
      for (let group = 0; group < groups; group += 1) {
        const entry = at + 16 + group * 12;
        const start = view.getUint32(entry);
        const end = view.getUint32(entry + 4);
        if (code >= start && code <= end) {
          if (view.getUint32(entry + 8) + (code - start) !== 0) return true;
          break;
        }
      }
    }
  }
  return false;
}

/** The face in a font file, as fonts.rs `faces_in` describes it, or null. */
function faceOf(data, path) {
  const font = tables(data);
  const family = nameOf(data, font, [16, 1]);
  if (!family || family.startsWith(".")) return null;
  const os2 = font.found.get("OS/2");
  const selection = os2 ? font.view.getUint16(os2.offset + 62) : 0;
  return {
    family,
    style: nameOf(data, font, [17, 2]) ?? "Regular",
    postscript: nameOf(data, font, [6]) ?? "",
    path,
    index: 0,
    weight: os2 ? font.view.getUint16(os2.offset + 4) : 400,
    // Italic or oblique.
    italic: (selection & 1) !== 0 || (selection & (1 << 9)) !== 0,
    cff: font.found.has("CFF ") || font.found.has("CFF2"),
    bundled: true,
    // Ka and the vowel sign i: a real Bangla font, not one with a few stray letters.
    bengali: hasLetter(font, 0x0995) && hasLetter(font, 0x09bf),
  };
}

async function filesIn(folder) {
  const entries = await readdir(folder, { withFileTypes: true, recursive: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath ?? entry.path, entry.name))
    .sort();
}

const fontsIn = join(tauri, "fonts");
const fontsOut = join(dist, "fonts");
await rm(fontsOut, { recursive: true, force: true });
const faces = [];
let fontFiles = 0;
for (const file of await filesIn(fontsIn)) {
  const path = relative(fontsIn, file).split(sep).join("/");
  if (!/\.(ttf|otf|txt)$/i.test(path)) continue;
  await mkdir(dirname(join(fontsOut, path)), { recursive: true });
  await copyFile(file, join(fontsOut, path));
  if (path.toLowerCase().endsWith(".txt")) continue;
  const data = new Uint8Array(await readFile(file));
  if (String.fromCharCode(...data.subarray(0, 4)) === "ttcf") {
    console.warn(`${path} is a font collection, which the website cannot offer: left out.`);
    continue;
  }
  const face = faceOf(data, path);
  if (face) faces.push(face);
  fontFiles += 1;
}
// The order and the doubles of list_fonts.
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
faces.sort(
  (a, b) =>
    compare(a.family.toLowerCase(), b.family.toLowerCase()) ||
    Number(a.italic) - Number(b.italic) ||
    a.weight - b.weight,
);
const listed = faces.filter(
  (face, index) =>
    index === 0 || face.family !== faces[index - 1].family || face.style !== faces[index - 1].style,
);
await writeFile(join(fontsOut, "index.json"), JSON.stringify(listed));
const families = new Set(listed.map((face) => face.family)).size;
console.log(`Fonts: ${listed.length} faces of ${families} families (${fontFiles} files).`);

// ---- Dictionary -------------------------------------------------------------------------------

const dictionaryOut = join(dist, "dictionary");
await rm(dictionaryOut, { recursive: true, force: true });
for (const language of ["en", "bn"]) {
  const index = await readFile(join(tauri, "dictionary", `${language}.index`));
  const blocks = JSON.parse(gunzipSync(index).toString("utf8"));
  const dict = await readFile(join(tauri, "dictionary", `${language}.dict`));
  const folder = join(dictionaryOut, language);
  await mkdir(folder, { recursive: true });
  await writeFile(join(dictionaryOut, `${language}.index`), index);
  let covered = 0;
  for (const [, offset, length] of blocks) {
    if (offset !== covered || offset + length > dict.length) {
      fail(`dictionary/${language}.dict does not match its index at ${offset}.`);
    }
    await writeFile(join(folder, `${offset}.bin`), dict.subarray(offset, offset + length));
    covered = offset + length;
  }
  if (covered !== dict.length) fail(`dictionary/${language}.dict is longer than its index.`);
  console.log(`Dictionary ${language}: ${blocks.length} blocks.`);
}

// ---- The page, its icon and the web host's rules ------------------------------------------------

await copyFile(join(tauri, "icons", "128x128.png"), join(dist, "icon-128.png"));
await copyFile(join(tauri, "icons", "icon.png"), join(dist, "icon-512.png"));
const description =
  "Read, mark up, organize, create and convert PDFs in your browser. Free and open source; your files stay on your device.";
await writeFile(
  join(dist, "manifest.webmanifest"),
  `${JSON.stringify(
    {
      name: "Editoria",
      short_name: "Editoria",
      description,
      start_url: "/",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: "#4f46e5",
      icons: [
        { src: "/icon-128.png", sizes: "128x128", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    null,
    2,
  )}\n`,
);
const page = await readFile(join(dist, "index.html"), "utf8");
const head = [
  `<meta name="description" content="${description}"/>`,
  '<meta name="theme-color" content="#4f46e5"/>',
  '<link rel="icon" type="image/png" href="/icon-128.png"/>',
  '<link rel="apple-touch-icon" href="/icon-512.png"/>',
  '<link rel="manifest" href="/manifest.webmanifest"/>',
].join("");
if (!page.includes("</head>")) fail("dist/index.html has no </head>.");
if (!page.includes('rel="manifest"')) {
  await writeFile(join(dist, "index.html"), page.replace("</head>", `${head}</head>`));
}

// Files with a hash in their name never change; the others are checked again now and then.
await writeFile(
  join(dist, "_headers"),
  `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/fonts/*
  Cache-Control: public, max-age=604800
/dictionary/*
  Cache-Control: public, max-age=604800
/ocr/*
  Cache-Control: public, max-age=604800
`,
);

// Cloudflare Pages takes files of up to 25 MiB.
const LIMIT = 25 * 1024 * 1024;
const all = await filesIn(dist);
let total = 0;
for (const file of all) {
  const { size } = await stat(file);
  total += size;
  if (size > LIMIT) fail(`${relative(dist, file)} is larger than 25 MiB, too large for the website.`);
}
console.log(`Website: ${all.length} files, ${(total / 1024 / 1024).toFixed(1)} MB in dist/.`);
