/**
 * On the website, the files that PDFs were opened from or saved to, so that Save can write the
 * changes into the same file. Only browsers with the File System Access API (Chrome and Edge on a
 * computer) can do that; the others download a new file each time.
 */

interface PickerType {
  description: string;
  accept: Record<string, string[]>;
}

interface WritableFile {
  write: (data: BlobPart) => Promise<void>;
  close: () => Promise<void>;
}

/** The parts of a `FileSystemFileHandle` used here. */
export interface FileHandle {
  name: string;
  getFile: () => Promise<File>;
  createWritable: () => Promise<WritableFile>;
  queryPermission?: (options: { mode: "readwrite" }) => Promise<PermissionState>;
  requestPermission?: (options: { mode: "readwrite" }) => Promise<PermissionState>;
}

interface PickerWindow {
  showOpenFilePicker?: (options: {
    multiple: boolean;
    types: PickerType[];
    excludeAcceptAllOption?: boolean;
  }) => Promise<FileHandle[]>;
  showSaveFilePicker?: (options: {
    suggestedName: string;
    types: PickerType[];
  }) => Promise<FileHandle>;
}

const PDF_TYPE: PickerType = { description: "PDF", accept: { "application/pdf": [".pdf"] } };
const picker = () => window as unknown as PickerWindow;

/** Whether this browser can write into a file on the computer. */
export const canWriteFiles = (): boolean =>
  typeof window !== "undefined" &&
  typeof picker().showSaveFilePicker === "function" &&
  typeof picker().showOpenFilePicker === "function";

/** The file each open document was read from or last saved to, by document id. */
const handles = new Map<string, FileHandle>();
/** Files just opened, by their contents, until their document is made. */
const opened = new WeakMap<Uint8Array, FileHandle>();

/** Whether a document is known to be in a file that Save can write into. */
export const hasOwnFile = (id: string): boolean => handles.has(id);

/** Whether the user closed a picker without choosing a file. */
export const isCancel = (error: unknown): boolean =>
  error instanceof DOMException && error.name === "AbortError";

/** Let the user choose PDFs, with the files they are in; null when this browser cannot. */
export async function pickPdfFiles(): Promise<Array<{ file: File; handle: FileHandle }> | null> {
  const show = picker().showOpenFilePicker;
  if (!canWriteFiles() || !show) return null;
  try {
    const chosen = await show({ multiple: true, types: [PDF_TYPE] });
    return await Promise.all(
      chosen.map(async (handle) => ({ file: await handle.getFile(), handle })),
    );
  } catch (error) {
    if (isCancel(error)) return [];
    throw error;
  }
}

/** Remember the file that `bytes` were read from, until its document is made. */
export const rememberOpened = (bytes: Uint8Array, handle: FileHandle): void => {
  opened.set(bytes, handle);
};

/** Give a new document the file its contents were read from, if that is known. */
export function claimOpened(id: string, bytes: Uint8Array): void {
  const handle = opened.get(bytes);
  if (!handle) return;
  handles.set(id, handle);
  opened.delete(bytes);
}

/**
 * The file to save a document into, allowed to be written: asked for now, right after the click,
 * as browsers ask only then. A document that has no file yet asks where to keep it. Null when
 * the user cancelled or did not allow it.
 */
export async function ownFile(id: string, suggestedName: string): Promise<FileHandle | null> {
  let handle = handles.get(id);
  try {
    if (!handle) {
      const show = picker().showSaveFilePicker;
      if (!show) return null;
      handle = await show({ suggestedName, types: [PDF_TYPE] });
    }
    if (handle.queryPermission && handle.requestPermission) {
      const allowed =
        (await handle.queryPermission({ mode: "readwrite" })) === "granted" ||
        (await handle.requestPermission({ mode: "readwrite" })) === "granted";
      if (!allowed) return null;
    }
    return handle;
  } catch (error) {
    if (isCancel(error)) return null;
    throw error;
  }
}

/** Write a document into the file `ownFile` gave, which is its file from then on. */
export async function writeFile(id: string, handle: FileHandle, bytes: Uint8Array) {
  const writable = await handle.createWritable();
  await writable.write(bytes as BlobPart);
  await writable.close();
  handles.set(id, handle);
}
