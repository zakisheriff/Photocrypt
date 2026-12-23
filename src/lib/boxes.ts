/** An area of a photo, as fractions of its width and height. */
export type Box = { x: number; y: number; width: number; height: number };

const SMALLEST = 0.03;
const between = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** The box between two corners, or nothing if it is too small to be meant. */
export function boxBetween(ax: number, ay: number, bx: number, by: number): Box | undefined {
  const [left, right] = [ax, bx].map((x) => between(x, 0, 1)).sort((a, b) => a - b);
  const [top, bottom] = [ay, by].map((y) => between(y, 0, 1)).sort((a, b) => a - b);
  if (right - left < SMALLEST || bottom - top < SMALLEST) return undefined;
  return { x: left, y: top, width: right - left, height: bottom - top };
}

export function moveBox(box: Box, dx: number, dy: number): Box {
  return {
    ...box,
    x: between(box.x + dx, 0, 1 - box.width),
    y: between(box.y + dy, 0, 1 - box.height),
  };
}

export function resizeBox(box: Box, dx: number, dy: number): Box {
  return {
    ...box,
    width: between(box.width + dx, SMALLEST, 1 - box.x),
    height: between(box.height + dy, SMALLEST, 1 - box.y),
  };
}

/** Whole pixels, rounded outward so no edge of the face is left uncovered. */
export function boxPixels(box: Box, width: number, height: number) {
  const left = Math.max(0, Math.floor(box.x * width));
  const top = Math.max(0, Math.floor(box.y * height));
  return {
    left,
    top,
    width: Math.min(width, Math.ceil((box.x + box.width) * width)) - left,
    height: Math.min(height, Math.ceil((box.y + box.height) * height)) - top,
  };
}
