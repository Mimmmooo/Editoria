// Download the text reading data into public/ocr, where the app reads it from. The files come
// from their own projects at a fixed version and are checked byte for byte, so every build has
// the same ones. Files that are there already and right are left alone. Runs before `npm run dev`
// and `npm run build`; see THIRD_PARTY_NOTICES.md for their licences. A file gets a new name when
// it changes, so that no browser keeps the old one, and files that are no longer used are removed.
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const folder = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "ocr");

const TESSDATA_FAST =
  "https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/87416418657359cb625c412a48b6e1d6d41c29bd";
const TESSDATA =
  "https://raw.githubusercontent.com/tesseract-ocr/tessdata/ced78752cc61322fb554c280d13360b35b8684e4";
const PP_OCR_V6 =
  "https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec_onnx/resolve/b8f84f0b80c529de40b4fbb3544b84fa7233a513";
const PP_OCR_V6_FINDER =
  "https://huggingface.co/PaddlePaddle/PP-OCRv6_small_det_onnx/resolve/28fe5895c24fd108c19eb3e8479f4ab385fbfc62";
const PG_OCR_BENGALI =
  "https://huggingface.co/loay/pg-ocr-bengali-v1/resolve/6bfef92b364edd1a82ab68764c528a9230e5afbb";

/**
 * The letters a PaddleOCR model reads, one on a line, from the list in its settings file. The
 * list's entries are plain or, for some signs, in single quotes with a quote written twice.
 */
function lettersOf(settings) {
  const lines = settings.toString("utf8").split("\n");
  let at = lines.findIndex((line) => /^\s*character_dict:\s*$/.test(line));
  if (at < 0) throw new Error("The model's settings have no list of letters.");
  const item = `${lines[at].match(/^\s*/)[0]}- `;
  const letters = [];
  for (at += 1; at < lines.length && lines[at].startsWith(item); at += 1) {
    const entry = lines[at].slice(item.length);
    letters.push(entry.startsWith("'") ? entry.slice(1, -1).replaceAll("''", "'") : entry);
  }
  return Buffer.from(`${letters.join("\n")}\n`, "utf8");
}

const FILES = [
  {
    name: "eng.traineddata",
    url: `${TESSDATA_FAST}/eng.traineddata`,
    sha256: "7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2",
  },
  {
    name: "Bengali.traineddata",
    url: `${TESSDATA_FAST}/script/Bengali.traineddata`,
    sha256: "d04c2064bd0ffcd18488c4048d40d88ab056185f3462c2337b52f9e6c51158e5",
  },
  {
    name: "ben.traineddata",
    url: `${TESSDATA}/ben.traineddata`,
    sha256: "6023b62209ffcc089452781ab963144f7b21cea78f61d1cfb0d98d490249f828",
  },
  {
    // PaddleOCR's PP-OCRv6 small recognition model, for Latin letters, numbers and signs.
    name: "latin-v6.onnx",
    url: `${PP_OCR_V6}/inference.onnx`,
    sha256: "5435fd747c9e0efe15a96d0b378d5bd157e9492ed8fd80edf08f30d02fa24634",
  },
  {
    // Its letters, from its settings.
    name: "latin-v6.txt",
    url: `${PP_OCR_V6}/inference.yml`,
    sha256: "ab078671bb49f06228eadccd34f1bb501e157f7a047095ffb943ba81512c77d1",
    make: lettersOf,
    madeSha256: "b5f2bfe2bdd9448429e3e82b51c789775d9b42f2403d082b00662eb77e401c5d",
  },
  {
    // PaddleOCR's PP-OCRv6 small text detection model, which finds the lines of text.
    name: "find-v6.onnx",
    url: `${PP_OCR_V6_FINDER}/inference.onnx`,
    sha256: "d73e0058b7a8086bbd57f3d10b8bcd4ff95363f67e06e2762b5e814fe9c9410e",
  },
  {
    // PG-OCR's Bengali recognition model, for Bangla and the Latin letters and numbers between it.
    name: "bangla-v1.onnx",
    url: `${PG_OCR_BENGALI}/model_int8.onnx`,
    sha256: "d4c6593d637ad147ca270cb277d382275ef51490fdd3b292f0685d6a0d5e4f89",
  },
  {
    name: "bangla-v1.json",
    url: `${PG_OCR_BENGALI}/vocab.json`,
    sha256: "f2cf01a8208012fa3a1071356dee3cc9a1489c737fab0568dda2a72c35a55aec",
  },
];

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function download(url) {
  let last;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      last = error;
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
    }
  }
  throw new Error(`Could not download ${url}: ${last?.message ?? last}`);
}

await mkdir(folder, { recursive: true });
for (const file of FILES) {
  const path = join(folder, file.name);
  const there = await readFile(path).catch(() => null);
  if (there && sha256(there) === (file.madeSha256 ?? file.sha256)) continue;
  console.log(`Downloading ${file.name}…`);
  let bytes = await download(file.url);
  if (sha256(bytes) !== file.sha256) {
    throw new Error(`${file.name} from ${file.url} is not the expected file.`);
  }
  if (file.make) {
    bytes = file.make(bytes);
    if (sha256(bytes) !== file.madeSha256) throw new Error(`${file.name} did not come out right.`);
  }
  await writeFile(`${path}.part`, bytes);
  await rename(`${path}.part`, path);
}
const wanted = new Set(FILES.map((file) => file.name));
for (const name of await readdir(folder)) {
  if (!wanted.has(name)) await rm(join(folder, name), { recursive: true, force: true });
}
