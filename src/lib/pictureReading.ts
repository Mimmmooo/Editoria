/**
 * When the text in pictures is read. A scanned page, or a photo of one, is read by itself, as its
 * text is all in its picture. The pictures in other pages are read only when asked for, with
 * "Read the text in this picture": a picture that is moved or resized then goes as it is, with no
 * words of its own to carry. A page asked for stays so, and is read again after its pictures
 * change, such as a picture moved or put in; so is a page that another program read before,
 * where only the pictures that have no text yet are read.
 */
import { pdfjsLib } from "./pdfjs";
import type { PDFPageProxy } from "./pdfjs";
import { IDENTITY, imageBoxes } from "./convert/pageShapes";
import { needsRecognition } from "./ocr/ocr";
import { pictureTextOf, readPictureText } from "./ocr/pictureText";
import type { PictureText } from "./ocr/pictureText";

/** A scan's picture covers at least this share of its page. */
const SCAN_COVER = 0.5;
/** A scan has fewer letters of real text than this, such as a page number stamped on it. */
const SCAN_LETTERS = 20;

const scans = new WeakMap<PDFPageProxy, Promise<boolean>>();
const readBefore = new WeakMap<PDFPageProxy, Promise<boolean>>();
/** The pages whose pictures the user asked to read, by document id. */
const asked = new Map<string, Set<number>>();

/** The user asked to read a picture of this page: its pictures are read from now on. */
export function askToRead(documentId: string, pageNumber: number): void {
  const pages = asked.get(documentId) ?? new Set<number>();
  pages.add(pageNumber);
  asked.set(documentId, pages);
}

/** Text modes that draw nothing, as programs that read pictures write their text. */
const UNSEEN_MODES = new Set([3, 7]);

/** Whether a program wrote the text it read from the page's pictures over them, invisibly. */
function hasReadText(page: PDFPageProxy): Promise<boolean> {
  let known = readBefore.get(page);
  if (!known) {
    known = page
      .getOperatorList()
      .then(({ fnArray, argsArray }) =>
        fnArray.some(
          (fn, index) =>
            fn === pdfjsLib.OPS.setTextRenderingMode &&
            UNSEEN_MODES.has(Number((argsArray[index] as unknown[] | null)?.[0])),
        ),
      )
      .catch(() => false);
    readBefore.set(page, known);
  }
  return known;
}

/**
 * Whether a page is a scan or a photo of a page, whose text is in its picture and not in the
 * PDF: one picture covers most of it and there is next to no text besides. A page whose letters
 * are drawn as shapes is read as a whole too.
 */
export function isScannedPage(page: PDFPageProxy): Promise<boolean> {
  let known = scans.get(page);
  if (!known) {
    known = (async () => {
      const content = await page.getTextContent();
      let text = "";
      const fontNames = new Set<string>();
      for (const item of content.items) {
        if (!("str" in item) || !item.str.trim()) continue;
        text += item.str;
        if (page.commonObjs.has(item.fontName)) {
          const { name } = page.commonObjs.get(item.fontName) as { name?: string };
          if (name) fontNames.add(name);
        }
      }
      if (text.replace(/\s+/g, "").length < SCAN_LETTERS) {
        const [x1, y1, x2, y2] = page.view;
        const area = Math.abs((x2 - x1) * (y2 - y1));
        const { fnArray, argsArray } = await page.getOperatorList();
        const pictures = imageBoxes(fnArray, argsArray as unknown[][], IDENTITY);
        const largest = Math.max(0, ...pictures.map(({ width, height }) => width * height));
        if (area > 0 && largest >= area * SCAN_COVER) return true;
      }
      return needsRecognition(page, text, [...fontNames]);
    })().catch(() => false);
    scans.set(page, known);
  }
  return known;
}

/** Whether the pictures of a page of this document are read without asking again. */
export async function readsItself(page: PDFPageProxy, documentId: string): Promise<boolean> {
  if (asked.get(documentId)?.has(page.pageNumber)) return true;
  return (await isScannedPage(page)) || (await hasReadText(page));
}

/**
 * The text read in a page's pictures, as far as it is wanted: what was read already, or, for a
 * page that `readsItself`, what is read now. Null for the pictures of another page, that nobody
 * asked to read, and when `signal` says the page is no longer wanted.
 */
export async function readIfWanted(
  page: PDFPageProxy,
  documentId: string,
  signal?: AbortSignal,
): Promise<PictureText | null> {
  const known = pictureTextOf(page);
  if (known) return known;
  return (await readsItself(page, documentId)) ? readPictureText(page, signal) : null;
}
