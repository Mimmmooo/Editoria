import { fileNameFromPath, isPdfPath } from "./pdf/pdfFiles";
import { canWriteFiles, hasOwnFile, ownFile, writeFile } from "./fileHandles";
import { useDocumentStore } from "../store/documentStore";
import { logError } from "./log";
import { finishTyping } from "./pendingTyping";
import { runPdfOperation } from "./pdfOperationsClient";
import { isDesktop, saveBytes, writeFileAt } from "./platform";
import type { PdfDocumentEntry } from "../store/documentStore";
import { loadAnnotationFonts } from "./systemFonts";
import { fingerprint } from "./work/pack";
import { makeSearchable } from "./ocr/searchablePdf";
import { usePreferencesStore } from "../store/preferencesStore";

const IMAGE = new TextEncoder().encode("/Image");
const SUBTYPE = new TextEncoder().encode("/Subtype");
const SPACE = new Set([0x00, 0x09, 0x0a, 0x0c, 0x0d, 0x20]);
const isNameLetter = (byte: number) =>
  (byte >= 0x30 && byte <= 0x39) ||
  (byte >= 0x41 && byte <= 0x5a) ||
  (byte >= 0x61 && byte <= 0x7a);
const isAt = (bytes: Uint8Array, word: Uint8Array, at: number) =>
  at >= 0 && word.every((byte, index) => bytes[at + index] === byte);

/**
 * Whether the PDF has a picture. Pictures are streams, and streams are never packed into other
 * objects, so "/Subtype /Image" is always in the file as it is.
 */
export function hasPictures(bytes: Uint8Array): boolean {
  for (let at = bytes.indexOf(0x2f); at >= 0; at = bytes.indexOf(0x2f, at + 1)) {
    // "/I" first: most names are left at once.
    if (bytes[at + 1] !== 0x49 || !isAt(bytes, IMAGE, at)) continue;
    // "/ImageB" and the like are other names.
    if (isNameLetter(bytes[at + IMAGE.length])) continue;
    let end = at;
    while (end > 0 && SPACE.has(bytes[end - 1])) end -= 1;
    if (isAt(bytes, SUBTYPE, end - SUBTYPE.length)) return true;
  }
  return false;
}

/**
 * The PDF with the text read from its pictures and scans written into it, invisibly, so it can be
 * selected and searched in every PDF program. Pages read before are ready at once. When reading
 * fails, the PDF is written as it is: the pictures are what matters.
 */
async function withPictureText(bytes: Uint8Array): Promise<Uint8Array> {
  if (!usePreferencesStore.getState().preferences.readPictures || !hasPictures(bytes)) return bytes;
  const store = useDocumentStore.getState();
  try {
    const result = await makeSearchable(bytes, (done, total) =>
      store.setStatus(`Writing the text of the pictures into the PDF: page ${done} of ${total}…`),
    );
    return result.bytes;
  } catch (error) {
    logError("Writing the text of the pictures failed:", error);
    return bytes;
  } finally {
    store.setStatus("");
  }
}

/** The PDF file of a document: its edits and the text of its pictures written in. */
async function fileOf(doc: PdfDocumentEntry): Promise<Uint8Array> {
  // Annotations drawn in Edit mode stay editable in the app and are written into the file.
  const marked =
    doc.annotations.length > 0
      ? await runPdfOperation(
          "applyAnnotations",
          doc.bytes,
          doc.annotations,
          await loadAnnotationFonts(doc.annotations),
        )
      : doc.bytes;
  return withPictureText(marked);
}

/**
 * Write one open document as a PDF file, with the app busy meanwhile. `write` puts the file
 * somewhere and gives its path or name, or null when the user cancelled. Returns true when it
 * was written, false when cancelled or it failed (the error is shown in the app).
 */
async function writeDocument(
  id: string,
  write: (doc: PdfDocumentEntry, bytes: Uint8Array) => Promise<string | null>,
): Promise<boolean> {
  finishTyping();
  const store = useDocumentStore.getState();
  const doc = store.documents.find((entry) => entry.id === id);
  if (!doc) return false;

  store.setBusy(true);
  store.setError("");
  try {
    const bytes = await fileOf(doc);
    const savedPath = await write(doc, bytes);
    if (!savedPath) return false;
    const isPath = /[\\/]/.test(savedPath);
    store.markSaved(
      doc.id,
      isPath ? savedPath : doc.path,
      fileNameFromPath(savedPath),
      fingerprint(bytes),
    );
    return true;
  } catch (error) {
    logError(`Saving ${doc.name} failed:`, error);
    store.setError(error instanceof Error ? error.message : String(error));
    return false;
  } finally {
    useDocumentStore.getState().setBusy(false);
  }
}

/** Ask where to write one open document as a new PDF file: see `writeDocument`. */
export const exportDocument = (id: string): Promise<boolean> =>
  writeDocument(id, (doc, bytes) => saveBytes(bytes, doc.name));

/**
 * Whether Save can write the changes into the file the document is in, or, for one in no file
 * yet, ask once where to keep it. The website can only in Chrome and Edge on a computer.
 */
export const canSaveDocument = (): boolean => isDesktop() || canWriteFiles();

/** The file on the computer that a document is in, when Save can write into it. */
const ownPath = (doc: PdfDocumentEntry): string | null =>
  isDesktop() && doc.path && isPdfPath(doc.path) ? doc.path : null;

/** The name of the file Save writes a document into; null when it asks where, the first time. */
export const saveTarget = (doc: PdfDocumentEntry): string | null =>
  ownPath(doc) || (!isDesktop() && hasOwnFile(doc.id)) ? doc.name : null;

/**
 * Write the changes into the document's own file, without asking. A document in no file yet,
 * such as one made in the app, asks once where to keep it. See `writeDocument`.
 */
export async function saveDocument(id: string): Promise<boolean> {
  const doc = useDocumentStore.getState().documents.find((entry) => entry.id === id);
  if (!doc) return false;
  if (isDesktop()) {
    const path = ownPath(doc);
    if (!path) return exportDocument(id);
    return writeDocument(id, async (_, bytes) => {
      await writeFileAt(path, bytes);
      return path;
    }).then((saved) => noteSaved(id, saved));
  }
  // The browser asks to allow writing right after the click, before the file is made.
  const handle = await ownFile(id, doc.name).catch((error: unknown) => {
    useDocumentStore.getState().setError(error instanceof Error ? error.message : String(error));
    return null;
  });
  if (!handle) return false;
  return writeDocument(id, async (_, bytes) => {
    await writeFile(id, handle, bytes);
    return handle.name;
  }).then((saved) => noteSaved(id, saved));
}

/** Tell that the changes are in the file now. */
function noteSaved(id: string, saved: boolean): boolean {
  const store = useDocumentStore.getState();
  const doc = store.documents.find((entry) => entry.id === id);
  if (saved && doc) store.setNote(`Saved into ${doc.name}.`);
  return saved;
}
