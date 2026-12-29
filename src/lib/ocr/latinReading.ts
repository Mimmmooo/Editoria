import type { Pixels } from "../pageColors";
import type { RecognizedBlock } from "./ocrLines";
import { boxOf } from "./finding";
import type { FoundLine } from "./finding";
import type { Grey } from "./prepare";
import type { Piece } from "./pieces";

/**
 * The parts of reading a line of text with a model that need no engine: a piece of the picture as
 * the model takes it, and the letters it gives back as words. Two models read this way: one for
 * Latin letters, numbers and signs (PaddleOCR), and one for Bangla (PG-OCR).
 */

/** How a model takes its pictures. */
export interface Shape {
  /** Height, in its pixels. */
  height: number;
  /** Grey planes: the Latin model takes the same one three times, as red, green and blue. */
  planes: number;
  /** The widest picture it takes; longer lines are rare and slow. */
  widest: number;
  /** Its width is a multiple of this. */
  step: number;
  /** Whether it reads every space; the Latin model leaves out wide ones. */
  spaces: boolean;
}

export const LATIN_SHAPE: Shape = {
  height: 48,
  planes: 3,
  widest: 4000,
  step: 1,
  spaces: false,
};
export const BANGLA_SHAPE: Shape = {
  height: 80,
  planes: 1,
  widest: 2048,
  step: 4,
  spaces: true,
};

/** Room around a piece, in its heights; the models read text with a little space around best. */
const MARGIN = 0.25;
/** Letters this many times further apart than usual have a space between them. */
const WIDE_SPACE = 2.5;

/** A piece of a picture as the model takes it: grey from -1 (black) to 1 (white). */
export interface Crop {
  data: Float32Array;
  width: number;
  height: number;
  planes: number;
  /** Whether the model reads every space. */
  spaces: boolean;
  /** Where it starts in the picture, and picture pixels per model pixel along the line. */
  left: number;
  top: number;
  scale: number;
}

/** For each pixel of a line `wanted` long, the pixels of one `length` long it is made of. */
function weightsOf(length: number, wanted: number, start: number) {
  const step = length / wanted;
  return Array.from({ length: wanted }, (_, at) => {
    const parts: Array<[pixel: number, weight: number]> = [];
    if (step > 1) {
      // Smaller: the average of what it covers.
      const [from, to] = [start + at * step, start + (at + 1) * step];
      for (let pixel = Math.floor(from); pixel < to; pixel += 1) {
        const weight = Math.min(to, pixel + 1) - Math.max(from, pixel);
        if (weight > 0) parts.push([pixel, weight / step]);
      }
    } else {
      // Larger: between the two nearest.
      const middle = start + (at + 0.5) * step - 0.5;
      const first = Math.floor(middle);
      parts.push([first, 1 - (middle - first)], [first + 1, middle - first]);
    }
    return parts;
  });
}

/**
 * A piece of a grey picture, with a little of what is around it, scaled to the model's height.
 * `blank` is white paper added on both sides, in heights of the piece.
 */
export function cropOf(
  { data, width, height }: Pixels,
  piece: Piece,
  blank = 0,
  shape: Shape = LATIN_SHAPE,
): Crop {
  const margin = Math.round((piece.y1 - piece.y0) * MARGIN);
  const aside = margin + Math.round((piece.y1 - piece.y0) * blank);
  const [left, top] = [piece.x0 - aside, piece.y0 - margin];
  const [wide, high] = [piece.x1 - piece.x0 + aside * 2, piece.y1 - piece.y0 + margin * 2];
  const scale = high / shape.height;
  const drawn = Math.max(8, Math.min(shape.widest, Math.round(wide / scale)));
  // The rest of a width the model takes is white paper too.
  const outWidth = Math.ceil(drawn / shape.step) * shape.step;
  // Outside the picture is white paper, and so is the added room.
  const [first, last] = [Math.max(0, piece.x0 - margin), Math.min(width, piece.x1 + margin)];
  const shade = (x: number, y: number) =>
    x < first || y < 0 || x >= last || y >= height ? 255 : data[(y * width + x) * 4];
  const across = weightsOf(wide, drawn, left);
  const down = weightsOf(high, shape.height, top);
  const rows = new Float32Array(high * outWidth).fill(255);
  for (let y = 0; y < high; y += 1) {
    for (let x = 0; x < drawn; x += 1) {
      let sum = 0;
      for (const [pixel, weight] of across[x]) sum += shade(pixel, top + y) * weight;
      rows[y * outWidth + x] = sum;
    }
  }
  const plane = shape.height * outWidth;
  const out = new Float32Array(plane * shape.planes);
  for (let y = 0; y < shape.height; y += 1) {
    for (let x = 0; x < outWidth; x += 1) {
      let sum = 0;
      for (const [pixel, weight] of down[y]) {
        sum +=
          (pixel < top || pixel >= top + high ? 255 : rows[(pixel - top) * outWidth + x]) * weight;
      }
      const value = sum / 127.5 - 1;
      for (let at = 0; at < shape.planes; at += 1) out[plane * at + y * outWidth + x] = value;
    }
  }
  return {
    data: out,
    width: outWidth,
    height: shape.height,
    planes: shape.planes,
    spaces: shape.spaces,
    left,
    top,
    scale: wide / drawn,
  };
}

/**
 * A found line of a grey picture, turned level, scaled to the model's height. Light letters on a
 * dark ground are turned dark on light, as the model reads them.
 */
export function turnedCropOf(
  { data, width, height }: Grey,
  line: FoundLine,
  shape: Shape = LATIN_SHAPE,
): Crop {
  const scale = line.high / shape.height;
  const drawn = Math.max(8, Math.min(shape.widest, Math.round(line.long / scale)));
  const across = line.long / drawn;
  const outWidth = Math.ceil(drawn / shape.step) * shape.step;
  const [cos, sin] = [Math.cos(line.angle), Math.sin(line.angle)];
  const shade = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height ? 255 : data[y * width + x];
  /** Between the four nearest pixels. */
  const at = (x: number, y: number) => {
    const [left, top] = [Math.floor(x), Math.floor(y)];
    const [right, low] = [x - left, y - top];
    return (
      shade(left, top) * (1 - right) * (1 - low) +
      shade(left + 1, top) * right * (1 - low) +
      shade(left, top + 1) * (1 - right) * low +
      shade(left + 1, top + 1) * right * low
    );
  };
  const plane = shape.height * outWidth;
  const grey = new Float32Array(plane).fill(255);
  let sum = 0;
  for (let y = 0; y < shape.height; y += 1) {
    for (let x = 0; x < drawn; x += 1) {
      const [u, v] = [(x + 0.5) * across - line.long / 2, (y + 0.5) * scale - line.high / 2];
      const value = at(line.x + u * cos - v * sin - 0.5, line.y + u * sin + v * cos - 0.5);
      grey[y * outWidth + x] = value;
      sum += value;
    }
  }
  const dark = sum / (drawn * shape.height) < 128;
  const out = new Float32Array(plane * shape.planes);
  for (let pixel = 0; pixel < plane; pixel += 1) {
    const value = (dark ? 255 - grey[pixel] : grey[pixel]) / 127.5 - 1;
    for (let one = 0; one < shape.planes; one += 1) out[plane * one + pixel] = value;
  }
  return {
    data: out,
    width: outWidth,
    height: shape.height,
    planes: shape.planes,
    spaces: shape.spaces,
    left: 0,
    top: 0,
    scale: across,
  };
}

/**
 * What the model read in a found line, as the recognition engine gives its results, in pixels of
 * the picture: one line of words, each in the box around its part of the line.
 */
export function turnedBlockOf(letters: Letter[], steps: number, crop: Crop, line: FoundLine) {
  // The line as if it were level, from 0, and each word moved back to where it is in the picture.
  const level = blockOf(letters, steps, crop, { x0: 0, y0: 0, x1: line.long, y1: line.high });
  if (!level) return undefined;
  const [cos, sin] = [Math.cos(line.angle), Math.sin(line.angle)];
  const placed = ({ x0, x1 }: { x0: number; x1: number }) => {
    const middle = (x0 + x1) / 2 - line.long / 2;
    const box = boxOf({
      x: line.x + middle * cos,
      y: line.y + middle * sin,
      angle: line.angle,
      long: x1 - x0,
      high: line.high,
    });
    return {
      x0: Math.round(box.x0),
      y0: Math.round(box.y0),
      x1: Math.round(box.x1),
      y1: Math.round(box.y1),
    };
  };
  const words = level.paragraphs[0].lines[0].words.map((word) => ({
    ...word,
    bbox: placed(word.bbox),
  }));
  const bbox = placed({ x0: 0, x1: line.long });
  const { confidence } = level.paragraphs[0].lines[0];
  const block: RecognizedBlock = {
    bbox,
    paragraphs: [{ lines: [{ bbox, baseline: bbox, confidence, words }] }],
  };
  return block;
}

/** A letter the model found, at one of its steps along the line, and how sure it is (0 to 1). */
export interface Letter {
  text: string;
  step: number;
  confidence: number;
}

/**
 * The letters in the model's scores: at every step along the line, how likely each letter of
 * `alphabet` is. Class 0 is "no letter"; a letter that goes on over several steps counts once.
 */
export function decode(
  scores: ArrayLike<number>,
  steps: number,
  classes: number,
  alphabet: readonly string[],
): Letter[] {
  const letters: Letter[] = [];
  let before = 0;
  for (let step = 0; step < steps; step += 1) {
    let best = 0;
    for (let index = 1; index < classes; index += 1) {
      if (scores[step * classes + index] > scores[step * classes + best]) best = index;
    }
    if (best !== 0 && best !== before) {
      letters.push({
        text: alphabet[best] ?? "",
        step,
        confidence: scores[step * classes + best],
      });
    }
    before = best;
  }
  return letters;
}

/**
 * What the model read in a piece, as the recognition engine gives its results, in pixels of the
 * picture: one line of words. `steps` is how many steps the model made along the crop.
 */
export function blockOf(letters: Letter[], steps: number, crop: Crop, piece: Piece) {
  const stepWidth = (crop.width / steps) * crop.scale;
  const words: RecognizedBlock["paragraphs"][number]["lines"][number]["words"] = [];
  // The model sometimes leaves out a wide space, as between two buttons.
  const gaps = letters.slice(1).map((letter, at) => letter.step - letters[at].step);
  const usual = [...gaps].sort((a, b) => a - b)[gaps.length >> 1] ?? 0;
  const space = { text: " ", step: 0, confidence: 1 };
  const spaced = letters.flatMap((letter, at) =>
    !crop.spaces &&
    at > 0 &&
    gaps[at - 1] >= Math.max(WIDE_SPACE * usual, 4) &&
    letters[at - 1].text !== " "
      ? [space, letter]
      : [letter],
  );
  let word: Letter[] = [];
  for (const letter of [...spaced, { ...space, step: steps }]) {
    if (letter.text.trim()) {
      word.push(letter);
      continue;
    }
    const x0 = word.length > 0 ? crop.left + word[0].step * stepWidth : 0;
    const x1 = word.length > 0 ? crop.left + (word[word.length - 1].step + 1) * stepWidth : 0;
    // Not a word outside the piece, in the paper around it: a mark beside it read as a letter.
    if (word.length > 0 && Math.min(piece.x1, x1) - Math.max(piece.x0, x0) >= 1) {
      words.push({
        text: word
          .map(({ text }) => text)
          .join("")
          .normalize("NFC"),
        bbox: {
          x0: Math.max(piece.x0, Math.round(x0)),
          y0: piece.y0,
          x1: Math.min(piece.x1, Math.round(x1)),
          y1: piece.y1,
        },
        confidence: Math.min(...word.map(({ confidence }) => confidence)) * 100,
      });
    }
    word = [];
  }
  if (words.length === 0) return undefined;
  const bbox = { x0: piece.x0, y0: piece.y0, x1: piece.x1, y1: piece.y1 };
  const confidence = words.reduce((sum, { confidence }) => sum + confidence, 0) / words.length;
  const block: RecognizedBlock = {
    bbox,
    paragraphs: [{ lines: [{ bbox, baseline: bbox, confidence, words }] }],
  };
  return block;
}
