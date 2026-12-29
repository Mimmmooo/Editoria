import { isDesktop } from "./platform";

/** Phones and narrow windows, where the bars and panels are laid out more tightly. */
export const NARROW = "(max-width: 640px)";

export const isNarrow = (): boolean => window.matchMedia(NARROW).matches;

/** Phones and tablets, used with a finger rather than a mouse. */
export const isTouch = (): boolean => window.matchMedia("(pointer: coarse)").matches;

/** The website on a phone or tablet, where keyboard shortcuts have no keyboard to use them. */
export const isTouchWebsite = (): boolean => !isDesktop() && isTouch();
