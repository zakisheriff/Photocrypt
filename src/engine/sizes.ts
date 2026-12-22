export type Size = { width: number; height: number };

/** The encoder shrinks images by 8, so every side must be a multiple of 8. */
const GRID = 8;
const MIN_SIDE = 64;

/** Largest photo the site handles. Safari on iPhone cannot draw bigger canvases. */
export const MAX_PIXELS = 4096 * 4096;

/** Fit a size inside a longest side, keeping its shape and never enlarging it. */
export function workingSize({ width, height }: Size, longestSide: number): Size {
  const scale = Math.min(1, longestSide / Math.max(width, height));
  const snap = (side: number) =>
    Math.max(MIN_SIDE, Math.round((side * scale) / GRID) * GRID);
  return { width: snap(width), height: snap(height) };
}

/** Shrink a photo only if it has more pixels than browsers can handle. */
export function limitPixels({ width, height }: Size, maxPixels = MAX_PIXELS): Size {
  const scale = Math.min(1, Math.sqrt(maxPixels / (width * height)));
  return {
    width: Math.max(1, Math.floor(width * scale)),
    height: Math.max(1, Math.floor(height * scale)),
  };
}
