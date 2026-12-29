import type { Pixels } from "../pageColors";
import type { Grey } from "./prepare";
import type { FoundLine } from "./finding";
import {
  BANGLA_SHAPE,
  LATIN_SHAPE,
  blockOf,
  cropOf,
  turnedBlockOf,
  turnedCropOf,
} from "./latinReading";
import type { Crop, Letter, Shape } from "./latinReading";
import type { RecognizedBlock } from "./ocrLines";
import type { Piece } from "./pieces";
import type { LatinAnswer, LatinRequest } from "./latinWorker";
import { isTouch } from "../screen";

/**
 * Two more engines, each with a model of its own. One reads Latin letters, numbers and signs more
 * exactly than the first engine in small, blurred and compressed pictures; the other reads Bangla
 * more exactly. Each gets other things wrong than the first engine, so the readings correct each
 * other. Without them (a very old system), the first engine reads alone.
 */

/** A line that takes longer than this means that the engine does not work here. */
const TOO_LONG_MS = 60_000;
const IDLE_MS = 60_000;

/**
 * Engines of one kind reading the pieces of one picture side by side; each takes about 60 MB, too
 * much for two on a phone or tablet.
 */
const ENGINES = !isTouch() && (navigator.hardwareConcurrency || 2) >= 4 ? 2 : 1;

const absolute = (path: string) => new URL(path, document.baseURI).href;

const surenessOf = (block: RecognizedBlock | undefined) =>
  block?.paragraphs[0].lines[0].confidence ?? 0;

const isClear = (block: RecognizedBlock | undefined) => surenessOf(block) >= 85;

type Block = RecognizedBlock | undefined;

/** Reading pieces of pictures with one model, in workers that start when they are needed. */
function readerOf(model: string, alphabet: string, shape: Shape) {
  let workers: Worker[] = [];
  let starting: Promise<Worker[]> | undefined;
  let broken = false;
  let next = 0;
  let busy = 0;
  let idleTimer: ReturnType<typeof setTimeout> | undefined;
  const waiting = new Map<number, (answer: LatinAnswer) => void>();
  /** The model and its letters, fetched once for all the engines while they start. */
  let files: Promise<{ bytes: ArrayBuffer; letters: string }> | undefined;

  async function fetchFiles() {
    const [bytes, letters] = await Promise.all(
      [model, alphabet].map(async (path) => {
        const response = await fetch(absolute(path));
        if (!response.ok) throw new Error(`${path}: ${response.status}`);
        return response;
      }),
    );
    return { bytes: await bytes.arrayBuffer(), letters: await letters.text() };
  }

  function stop() {
    for (const worker of workers) worker.terminate();
    workers = [];
    starting = undefined;
    for (const done of waiting.values()) done({ id: -1, error: "stopped" });
    waiting.clear();
  }

  function ask(engine: Worker, request: Omit<LatinRequest, "id">, moved: Transferable[] = []) {
    const id = (next += 1);
    return new Promise<LatinAnswer>((resolve) => {
      const timer = setTimeout(() => {
        broken = true;
        stop();
      }, TOO_LONG_MS);
      waiting.set(id, (answer) => {
        clearTimeout(timer);
        resolve(answer);
      });
      engine.postMessage({ ...request, id } as LatinRequest, moved);
    });
  }

  async function startOne(): Promise<Worker> {
    const started = new Worker(new URL("./latinWorker.ts", import.meta.url), { type: "module" });
    started.onmessage = (event: MessageEvent<LatinAnswer>) => {
      waiting.get(event.data.id)?.(event.data);
      waiting.delete(event.data.id);
    };
    started.onerror = () => {
      broken = true;
      stop();
    };
    workers.push(started);
    const { bytes, letters } = await (files ??= fetchFiles());
    const copy = bytes.slice(0);
    const json = alphabet.endsWith(".json");
    const answer = await ask(started, { model: copy, alphabet: letters, json }, [copy]);
    if ("error" in answer) throw new Error(answer.error);
    return started;
  }

  function engines(): Promise<Worker[]> {
    if (broken) return Promise.resolve([]);
    starting ??= Promise.all(Array.from({ length: ENGINES }, startOne))
      .catch(() => {
        broken = true;
        stop();
        return [];
      })
      .finally(() => {
        files = undefined;
      });
    return starting;
  }

  /**
   * The parts of an evened-out picture that `cropAt` gives, read by this engine, as the first
   * engine gives its results. Nothing when the engine cannot run.
   */
  async function readEach(
    count: number,
    cropAt: (at: number, blank: number) => Crop,
    blockAt: (at: number, letters: Letter[], steps: number, crop: Crop) => Block,
    /** Whether the part is so short that more paper around it may help. */
    isShort: (at: number) => boolean,
  ): Promise<RecognizedBlock[] | undefined> {
    busy += 1;
    clearTimeout(idleTimer);
    try {
      const readers = await engines();
      if (readers.length === 0) return undefined;
      const blocks: Block[] = [];
      let failed = false;
      let taken = 0;
      // Each engine takes the next part when it is done with one.
      await Promise.all(
        readers.map(async (reader) => {
          while (!failed && taken < count) {
            const at = taken;
            taken += 1;
            const readOnce = async (blank: number) => {
              const crop = cropAt(at, blank);
              const { data, width, height, planes } = crop;
              const answer = await ask(reader, { data, width, height, planes }, [data.buffer]);
              if ("error" in answer) failed = true;
              if (!("letters" in answer)) return undefined;
              return blockAt(at, answer.letters, answer.steps, crop);
            };
            blocks[at] = await readOnce(0);
            // A letter or digit on its own is often only seen with more paper around it.
            if (!failed && isShort(at) && !isClear(blocks[at])) {
              const again = await readOnce(1);
              if (surenessOf(again) > surenessOf(blocks[at])) blocks[at] = again;
            }
          }
        }),
      );
      return failed ? undefined : blocks.filter((block) => block !== undefined);
    } finally {
      busy -= 1;
      // They stop when no picture has been read for a while.
      if (busy === 0) idleTimer = setTimeout(stop, IDLE_MS);
    }
  }

  return {
    /** Pieces of text of an evened-out picture. */
    pieces: (pixels: Pixels, pieces: Piece[]) =>
      readEach(
        pieces.length,
        (at, blank) => cropOf(pixels, pieces[at], blank, shape),
        (at, letters, steps, crop) => blockOf(letters, steps, crop, pieces[at]),
        (at) => pieces[at].x1 - pieces[at].x0 < (pieces[at].y1 - pieces[at].y0) * 1.5,
      ),
    /** Lines found in a grey picture, also slightly turned ones. */
    lines: (picture: Grey, lines: FoundLine[]) =>
      readEach(
        lines.length,
        (at) => turnedCropOf(picture, lines[at], shape),
        (at, letters, steps, crop) => turnedBlockOf(letters, steps, crop, lines[at]),
        () => false,
      ),
  };
}

/** Latin letters, numbers and signs, with PaddleOCR's PP-OCRv6 model. */
const latin = readerOf("ocr/latin-v6.onnx", "ocr/latin-v6.txt", LATIN_SHAPE);
export const readLatin = latin.pieces;
export const readLatinLines = latin.lines;

/** Bangla, and the Latin letters and numbers between it, with PG-OCR's Bengali model. */
const bangla = readerOf("ocr/bangla-v1.onnx", "ocr/bangla-v1.json", BANGLA_SHAPE);
export const readBangla = bangla.pieces;
export const readBanglaLines = bangla.lines;
