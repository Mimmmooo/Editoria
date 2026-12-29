/**
 * The parts of finding lines of text with a model (PaddleOCR's text finder) that need no engine:
 * a picture as the model takes it, and the lines in the chances it gives back, as pieces of the
 * picture. The model gives, for each of its pixels, the chance that it is inside a line of text.
 */

/** The model takes pictures whose sides are a multiple of this. */
const SIDE_STEP = 32;
/** The longest side it is given: larger pictures are made smaller, which is quicker. */
const LONGEST = 1600;
/** Pixels with a larger chance are text. */
const TEXT = 0.2;
/** Lines whose text pixels have a smaller chance on average are left out. */
const SURE_LINE = 0.45;
/** How much larger than its text pixels a line is, from the area and border of the line. */
const GROW = 1.4;

/** A picture as the model takes it, and its size there. */
export interface FinderInput {
  data: Float32Array;
  width: number;
  height: number;
}

/**
 * A grey picture, one byte a pixel, as the model takes it: three colour planes, scaled to the
 * model's sizes.
 */
export function finderInput(grey: ArrayLike<number>, width: number, height: number): FinderInput {
  const scale = Math.min(1, LONGEST / Math.max(width, height));
  const side = (length: number) =>
    Math.max(SIDE_STEP, Math.round((length * scale) / SIDE_STEP) * SIDE_STEP);
  const [outWidth, outHeight] = [side(width), side(height)];
  const plane = outWidth * outHeight;
  const out = new Float32Array(plane * 3);
  // Blue, green and red, each as the model learned them: less its mean, over its spread.
  const mean = [0.406, 0.456, 0.485];
  const spread = [0.225, 0.224, 0.229];
  const [across, down] = [width / outWidth, height / outHeight];
  for (let y = 0; y < outHeight; y += 1) {
    // The nearest pixel; the model does not need more for finding lines.
    const row = Math.min(height - 1, Math.floor((y + 0.5) * down)) * width;
    for (let x = 0; x < outWidth; x += 1) {
      const shade = grey[row + Math.min(width - 1, Math.floor((x + 0.5) * across))] / 255;
      for (let colour = 0; colour < 3; colour += 1) {
        out[plane * colour + y * outWidth + x] = (shade - mean[colour]) / spread[colour];
      }
    }
  }
  return { data: out, width: outWidth, height: outHeight };
}

/** A line of text as found: its middle, the way it runs and its size, in pixels of the picture. */
export interface FoundLine {
  x: number;
  y: number;
  /** Turned this far from level, clockwise in the picture, in radians. */
  angle: number;
  long: number;
  high: number;
}

/** Lines turned further than this are left to the reading of turned text. */
const MOST_TURNED = Math.PI / 6;

/** The box around a found line, in pixels of the picture. */
export function boxOf({ x, y, angle, long, high }: FoundLine) {
  const [cos, sin] = [Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle))];
  const [across, down] = [(long * cos + high * sin) / 2, (long * sin + high * cos) / 2];
  return { x0: x - across, y0: y - down, x1: x + across, y1: y + down };
}

/**
 * The lines in the model's chances for a picture of `width` × `height` pixels: each patch of
 * text pixels that is sure enough, grown to the line around it.
 */
export function linesIn(
  chances: ArrayLike<number>,
  input: { width: number; height: number },
  width: number,
  height: number,
): FoundLine[] {
  const { width: w, height: h } = input;
  const [across, down] = [width / w, height / h];
  const seen = new Uint8Array(w * h);
  const lines: FoundLine[] = [];
  const stack: number[] = [];
  const patch: number[] = [];
  for (let start = 0; start < w * h; start += 1) {
    if (seen[start] || chances[start] <= TEXT) continue;
    seen[start] = 1;
    stack.push(start);
    patch.length = 0;
    let sum = 0;
    while (stack.length > 0) {
      const at = stack.pop()!;
      const x = at % w;
      patch.push(at);
      sum += chances[at];
      const next = [x > 0 ? at - 1 : -1, x < w - 1 ? at + 1 : -1, at - w, at + w];
      for (const other of next) {
        if (other < 0 || other >= w * h || seen[other] || chances[other] <= TEXT) continue;
        seen[other] = 1;
        stack.push(other);
      }
    }
    if (patch.length < 9 || sum / patch.length < SURE_LINE) continue;
    // The way the patch runs, from how its pixels spread, in pixels of the picture.
    let [meanX, meanY] = [0, 0];
    for (const at of patch) {
      meanX += ((at % w) + 0.5) * across;
      meanY += (Math.floor(at / w) + 0.5) * down;
    }
    [meanX, meanY] = [meanX / patch.length, meanY / patch.length];
    let [xx, yy, xy] = [0, 0, 0];
    for (const at of patch) {
      const [dx, dy] = [
        ((at % w) + 0.5) * across - meanX,
        (Math.floor(at / w) + 0.5) * down - meanY,
      ];
      [xx, yy, xy] = [xx + dx * dx, yy + dy * dy, xy + dx * dy];
    }
    let angle = 0.5 * Math.atan2(2 * xy, xx - yy);
    const measure = (turn: number) => {
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
      let [u0, u1, v0, v1] = [Infinity, -Infinity, Infinity, -Infinity];
      for (const at of patch) {
        const [dx, dy] = [
          ((at % w) + 0.5) * across - meanX,
          (Math.floor(at / w) + 0.5) * down - meanY,
        ];
        const [u, v] = [dx * cos + dy * sin, -dx * sin + dy * cos];
        [u0, u1, v0, v1] = [Math.min(u0, u), Math.max(u1, u), Math.min(v0, v), Math.max(v1, v)];
      }
      return { cos, sin, u0, v0, long: u1 - u0 + across, high: v1 - v0 + down };
    };
    let size = measure(angle);
    // A short word has no clear way it runs: it is taken as level.
    if (size.long < size.high * 1.5) size = measure((angle = 0));
    if (Math.abs(angle) > MOST_TURNED || size.long < size.high) continue;
    const grow = (size.long * size.high * GROW) / (2 * (size.long + size.high));
    const [u, v] = [size.u0 + size.long / 2 - across / 2, size.v0 + size.high / 2 - down / 2];
    lines.push({
      x: meanX + u * size.cos - v * size.sin,
      y: meanY + u * size.sin + v * size.cos,
      angle,
      long: size.long + grow * 2,
      high: size.high + grow * 2,
    });
  }
  return lines;
}
