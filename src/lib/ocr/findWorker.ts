/// <reference lib="webworker" />
import { InferenceSession, Tensor, env } from "onnxruntime-web/wasm";
import wasm from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { finderInput, linesIn } from "./finding";
import type { FoundLine } from "./finding";

/**
 * Finds the lines of text in pictures with PaddleOCR's text finder, away from the page so that it
 * stays smooth. Gets the model once, then pictures; answers each with its lines.
 */

export type FindRequest =
  | { id: number; model: ArrayBuffer }
  | { id: number; grey: Uint8Array; width: number; height: number };

export type FindAnswer =
  | { id: number; lines: FoundLine[] }
  | { id: number; ready: true }
  | { id: number; error: string };

let session: InferenceSession | undefined;

async function answer(request: FindRequest): Promise<FindAnswer> {
  if ("model" in request) {
    env.wasm.wasmPaths = { wasm: new URL(wasm, self.location.href).href };
    env.wasm.numThreads = 1;
    session = await InferenceSession.create(new Uint8Array(request.model), {
      executionProviders: ["wasm"],
    });
    return { id: request.id, ready: true };
  }
  if (!session) throw new Error("The model is not loaded.");
  const { grey, width, height } = request;
  const input = finderInput(grey, width, height);
  const tensor = new Tensor("float32", input.data, [1, 3, input.height, input.width]);
  const output = await session.run({ [session.inputNames[0]]: tensor });
  const chances = output[session.outputNames[0]];
  const lines = linesIn(chances.data as Float32Array, input, width, height);
  tensor.dispose();
  chances.dispose();
  return { id: request.id, lines };
}

self.onmessage = (event: MessageEvent<FindRequest>) => {
  answer(event.data).then(
    (result) => self.postMessage(result),
    (error: unknown) =>
      self.postMessage({
        id: event.data.id,
        error: error instanceof Error ? error.message : String(error),
      }),
  );
};
