/**
 * The tables of spreadsheets (.xlsx and .csv), for the basic Excel to PDF conversion: the values
 * as they are shown, sheet by sheet, without colours, borders or charts.
 */
import JSZip from "jszip";
import { decodeText, unescapeXml } from "./basicOffice";
import type { TextBlock } from "./textLayout";

/** The rows of a CSV file. The separator is a comma, a semicolon or a tab, whichever is used. */
export function csvToRows(text: string): string[][] {
  const body = text.replace(/^\ufeff/, "");
  const firstLine = body.slice(0, body.search(/\r|\n|$/));
  const outsideQuotes = firstLine.replace(/"[^"]*"/g, "");
  const separator = [",", ";", "\t"]
    .map((candidate) => ({ candidate, count: outsideQuotes.split(candidate).length - 1 }))
    .sort((a, b) => b.count - a.count)[0];
  const comma = separator.count > 0 ? separator.candidate : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let at = 0; at < body.length; at += 1) {
    const character = body[at];
    if (quoted) {
      if (character !== '"') cell += character;
      else if (body[at + 1] === '"') {
        cell += '"';
        at += 1;
      } else quoted = false;
    } else if (character === '"' && cell === "") quoted = true;
    else if (character === comma) {
      row.push(cell);
      cell = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && body[at + 1] === "\n") at += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += character;
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return trimRows(rows);
}

/** Without empty rows and columns at the end. */
function trimRows(rows: string[][]): string[][] {
  const filled = (cell: string | undefined) => cell !== undefined && cell.trim() !== "";
  let last = rows.length;
  while (last > 0 && !rows[last - 1].some(filled)) last -= 1;
  const kept = rows.slice(0, last);
  let columns = 0;
  for (const row of kept) {
    for (let column = row.length; column > columns; column -= 1) {
      if (filled(row[column - 1])) {
        columns = column;
        break;
      }
    }
  }
  return kept.map((row) => Array.from({ length: columns }, (_, column) => row[column] ?? ""));
}

/** "AB12" → column 27 (counted from 0). */
function columnOf(reference: string): number {
  let column = 0;
  for (const letter of /^[A-Z]+/i.exec(reference)?.[0].toUpperCase() ?? "") {
    column = column * 26 + (letter.charCodeAt(0) - 64);
  }
  return column - 1;
}

/** The text of an element that may be split into runs: <t> pieces, without phonetic guides. */
const runsText = (xml: string) =>
  [...xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "").matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)]
    .map(([, text]) => unescapeXml(text))
    .join("");

const attribute = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];

/** How the built-in number formats show numbers, where it is not as a plain number. */
const BUILT_IN: Record<number, NumberStyle> = {
  9: "percent",
  10: "percent",
  14: "date",
  15: "date",
  16: "date",
  17: "date",
  18: "time",
  19: "time",
  20: "time",
  21: "time",
  22: "datetime",
  45: "time",
  46: "time",
  47: "time",
};

type NumberStyle = "date" | "time" | "datetime" | "percent" | "number";

/** How each cell style shows numbers. */
function numberStyles(stylesXml: string | undefined): NumberStyle[] {
  if (!stylesXml) return [];
  const custom = new Map<number, string>();
  for (const [tag] of stylesXml.matchAll(/<numFmt\b[^>]*>/g)) {
    const id = Number(attribute(tag, "numFmtId"));
    custom.set(id, unescapeXml(attribute(tag, "formatCode") ?? ""));
  }
  const cellXfs = /<cellXfs\b[\s\S]*?<\/cellXfs>/.exec(stylesXml)?.[0] ?? "";
  return [...cellXfs.matchAll(/<xf\b[^>]*>/g)].map(([tag]) => {
    const id = Number(attribute(tag, "numFmtId") ?? 0);
    const code = custom.get(id);
    if (code === undefined) return BUILT_IN[id] ?? "number";
    // Text in quotes and colours in brackets are not part of the pattern.
    const pattern = code.replace(/"[^"]*"|\[[^\]]*\]|\\./g, "");
    if (/%/.test(pattern)) return "percent";
    const date = /[dy]/i.test(pattern) || /m{3,}/i.test(pattern);
    const time = /[hs]/i.test(pattern);
    if (date && time) return "datetime";
    if (date) return "date";
    return time ? "time" : "number";
  });
}

const twoDigits = (value: number) => String(value).padStart(2, "0");

/** A number as the sheet shows it, roughly: dates as dates, no floating-point noise. */
function showNumber(value: number, style: NumberStyle, base1904: boolean): string {
  if (!Number.isFinite(value)) return String(value);
  if (style === "percent") return `${Number((value * 100).toPrecision(12))}%`;
  if (style === "number") return String(Number(value.toPrecision(15)));
  // Days since 1899-12-30 (or 1904-01-01), with the time of day as the fraction.
  const epoch = base1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 30);
  const when = new Date(epoch + Math.round(value * 86400) * 1000);
  const date = `${when.getUTCFullYear()}-${twoDigits(when.getUTCMonth() + 1)}-${twoDigits(when.getUTCDate())}`;
  const time = `${twoDigits(when.getUTCHours())}:${twoDigits(when.getUTCMinutes())}`;
  if (style === "date") return date;
  if (style === "time") return time;
  return `${date} ${time}`;
}

/** Where a relationship points, as a path in the package. */
function resolvePart(folder: string, target: string): string {
  if (target.startsWith("/")) return target.slice(1);
  const parts = `${folder}/${target}`.split("/");
  const resolved: string[] = [];
  for (const part of parts) {
    if (part === "..") resolved.pop();
    else if (part && part !== ".") resolved.push(part);
  }
  return resolved.join("/");
}

/** The relationships of a part: id → path. */
export async function partRelations(
  archive: JSZip,
  part: string,
): Promise<Map<string, { path: string; type: string }>> {
  const slash = part.lastIndexOf("/");
  const folder = part.slice(0, slash);
  const xml = await archive.file(`${folder}/_rels/${part.slice(slash + 1)}.rels`)?.async("string");
  const relations = new Map<string, { path: string; type: string }>();
  for (const [tag] of xml?.matchAll(/<Relationship\b[^>]*>/g) ?? []) {
    const id = attribute(tag, "Id");
    const target = attribute(tag, "Target");
    if (!id || !target || attribute(tag, "TargetMode") === "External") continue;
    relations.set(id, {
      path: resolvePart(folder, unescapeXml(target)),
      type: attribute(tag, "Type") ?? "",
    });
  }
  return relations;
}

/** The visible sheets of an .xlsx file, each a name and its rows of values. */
export async function xlsxToSheets(
  bytes: Uint8Array,
): Promise<Array<{ name: string; rows: string[][] }>> {
  let archive: JSZip;
  try {
    archive = await JSZip.loadAsync(bytes);
  } catch {
    throw new Error("This spreadsheet could not be read.");
  }
  const workbook = await archive.file("xl/workbook.xml")?.async("string");
  if (!workbook) throw new Error("This spreadsheet could not be read.");
  const relations = await partRelations(archive, "xl/workbook.xml");
  const base1904 = /<workbookPr\b[^>]*\sdate1904="(1|true)"/.test(workbook);

  const sharedXml = await archive.file("xl/sharedStrings.xml")?.async("string");
  const shared = [...(sharedXml?.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>|<si\s*\/>/g) ?? [])].map(
    ([, inner]) => (inner ? runsText(inner) : ""),
  );
  const styles = numberStyles(await archive.file("xl/styles.xml")?.async("string"));

  const sheets: Array<{ name: string; rows: string[][] }> = [];
  for (const [tag] of workbook.matchAll(/<sheet\b[^>]*>/g)) {
    if (/\sstate="(hidden|veryHidden)"/.test(tag)) continue;
    const id = attribute(tag, "r:id") ?? /\s\w+:id="([^"]*)"/.exec(tag)?.[1];
    const path = id ? relations.get(id)?.path : undefined;
    const xml = path ? await archive.file(path)?.async("string") : undefined;
    if (!xml) continue;
    const rows: string[][] = [];
    for (const [, rowTag, rowBody = ""] of xml.matchAll(
      /<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g,
    )) {
      const number = Number(attribute(rowTag, "r"));
      const index = Number.isInteger(number) && number > 0 ? number - 1 : rows.length;
      // Rows that only have a style are left out of the file; keep their place.
      while (rows.length < index) rows.push([]);
      const row: string[] = [];
      for (const [, cellTag, cellBody = ""] of rowBody.matchAll(
        /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,
      )) {
        const reference = attribute(cellTag, "r");
        const column = reference ? columnOf(reference) : row.length;
        const type = attribute(cellTag, "t");
        const raw = /<v>([^<]*)<\/v>/.exec(cellBody)?.[1];
        let value = "";
        if (type === "inlineStr")
          value = runsText(/<is>([\s\S]*?)<\/is>/.exec(cellBody)?.[1] ?? "");
        else if (raw === undefined) value = "";
        else if (type === "s") value = shared[Number(raw)] ?? "";
        else if (type === "b") value = raw === "1" ? "TRUE" : "FALSE";
        else if (type === "str" || type === "e") value = unescapeXml(raw);
        else {
          const style = styles[Number(attribute(cellTag, "s") ?? 0)] ?? "number";
          value = showNumber(Number(raw), style, base1904);
        }
        if (column >= 0) row[column] = value;
      }
      rows[index] = Array.from(row, (cell) => cell ?? "");
    }
    sheets.push({
      name: unescapeXml(attribute(tag, "name") ?? `Sheet ${sheets.length + 1}`),
      rows: trimRows(rows),
    });
  }
  return sheets;
}

/** A spreadsheet as headings and tables: one sheet after the other, each on new pages. */
export async function sheetToBlocks(
  bytes: Uint8Array,
  extension: string,
  title: string,
): Promise<TextBlock[]> {
  if (extension === "csv") {
    const rows = csvToRows(decodeText(bytes));
    return rows.length > 0
      ? [
          { text: title, level: 1 },
          { text: "", level: 0, rows },
        ]
      : [];
  }
  const sheets = (await xlsxToSheets(bytes)).filter(({ rows }) => rows.length > 0);
  return sheets.flatMap(({ name, rows }, index) => [
    { text: name, level: 1, ...(index > 0 && { newPage: true }) },
    { text: "", level: 0, rows },
  ]);
}
