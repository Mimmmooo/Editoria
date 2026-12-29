import type { Grey } from "./prepare";
import type { FindAnswer, FindRequest } from "./findWorker";
import type { FoundLine } from "./finding";

/**
 * Where the lines of text are in a picture, found by a model: also white words on a coloured
 * button, a time beside a message and the lines of a photographed page, which the dark ink alone
 * does not show. Without it (a very old system), nothing is found this way.
 */

/** A picture that takes longer than this means that the model does not work here. */
const TOO_LONG_MS = 60_000;
const IDLE_MS = 60_000;

let worker: Worker | undefined;
let starting: Promise<Worker | undefined> | undefined;
let broken = false;
let next = 0;
let busy = 0;
let idleTimer: ReturnType<typeof setTimeout> | undefined;
const waiting = new Map<number, (answer: FindAnswer) => void>();

function stop() {
  worker?.terminate();
  worker = undefined;
  starting = undefined;
  for (const done of waiting.values()) done({ id: -1, error: "stopped" });
  waiting.clear();
}

function ask(to: Worker, request: Omit<FindRequest, "id">, moved: Transferable[] = []) {
  const id = (next += 1);
  return new Promise<FindAnswer>((resolve) => {
    const timer = setTimeout(() => {
      broken = true;
      stop();
    }, TOO_LONG_MS);
    waiting.set(id, (answer) => {
      clearTimeout(timer);
      resolve(answer);
    });
    to.postMessage({ ...request, id } as FindRequest, moved);
  });
}

async function start(): Promise<Worker | undefined> {
  const started = new Worker(new URL("./findWorker.ts", import.meta.url), { type: "module" });
  started.onmessage = (event: MessageEvent<FindAnswer>) => {
    waiting.get(event.data.id)?.(event.data);
    waiting.delete(event.data.id);
  };
  started.onerror = () => {
    broken = true;
    stop();
  };
  worker = started;
  // Fetched here, so that a slow download does not count as a model that does not work.
  const response = await fetch(new URL("ocr/find-v6.onnx", document.baseURI).href);
  if (!response.ok) throw new Error(`find-v6.onnx: ${response.status}`);
  const model = await response.arrayBuffer();
  const answer = await ask(started, { model }, [model]);
  if ("error" in answer) throw new Error(answer.error);
  return started;
}

/** The lines of text in a grey picture, in its pixels. Nothing when the model cannot run. */
export async function findLines({ data, width, height }: Grey): Promise<FoundLine[] | undefined> {
  if (broken) return undefined;
  busy += 1;
  clearTimeout(idleTimer);
  try {
    starting ??= start().catch(() => {
      broken = true;
      stop();
      return undefined;
    });
    const finder = await starting;
    if (!finder) return undefined;
    // The worker takes a copy: the picture is read again here.
    const grey = new Uint8Array(data);
    const answer = await ask(finder, { grey, width, height }, [grey.buffer]);
    return "lines" in answer ? answer.lines : undefined;
  } finally {
    busy -= 1;
    if (busy === 0) idleTimer = setTimeout(stop, IDLE_MS);
  }
}
