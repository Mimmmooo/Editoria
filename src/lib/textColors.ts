/**
 * The fill colour each piece of a page's text is drawn in, read from pdf.js's drawing operations.
 * Sampling the rendered page instead comes out too light for small or thin letters, whose
 * pixels are mostly blended with the background. It also tells which text is not drawn at all:
 * the invisible text that other programs put over pictures.
 */

/** The pdf.js operator numbers this reader follows (pdfjsLib.OPS). */
export interface TextColorOps {
  save: number;
  restore: number;
  setFillRGBColor: number;
  setFillColorN: number;
  setFillTransparent?: number;
  setTextRenderingMode?: number;
  showText: number;
  showSpacedText: number;
  nextLineShowText: number;
  nextLineSetSpacingShowText: number;
}

const OPS_KEYS: Array<keyof TextColorOps> = [
  "save",
  "restore",
  "setFillRGBColor",
  "setFillColorN",
  "setFillTransparent",
  "setTextRenderingMode",
  "showText",
  "showSpacedText",
  "nextLineShowText",
  "nextLineSetSpacingShowText",
];

/** The operator numbers from pdf.js's OPS table. */
export function textColorOps(ops: Record<string, number>): TextColorOps {
  const picked = {} as Record<keyof TextColorOps, number>;
  for (const key of OPS_KEYS) picked[key] = ops[key];
  return picked;
}

const hex = (value: number) =>
  Math.max(0, Math.min(255, Math.round(value)))
    .toString(16)
    .padStart(2, "0");

const glyphText = (glyphs: unknown): string => {
  if (!Array.isArray(glyphs)) return "";
  let text = "";
  for (const glyph of glyphs) {
    if (glyph && typeof glyph === "object" && "unicode" in glyph) {
      text += String((glyph as { unicode: unknown }).unicode ?? "");
    }
  }
  return text;
};

/** Without spaces, and with the letters of ligatures (ﬁ as fi), as pdf.js gives text items. */
const squash = (text: string) =>
  text.replace(/\s+/g, "").replace(/[\ufb00-\ufb06]/g, (ligature) => ligature.normalize("NFKC"));

/** Text rendering modes that draw nothing: 3 is invisible, 7 only clips. */
const UNSEEN_MODES = new Set([3, 7]);

/** The look of a text item: its colour, and whether it is drawn at all. */
export interface TextLook {
  color: string | undefined;
  /** Drawn invisibly, as other programs write the text they read from a picture. */
  invisible: boolean;
}

/** Finds the colour of text items, in the order pdf.js reports them. */
export class TextColors {
  private cursor = 0;

  private constructor(
    private readonly text: string,
    private readonly colors: Array<string | null>,
    private readonly unseen: boolean[],
  ) {}

  /** Read the colours from an operator list (`page.getOperatorList()`). */
  static fromOperators(
    fnArray: ArrayLike<number>,
    argsArray: ArrayLike<unknown>,
    ops: TextColorOps,
  ): TextColors {
    let text = "";
    const colors: Array<string | null> = [];
    const unseen: boolean[] = [];
    let fill: string | null = "#000000";
    let mode = 0;
    const stack: Array<[string | null, number]> = [];
    for (let index = 0; index < fnArray.length; index += 1) {
      const fn = fnArray[index];
      const args = argsArray[index] as unknown[] | null;
      if (fn === ops.save) stack.push([fill, mode]);
      else if (fn === ops.restore) [fill, mode] = stack.length ? stack.pop()! : [fill, mode];
      else if (fn === ops.setTextRenderingMode && args && Number.isFinite(Number(args[0]))) {
        mode = Number(args[0]);
      } else if (fn === ops.setFillRGBColor && args && args.length >= 3) {
        fill = `#${hex(Number(args[0]))}${hex(Number(args[1]))}${hex(Number(args[2]))}`;
      } else if (fn === ops.setFillColorN || fn === ops.setFillTransparent) {
        // A pattern or gradient: no single colour.
        fill = null;
      } else if (
        fn === ops.showText ||
        fn === ops.showSpacedText ||
        fn === ops.nextLineShowText ||
        fn === ops.nextLineSetSpacingShowText
      ) {
        const shown = squash(glyphText(args?.[args.length - 1] ?? args?.[0]));
        text += shown;
        for (let count = 0; count < shown.length; count += 1) {
          colors.push(fill);
          unseen.push(UNSEEN_MODES.has(mode));
        }
      }
    }
    return new TextColors(text, colors, unseen);
  }

  /**
   * The colour of the next text item with these letters, or undefined when it is not known.
   * Items are looked up in order, so repeated words get the colour of their own occurrence.
   */
  colorOf(itemText: string): string | undefined {
    return this.lookOf(itemText).color;
  }

  /**
   * The colour of the next text item with these letters, as `colorOf`, and whether all its
   * letters are drawn invisibly. Unknown text counts as seen.
   */
  lookOf(itemText: string): TextLook {
    const wanted = squash(itemText);
    if (!wanted) return { color: undefined, invisible: false };
    let at = this.text.indexOf(wanted, this.cursor);
    if (at < 0) at = this.text.indexOf(wanted);
    if (at < 0) return { color: undefined, invisible: false };
    this.cursor = at + wanted.length;
    const invisible = this.unseen.slice(at, at + wanted.length).every(Boolean);
    // The colour most of the letters have.
    const counts = new Map<string, number>();
    for (let index = at; index < at + wanted.length; index += 1) {
      const color = this.colors[index];
      if (!color) return { color: undefined, invisible };
      counts.set(color, (counts.get(color) ?? 0) + 1);
    }
    return { color: [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0], invisible };
  }
}
