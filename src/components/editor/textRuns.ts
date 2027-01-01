import { detectFont, familyOfName, turnedBox, unionBoxes } from "../../lib/annotations";
import type { Box, FontFamily } from "../../lib/annotations";
import type { ActualTextSource } from "../../lib/convert/actualText";
import { joinBanglaPieces, drawnText } from "../../lib/convert/banglaPieces";
import { readShapes } from "../../lib/convert/pageShapes";
import { readTextContent } from "../../lib/convert/pdfExport";
import { loadDocumentFont } from "../../lib/documentFonts";
import type { PdfFontObject } from "../../lib/documentFonts";
import { joinLinePieces } from "../../lib/linePieces";
import { measureInk } from "../../lib/measureText";
import { offLevel } from "../../lib/ocr/frames";
import { needsRecognition, recognizePage } from "../../lib/ocr/ocr";
import { lookOfText } from "../../lib/ocr/textLook";
import { LEGACY_BANGLA_FONT, hasBrokenBangla, withFittedSizes } from "../../lib/ocr/ocrLines";
import type { OcrLine } from "../../lib/ocr/ocrLines";
import { readIfWanted } from "../../lib/pictureReading";
import { findPageObjects, noteObject, slantedObject } from "../../lib/pageObjects";
import type { PageObject } from "../../lib/pageObjects";
import type { RunWord } from "./textParts";
import { READ_TEXT_FONT } from "../../lib/pdf/blankFont";
import { pdfjsLib } from "../../lib/pdfjs";
import type { PDFPageProxy } from "../../lib/pdfjs";
import { BENGALI, NEEDS_SHAPING } from "../../lib/scripts";
import { ensureWebFontsFor } from "../../lib/systemFonts";
import { TextColors, textColorOps } from "../../lib/textColors";
import { NOTHING_HIDDEN, hiddenText, layersOf } from "../../lib/underPictures";

/** A line of the page's original text that "Edit text" can replace. */
export interface TextRun {
  text: string;
  box: Box;
  x: number;
  /** Width of the text on the page, in points. */
  width: number;
  /** Name of the PDF's font, such as "ABCDEF+Georgia-Bold". */
  fontName?: string;
  /** The PDF's own font, when it can be typed with. */
  face?: string | null;
  baseline: number;
  fontSize: number;
  font: FontFamily;
  bold: boolean;
  italic: boolean;
  /** The colour the PDF draws the text in, when it is one plain colour. */
  color?: string;
  /** The pieces the line came in, when there are several. */
  pieces?: TextRun[];
  /** Read from a picture: the kind of font is only known once its letters are looked at. */
  read?: boolean;
  /** Its words and where they stand, when that is known. */
  words?: RunWord[];
  /**
   * Text that runs up the page (90) or down it (270), turned that many degrees anticlockwise
   * around (`x`, `baseline`); `width` is its length. It is replaced as a whole line.
   */
  turn?: 90 | 270;
}

/** The kind of each font taken from a PDF, by the name it is loaded under, once it is known. */
const kindsOfFaces = new Map<string, FontFamily | null>();

/**
 * Whether a font of the PDF is a serif, sans-serif or monospaced one, from how its letters look:
 * its name does not always tell, and PDFs often do not say. The text is drawn in it and compared
 * with the standard fonts, as letters in pictures are. Null when the text is too short to tell.
 */
function kindOfFace(face: string, text: string): FontFamily | null {
  if (kindsOfFaces.has(face)) return kindsOfFaces.get(face)!;
  const sample = text.trim().slice(0, 40);
  if ((sample.match(/[A-Za-z]/g) ?? []).length < 4) return null;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  const font = `40px "${face.replace(/["\\]/g, "")}"`;
  context.font = font;
  canvas.width = Math.min(4000, Math.ceil(context.measureText(sample).width) + 40);
  canvas.height = 100;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#000000";
  context.font = font;
  context.fillText(sample, 20, 65);
  const kind = lookOfText(sample, context.getImageData(0, 0, canvas.width, canvas.height))?.font;
  canvas.width = 0;
  kindsOfFaces.set(face, kind ?? null);
  return kind ?? null;
}

/** Lines read from the page's picture, for pages whose letters are only shapes. */
async function recognizedRuns(page: PDFPageProxy): Promise<TextRun[]> {
  // Text on pages saved sideways cannot be replaced in place.
  if (page.rotate % 360 !== 0) return [];
  return runsOfLines(page, (await recognizePage(page)).lines);
}

/** Which quarter turn a line read from a picture runs at: up (90) or down (270) the page. */
function quarterTurnOf(angle = 0): 90 | 270 | undefined {
  const way = ((angle % 360) + 360) % 360;
  if (Math.abs(way - 90) < 8) return 90;
  if (Math.abs(way - 270) < 8) return 270;
  return undefined;
}

async function runsOfLines(page: PDFPageProxy, all: OcrLine[]): Promise<TextRun[]> {
  // Level text, and text that runs up or down the page, can be replaced in place.
  const lines = all.filter((line) => offLevel(line.angle) < 8 && !line.stacked);
  const turned = all.filter((line) => !line.stacked && quarterTurnOf(line.angle));
  const [originX, originY] = page.view;
  await Promise.all([
    ensureWebFontsFor("ক", { font: "serif" }),
    ensureWebFontsFor("a", { font: "serif" }),
  ]);
  const level = runsOfLevelLines(lines, originX, originY);
  if (turned.length === 0) return level;
  return [...level, ...runsOfTurnedLines(turned, originX, originY)];
}

/** Lines read from a picture that run up or down the page, as lines to replace whole. */
function runsOfTurnedLines(lines: OcrLine[], originX: number, originY: number): TextRun[] {
  // Sizes are fitted to the lines as they read: their height is how wide they are on the page.
  const sizes = withFittedSizes(
    lines.map((line) => ({
      ...line,
      box: [0, 0, line.box[3] - line.box[1], line.box[2] - line.box[0]] as Box,
    })),
    (text) => measureInk(text, "serif"),
  ).map((line) => line.size);
  return lines.map((read, index): TextRun => {
    const line = { ...read, size: sizes[index] };
    const turn = quarterTurnOf(line.angle)!;
    // Letters reach a little past both ends of what was read, as a Q's tail does.
    const ends = line.size * 0.35;
    const box: Box = [
      line.box[0] + originX - 1.5,
      line.box[1] + originY - ends,
      line.box[2] + originX + 1.5,
      line.box[3] + originY + ends,
    ];
    // The letters stand on their baseline, with what hangs below it on the other side: the line
    // starts at the bottom right of what was read when it runs up, at the top left when it runs
    // down.
    const hangs = BENGALI.test(line.text) || /[gjpqy,;]/.test(line.text);
    const below = Math.min(line.size * (hangs ? 0.22 : 0.02), (line.box[2] - line.box[0]) / 3);
    return {
      text: line.text,
      box,
      x: turn === 90 ? line.box[2] + originX - below : line.box[0] + originX + below,
      width: line.width,
      baseline: turn === 90 ? line.box[1] + originY : line.box[3] + originY,
      fontSize: line.size,
      font: "serif",
      bold: false,
      italic: false,
      color: line.color,
      read: true,
      turn,
    };
  });
}

function runsOfLevelLines(lines: OcrLine[], originX: number, originY: number): TextRun[] {
  return withFittedSizes(lines, (text) => measureInk(text, "serif")).map((line) => ({
    text: line.text,
    box: [
      line.box[0] + originX - 1.5,
      line.box[1] + originY - 1.5,
      line.box[2] + originX + 1.5,
      line.box[3] + originY + 1.5,
    ],
    x: line.x + originX,
    width: line.width,
    baseline: line.baseline + originY,
    fontSize: line.size,
    font: "serif",
    bold: false,
    italic: false,
    color: line.color,
    read: true,
    words: wordsOfLine(line, originX),
  }));
}

/** The words of a line read from a picture, where they stand on the page. */
function wordsOfLine(line: OcrLine, originX: number): RunWord[] | undefined {
  const words = line.words.filter((word) => word.text.trim());
  const ordered = words.every(
    (word, index) => index === 0 || word.box[0] >= words[index - 1].box[0],
  );
  // Only when they make up the line's text, in its order.
  if (
    !ordered ||
    words.map((word) => word.text.trim()).join(" ") !== line.text.trim().split(/\s+/).join(" ")
  ) {
    return undefined;
  }
  return words.map((word) => ({
    text: word.text.trim(),
    x: word.box[0] + originX,
    end: word.box[2] + originX,
  }));
}

/** Lines of text inside the pictures of a page that has text of its own as well. */
export async function loadPictureRuns(
  page: PDFPageProxy,
  runs: TextRun[],
  documentId: string,
): Promise<TextRun[]> {
  if (page.rotate % 360 !== 0) return [];
  // Pictures that nobody asked to read, and that are not a scan, have no text to offer yet.
  const lines = (await readIfWanted(page, documentId))?.lines ?? [];
  if (lines.length === 0) return [];
  const read = await runsOfLines(page, lines);
  // Text of the page that the picture hides where they meet does not stand in its way.
  const { hidden } = await layersOf(page);
  return read.filter(
    (run) =>
      !runs.some(
        (other) =>
          overlaps(run.box, other.box) &&
          !hidden([
            Math.max(run.box[0], other.box[0]),
            other.box[1],
            Math.min(run.box[2], other.box[2]),
            other.box[3],
          ]),
      ),
  );
}

/**
 * The pictures and drawings of a page, and its text that runs sideways, which "Select and move"
 * takes hold of besides the lines from `loadTextRuns`.
 */
export async function loadPageObjects(page: PDFPageProxy): Promise<PageObject[]> {
  const { fnArray, argsArray } = await page.getOperatorList();
  const view = page.view as Box;
  const objects = findPageObjects(page.pageNumber, fnArray, argsArray as unknown[][], view);
  const content = await page.getTextContent();
  for (const item of content.items) {
    if (!("str" in item) || !item.str.trim()) continue;
    const transform = item.transform as number[];
    if (isUpright(transform)) continue;
    if (page.commonObjs.has(item.fontName)) {
      const { name } = page.commonObjs.get(item.fontName) as { name?: string };
      if (name && READ_TEXT_FONT.test(name)) continue;
    }
    const object = slantedObject(page.pageNumber, transform, item.width);
    if (object) objects.push(object);
  }
  const notes = (await page.getAnnotations()) as Array<Parameters<typeof noteObject>[1]>;
  objects.push(...notes.flatMap((note) => noteObject(page.pageNumber, note) ?? []));
  return objects;
}

/** Resolves when an element scrolls into view; rejects when given up before that. */
export const untilVisible = (element: Element, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      resolve();
    });
    observer.observe(element);
    signal.addEventListener("abort", () => {
      observer.disconnect();
      reject(new Error("The page is no longer shown."));
    });
  });

/** Only upright, unmirrored text can be replaced in place. */
const isUpright = ([a, b, c, d]: number[]) =>
  Math.abs(b) <= 0.01 && Math.abs(c) <= 0.01 && a > 0 && d > 0;

/** Text turned a quarter round, unmirrored: up the page (90) or down it (270). */
const turnOf = ([a, b, c, d]: number[]): 90 | 270 | undefined => {
  if (Math.abs(a) > 0.01 || Math.abs(d) > 0.01 || Math.abs(Math.abs(b) - Math.abs(c)) > 0.01) {
    return undefined;
  }
  if (b > 0 && c < 0) return 90;
  if (b < 0 && c > 0) return 270;
  return undefined;
};

const overlaps = (a: Box, b: Box) =>
  Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 &&
  Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 2;

export async function loadTextRuns(
  page: PDFPageProxy,
  actualTexts?: ActualTextSource,
  beforeRecognizing?: () => Promise<void>,
): Promise<TextRun[]> {
  // Building the drawing operations loads the page's fonts, which carry their real names.
  const operators = await page.getOperatorList().catch(() => undefined);
  const colors = operators
    ? TextColors.fromOperators(
        operators.fnArray,
        operators.argsArray,
        textColorOps(pdfjsLib.OPS as unknown as Record<string, number>),
      )
    : undefined;
  // Bangla and other complex scripts come with their real text in /ActualText.
  const content = actualTexts
    ? await readTextContent(page, page.pageNumber - 1, actualTexts)
    : await page.getTextContent();
  const argsArray = (operators?.argsArray ?? []) as unknown[][];
  const fnArray = operators?.fnArray ?? [];
  const drawn = drawnText(fnArray, argsArray);
  // Text under a picture painted over it cannot be seen: it is not there to take hold of.
  const hidden = operators
    ? await hiddenText(page, fnArray, argsArray, page.view as Box, drawn)
    : NOTHING_HIDDEN;
  const runs: TextRun[] = [];
  const fontNames = new Set<string>();
  for (const item of content.items) {
    if (!("str" in item) || !item.str.trim()) continue;
    const look = colors?.lookOf(item.str);
    // Text drawn invisibly, as other programs put what they read over a picture, cannot be seen:
    // the picture shows it. It is not lifted off or drawn again when the picture moves.
    if (look?.invisible) continue;
    const color = look?.color;
    const [, b, , d, e, f] = item.transform as number[];
    const turn = isUpright(item.transform as number[])
      ? undefined
      : turnOf(item.transform as number[]);
    if (!isUpright(item.transform as number[]) && !turn) continue;
    const fontSize = turn ? Math.abs(b) : d;
    let fontObject: PdfFontObject | undefined;
    try {
      if (page.commonObjs.has(item.fontName)) {
        fontObject = page.commonObjs.get(item.fontName) as PdfFontObject;
      }
    } catch {
      fontObject = undefined;
    }
    // Invisible text over a picture: the picture itself is read instead, for size and colour.
    if (fontObject?.name && READ_TEXT_FONT.test(fontObject.name)) continue;
    // Only text that runs across tells whether the page must be read from its picture.
    if (fontObject?.name && !turn) fontNames.add(fontObject.name);
    const detected = detectFont(
      fontObject?.name,
      content.styles[item.fontName]?.fontFamily,
      fontObject,
    );
    // Bangla vowel signs and marks reach further above, below and past the ends of the line
    // than Latin letters.
    const [below, above, side] = BENGALI.test(item.str) ? [0.35, 1.12, 0.12] : [0.28, 0.95, 0];
    const box: Box = turnedBox(
      [
        e - 1 - fontSize * side,
        f - fontSize * below,
        e + item.width + 1 + fontSize * side,
        f + fontSize * above,
      ],
      turn,
      [e, f],
    );
    if (hidden(box)) continue;
    // Joined letters of Bangla need the rules of a full font, which PDFs leave out.
    const face = NEEDS_SHAPING.test(item.str) ? null : await loadDocumentFont(fontObject);
    // A font whose name does not tell its kind: its letters do. Letters it lacks are typed in a
    // font of that kind, so they must not be sans-serif in a serif line.
    if (face && !familyOfName(fontObject?.name)) {
      detected.family = kindOfFace(face, item.str) ?? detected.family;
    }
    runs.push({
      text: item.str,
      box,
      x: e,
      width: item.width,
      fontName: fontObject?.name,
      face,
      baseline: f,
      fontSize,
      font: detected.family,
      bold: detected.bold,
      italic: detected.italic,
      color,
      ...(turn && { turn }),
    });
  }
  // Short lines tell too little: they take the kind found in longer lines of the same font.
  for (const run of runs) {
    const kind = run.face && !familyOfName(run.fontName) && kindsOfFaces.get(run.face);
    if (kind) run.font = kind;
  }
  const borders = readShapes(fnArray, argsArray).segments;
  // Text that runs up or down the page stays as its pieces, and apart from what runs across.
  const turned = runs.filter((run) => run.turn);
  const level = runs.filter((run) => !run.turn);
  // One line of Bangla often comes in many pieces; it is replaced as a whole.
  const bangla: TextRun[] = level.some((run) => BENGALI.test(run.text))
    ? joinBanglaPieces(
        level.map((run) => ({ ...run, y: run.baseline, size: run.fontSize })),
        drawn,
        (one, other) =>
          one.fontName === other.fontName ||
          // English words and digits in a Bangla line are mostly in another font.
          (BENGALI.test(one.text) !== BENGALI.test(other.text) &&
            one.bold === other.bold &&
            one.italic === other.italic &&
            (!one.color || !other.color || one.color === other.color)),
        {
          lines: borders,
          merge: (into, added) => {
            into.box = unionBoxes([into.box, added.box]);
            into.color ??= added.color;
          },
        },
      )
    : level;
  // So does a line with ligatures.
  const joined: TextRun[] = joinLinePieces(bangla, drawn, borders);
  const text = joined.map((run) => run.text).join(" ");
  const broken = hasBrokenBangla(text);
  if (!broken && !(await needsRecognition(page, text, [...fontNames]))) {
    return [...joined, ...turned];
  }
  await beforeRecognizing?.();
  const read = await recognizedRuns(page);
  // Text whose letters are unknown gives way to what was read; real text stays as it is.
  const legacy = [...fontNames].some((name) => LEGACY_BANGLA_FONT.test(name));
  if (broken && read.length > 0) {
    // Broken Bangla is read from the page instead; other text stays as it is, with its fonts.
    // What is read keeps the name of the PDF's font there, to be typed in that font or its
    // look-alike, but not a font of the old Bangla keyboards: those hold other letters.
    const bangla = read
      .filter((line) => BENGALI.test(line.text))
      .map((line) => {
        const under = joined.find(
          (run) =>
            run.fontName &&
            BENGALI.test(run.text) &&
            !LEGACY_BANGLA_FONT.test(run.fontName) &&
            overlaps(line.box, run.box),
        );
        return under ? { ...line, fontName: under.fontName } : line;
      });
    const others = joined.filter(
      (run) => !BENGALI.test(run.text) && !bangla.some((line) => overlaps(line.box, run.box)),
    );
    const rest = read.filter(
      (line) => !BENGALI.test(line.text) && !others.some((run) => overlaps(line.box, run.box)),
    );
    // Turned Bangla is broken as well, and is not read.
    return [...bangla, ...rest, ...others, ...turned.filter((run) => !BENGALI.test(run.text))];
  }
  const real = legacy || /[\ue000-\uf8ff\ufffd]/.test(text) ? [] : joined;
  const realTurned = legacy ? [] : turned.filter((run) => !/[\ue000-\uf8ff\ufffd]/.test(run.text));
  return [
    ...read.filter((run) => !real.some((other) => overlaps(run.box, other.box))),
    ...real,
    ...realTurned.filter((run) => !read.some((other) => overlaps(run.box, other.box))),
  ];
}
