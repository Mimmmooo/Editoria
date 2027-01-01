/**
 * Fonts inside PDFs number their letters in their own way. pdf.js turns them into usable font
 * files, but with private codes for the letters. These helpers give such a file an ordinary
 * character map, so the PDF's own font can be typed with and written into the PDF again.
 */

interface Table {
  tag: string;
  data: Uint8Array;
}

const view = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

function readTables(font: Uint8Array): { version: number; tables: Table[] } {
  const data = view(font);
  const tables: Table[] = [];
  for (let index = 0; index < data.getUint16(4); index += 1) {
    const at = 12 + index * 16;
    const offset = data.getUint32(at + 8);
    tables.push({
      tag: String.fromCharCode(...font.subarray(at, at + 4)),
      data: font.subarray(offset, offset + data.getUint32(at + 12)),
    });
  }
  return { version: data.getUint32(0), tables };
}

/** Character code to glyph number, from the format 4 and 12 parts of a cmap table. */
export function readCmap(cmap: Uint8Array): Map<number, number> {
  const data = view(cmap);
  const glyphs = new Map<number, number>();
  for (let index = 0; index < data.getUint16(2); index += 1) {
    const start = data.getUint32(4 + index * 8 + 4);
    const format = data.getUint16(start);
    if (format === 4) {
      const size = data.getUint16(start + 6);
      for (let segment = 0; segment < size; segment += 2) {
        const last = data.getUint16(start + 14 + segment);
        const first = data.getUint16(start + 16 + size + segment);
        const delta = data.getUint16(start + 16 + size * 2 + segment);
        const rangeAt = start + 16 + size * 3 + segment;
        const range = data.getUint16(rangeAt);
        for (let code = first; code <= last && code < 0xffff; code += 1) {
          let glyph = code;
          if (range) {
            const at = rangeAt + range + (code - first) * 2;
            glyph = at + 2 <= cmap.length ? data.getUint16(at) : 0;
            if (glyph === 0) continue;
          }
          glyph = (glyph + delta) & 0xffff;
          if (glyph) glyphs.set(code, glyph);
        }
      }
    } else if (format === 12) {
      for (let group = 0; group < data.getUint32(start + 12); group += 1) {
        const at = start + 16 + group * 12;
        const first = data.getUint32(at);
        const last = Math.min(data.getUint32(at + 4), 0x10ffff);
        for (let code = first; code <= last; code += 1) {
          glyphs.set(code, data.getUint32(at + 8) + code - first);
        }
      }
    }
  }
  return glyphs;
}

/** A cmap table with one Unicode (format 12) part. */
export function writeCmap(glyphs: Map<number, number>): Uint8Array {
  const entries = [...glyphs].sort((a, b) => a[0] - b[0]);
  const groups: Array<[first: number, last: number, glyph: number]> = [];
  for (const [code, glyph] of entries) {
    const group = groups.at(-1);
    if (group && code === group[1] + 1 && glyph === group[2] + code - group[0]) group[1] = code;
    else groups.push([code, code, glyph]);
  }
  const out = new Uint8Array(12 + 16 + groups.length * 12);
  const data = view(out);
  data.setUint16(2, 1);
  data.setUint16(4, 3);
  data.setUint16(6, 10);
  data.setUint32(8, 12);
  data.setUint16(12, 12);
  data.setUint32(16, 16 + groups.length * 12);
  data.setUint32(24, groups.length);
  groups.forEach((group, index) =>
    group.forEach((value, part) => data.setUint32(28 + index * 12 + part * 4, value)),
  );
  return out;
}

function checksum(bytes: Uint8Array): number {
  let sum = 0;
  for (let index = 0; index < bytes.length; index += 4) {
    sum =
      (sum +
        (((bytes[index] << 24) |
          ((bytes[index + 1] ?? 0) << 16) |
          ((bytes[index + 2] ?? 0) << 8) |
          (bytes[index + 3] ?? 0)) >>>
          0)) >>>
      0;
  }
  return sum;
}

function writeTables(version: number, tables: Table[]): Uint8Array {
  const sorted = [...tables].sort((a, b) => (a.tag < b.tag ? -1 : 1));
  const header = 12 + sorted.length * 16;
  const size = sorted.reduce((total, { data }) => total + ((data.length + 3) & ~3), header);
  const out = new Uint8Array(size);
  const data = view(out);
  const power = Math.floor(Math.log2(sorted.length));
  data.setUint32(0, version);
  data.setUint16(4, sorted.length);
  data.setUint16(6, 16 << power);
  data.setUint16(8, power);
  data.setUint16(10, sorted.length * 16 - (16 << power));
  let offset = header;
  sorted.forEach((table, index) => {
    const at = 12 + index * 16;
    for (let letter = 0; letter < 4; letter += 1) out[at + letter] = table.tag.charCodeAt(letter);
    data.setUint32(at + 4, checksum(table.data));
    data.setUint32(at + 8, offset);
    data.setUint32(at + 12, table.data.length);
    out.set(table.data, offset);
    offset += (table.data.length + 3) & ~3;
  });
  return out;
}

/**
 * A glyph that draws nothing and is as wide as the PDF's space (in thousandths of the font size),
 * or as a usual space when that width is not known. Undefined when the font has none.
 */
function blankGlyph(tables: Table[], width: number | undefined): number | undefined {
  const table = (tag: string) => {
    const found = tables.find((item) => item.tag === tag);
    return found && view(found.data);
  };
  const [head, hhea, hmtx, loca, maxp] = ["head", "hhea", "hmtx", "loca", "maxp"].map(table);
  if (!head || !hhea || !hmtx || !loca || !maxp) return undefined;
  const unit = head.getUint16(18) / 1000;
  const long = head.getUint16(50) !== 0;
  const measured = hhea.getUint16(34);
  const size = long ? 4 : 2;
  const count = Math.min(maxp.getUint16(4), loca.byteLength / size - 1, hmtx.byteLength / 4);
  const start = (glyph: number) => (long ? loca.getUint32(glyph * 4) : loca.getUint16(glyph * 2));
  for (let glyph = 1; glyph < count && glyph < measured; glyph += 1) {
    if (start(glyph) !== start(glyph + 1)) continue;
    const advance = hmtx.getUint16(glyph * 4) / unit;
    if (width ? Math.abs(advance - width) < 2 : advance >= 200 && advance <= 350) return glyph;
  }
  return undefined;
}

/** The pieces of a CFF INDEX, the list that CFF fonts keep their parts in; and where it ends. */
function cffIndex(cff: Uint8Array, at: number): { items: Uint8Array[]; end: number } | null {
  if (at + 2 > cff.length) return null;
  const count = (cff[at] << 8) | cff[at + 1];
  if (count === 0) return { items: [], end: at + 2 };
  const size = cff[at + 2];
  if (size < 1 || size > 4) return null;
  const offset = (index: number) => {
    let value = 0;
    for (let byte = 0; byte < size; byte += 1)
      value = value * 256 + cff[at + 3 + index * size + byte];
    return value;
  };
  const base = at + 2 + (count + 1) * size;
  const end = base + offset(count);
  if (end > cff.length) return null;
  const items = Array.from({ length: count }, (_, index) =>
    cff.subarray(base + offset(index), base + offset(index + 1)),
  );
  return { items, end };
}

/** Where a CFF font's outlines are, from the first font of its Top DICT (operator 17). */
function cffCharStrings(cff: Uint8Array): Uint8Array[] | null {
  const names = cffIndex(cff, cff[2]);
  const tops = names && cffIndex(cff, names.end);
  const top = tops?.items[0];
  if (!top) return null;
  const operands: number[] = [];
  for (let at = 0; at < top.length; ) {
    const byte = top[at];
    if (byte <= 21) {
      const operator = byte === 12 ? 1200 + top[at + 1] : byte;
      at += byte === 12 ? 2 : 1;
      if (operator === 17) return cffIndex(cff, operands[operands.length - 1])?.items ?? null;
      operands.length = 0;
    } else if (byte === 28) {
      operands.push(((top[at + 1] << 24) >> 16) | top[at + 2]);
      at += 3;
    } else if (byte === 29) {
      operands.push((top[at + 1] << 24) | (top[at + 2] << 16) | (top[at + 3] << 8) | top[at + 4]);
      at += 5;
    } else if (byte === 30) {
      // A real number: nibbles up to an 0xf.
      at += 1;
      while (at < top.length && (top[at] & 0x0f) !== 0x0f && top[at] >> 4 !== 0x0f) at += 1;
      at += 1;
      operands.push(0);
    } else if (byte >= 32 && byte <= 246) {
      operands.push(byte - 139);
      at += 1;
    } else if (byte >= 247 && byte <= 250) {
      operands.push((byte - 247) * 256 + top[at + 1] + 108);
      at += 2;
    } else if (byte >= 251 && byte <= 254) {
      operands.push(-(byte - 251) * 256 - top[at + 1] - 108);
      at += 2;
    } else return null;
  }
  return null;
}

const sameBytes = (one: Uint8Array, other: Uint8Array) =>
  one.length === other.length && one.every((byte, index) => byte === other[index]);

/**
 * The glyph that pdf.js shows for letters the font lacks: a copy of the empty box (glyph 0), which
 * it adds at the end of the font. Its character map points every missing letter there. When the
 * last glyph is a letter of its own, there is none.
 */
function missingGlyph(tables: Table[]): number | undefined {
  const find = (tag: string) => tables.find((table) => table.tag === tag)?.data;
  const [maxp, head, loca, glyf, cff] = ["maxp", "head", "loca", "glyf", "CFF "].map(find);
  if (!maxp) return undefined;
  const last = view(maxp).getUint16(4) - 1;
  if (last < 1) return undefined;
  // Fonts with PostScript outlines: the copy draws the same as the box. Without outlines to
  // compare, it is taken to be there, as pdf.js mostly adds it.
  if (!glyf || !loca || !head) {
    const outlines = cff && cffCharStrings(cff);
    if (!outlines || outlines.length <= last) return last;
    return sameBytes(outlines[0], outlines[last]) ? last : undefined;
  }
  const places = view(loca);
  const start = (glyph: number) =>
    view(head).getUint16(50) ? places.getUint32(glyph * 4) : places.getUint16(glyph * 2) * 2;
  if ((last + 2) * (view(head).getUint16(50) ? 4 : 2) > loca.length) return undefined;
  const box = glyf.subarray(start(0), start(1));
  const copy = glyf.subarray(start(last), start(last + 1));
  const length = Math.min(box.length, copy.length);
  // They may differ in padding at the end.
  return Math.abs(box.length - copy.length) < 4 &&
    box.subarray(0, length).every((byte, index) => byte === copy[index])
    ? last
    : undefined;
}

/**
 * The font file with a character map made from what the PDF says about its letters: `toUnicode`
 * and `toFontChar` give, for every code used in the PDF, its text and its code in the file.
 * Null when no letter can be mapped. `widths` are the widths of those codes, for the space: pdf.js
 * leaves it out of the file's character map because it draws nothing.
 */
export function withUnicodeMap(
  font: Uint8Array,
  toUnicode: ArrayLike<string | number | undefined>,
  toFontChar: ArrayLike<number | undefined>,
  widths: ArrayLike<number | undefined> = [],
): Uint8Array | null {
  const { version, tables } = readTables(font);
  const cmap = tables.find((table) => table.tag === "cmap");
  if (!cmap) return null;
  const glyphs = readCmap(cmap.data);
  const missing = missingGlyph(tables);
  const mapped = new Map<number, number>();
  let spaceWidth: number | undefined;
  for (const key of Object.keys(toUnicode)) {
    const code = Number(key);
    const value = toUnicode[code];
    const text = typeof value === "number" ? String.fromCodePoint(value) : value;
    // Joined letters such as "ffi" have no code of their own.
    if (!text || [...text].length !== 1) continue;
    const letter = text.codePointAt(0)!;
    if (letter === 0x20) spaceWidth ??= widths[code];
    // Without a code in the file, a space is not the letter that happens to have its number.
    if (letter === 0x20 && toFontChar[code] === undefined) continue;
    const glyph = glyphs.get(toFontChar[code] ?? code);
    if (glyph && glyph !== missing && letter >= 0x20 && !mapped.has(letter))
      mapped.set(letter, glyph);
  }
  if (mapped.size === 0) return null;
  if (!mapped.has(0x20)) {
    const blank = blankGlyph(tables, spaceWidth);
    if (blank) mapped.set(0x20, blank);
  }
  if (mapped.has(0x20)) mapped.set(0xa0, mapped.get(0x20)!);
  return writeTables(
    version,
    tables.map((table) => (table === cmap ? { tag: "cmap", data: writeCmap(mapped) } : table)),
  );
}
