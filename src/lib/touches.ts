/**
 * The fingers on the screen now. With two or more the pages are moved and zoomed, so a page's
 * tools let go of what the first finger began.
 */
const fingers = new Set<number>();

const press = (event: PointerEvent) => {
  if (event.pointerType === "touch") fingers.add(event.pointerId);
};
const lift = (event: PointerEvent) => {
  fingers.delete(event.pointerId);
};

document.addEventListener("pointerdown", press, true);
document.addEventListener("pointerup", lift, true);
document.addEventListener("pointercancel", lift, true);

/** How many fingers touch the screen. */
export const fingersDown = (): number => fingers.size;
