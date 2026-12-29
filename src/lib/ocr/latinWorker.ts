/// <reference lib="webworker" />
import { InferenceSession, Tensor, env } from "onnxruntime-web/wasm";
import wasm from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { decode } from "./latinReading";
import type { Letter } from "./latinReading";

/**
 * Reads lines of text with a model, away from the page so that it stays smooth. Gets the model and
 * its letters once, then lines; answers each line with its letters. Two kinds of model read here:
 * PaddleOCR's for Latin letters, with a list of its letters, and PG-OCR's for Bangla, with its
 * letters in a JSON file.
 */

export type LatinRequest =
  | { id: number; model: ArrayBuffer; alphabet: string; json: boolean }
  | { id: number; data: Float32Array; width: number; height: number; planes: number };

export type LatinAnswer =
  | { id: number; letters: Letter[]; steps: number }
  | { id: number; ready: true }
  | { id: number; error: string };

let session: InferenceSession | undefined;
let alphabet: string[] = [];
/** Whether the model gives scores that are not yet chances, which add up to 1 at each step. */
let raw = false;

/** The scores at each step as chances. */
function asChances(scores: Float32Array, steps: number, classes: number) {
  const out = new Float32Array(scores.length);
  for (let step = 0; step < steps; step += 1) {
    const at = step * classes;
    let most = -Infinity;
    for (let index = 0; index < classes; index += 1) most = Math.max(most, scores[at + index]);
    let sum = 0;
    for (let index = 0; index < classes; index += 1) {
      out[at + index] = Math.exp(scores[at + index] - most);
      sum += out[at + index];
    }
    for (let index = 0; index < classes; index += 1) out[at + index] /= sum;
  }
  return out;
}

async function answer(request: LatinRequest): Promise<LatinAnswer> {
  if ("model" in request) {
    env.wasm.wasmPaths = { wasm: new URL(wasm, self.location.href).href };
    env.wasm.numThreads = 1;
    if (request.json) {
      // Class 0 is "no letter"; the space is one of the letters.
      const { chars } = JSON.parse(request.alphabet) as { chars: string[] };
      alphabet = ["", ...chars];
      raw = true;
    } else {
      // Class 0 is "no letter", the last one a space.
      alphabet = ["", ...request.alphabet.split("\n").filter((line) => line !== ""), " "];
    }
    session = await InferenceSession.create(new Uint8Array(request.model), {
      executionProviders: ["wasm"],
    });
    return { id: request.id, ready: true };
  }
  if (!session) throw new Error("The model is not loaded.");
  const input = new Tensor("float32", request.data, [
    1,
    request.planes,
    request.height,
    request.width,
  ]);
  const output = await session.run({ [session.inputNames[0]]: input });
  const scores = output[session.outputNames[0]];
  const [, steps, classes] = scores.dims;
  const data = scores.data as Float32Array;
  const letters = decode(raw ? asChances(data, steps, classes) : data, steps, classes, alphabet);
  input.dispose();
  scores.dispose();
  return { id: request.id, letters, steps };
}

self.onmessage = (event: MessageEvent<LatinRequest>) => {
  answer(event.data).then(
    (result) => self.postMessage(result),
    (error: unknown) =>
      self.postMessage({
        id: event.data.id,
        error: error instanceof Error ? error.message : String(error),
      }),
  );
};
