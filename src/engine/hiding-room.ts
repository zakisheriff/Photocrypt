import type { Size } from "./sizes.ts";

/** How much each color channel adds to the brightness people see. */
export const BRIGHTNESS = [0.299, 0.587, 0.114];

/** Smooth areas such as skin and sky get this share of the noise. */
const SMOOTH_SHARE = 0.2;
/** Brightness variation, from 0 to 1, that is busy enough to hide all of it. */
const BUSY = 10 / 255;
const REACH = 3;

/**
 * Work out how much noise each pixel can hide, from `SMOOTH_SHARE` to 1.
 *
 * Eyes miss small changes in hair, leaves and fabric, but spot them at once on
 * plain skin or a wall. `pixels` holds RGB values from 0 to 1.
 */
export function findHidingRoom(pixels: Float32Array, size: Size): Float32Array {
  const count = size.width * size.height;
  const brightness = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    for (let channel = 0; channel < 3; channel++) {
      brightness[i] += pixels[i * 3 + channel] * BRIGHTNESS[channel];
    }
  }
  const mean = combine(brightness, size, REACH, average);
  const meanSquare = combine(
    brightness.map((value) => value * value),
    size,
    REACH,
    average,
  );
  const texture = mean.map((value, i) => Math.sqrt(Math.max(0, meanSquare[i] - value * value)));
  // An edge makes both of its sides look busy. Taking the lowest value nearby
  // keeps noise off the smooth side, where it would show as a halo.
  const calmest = combine(texture, size, REACH, lowest);
  const room = calmest.map(
    (value) => SMOOTH_SHARE + (1 - SMOOTH_SHARE) * Math.min(1, value / BUSY),
  );
  return combine(room, size, 1, average);
}

type Combine = (values: Float32Array, start: number, end: number, stride: number) => number;

const average: Combine = (values, start, end, stride) => {
  let total = 0;
  for (let i = start; i <= end; i += stride) total += values[i];
  return total / ((end - start) / stride + 1);
};

const lowest: Combine = (values, start, end, stride) => {
  let low = Infinity;
  for (let i = start; i <= end; i += stride) low = Math.min(low, values[i]);
  return low;
};

/** Combine each value with its neighbors, along rows and then columns. */
function combine(
  values: Float32Array,
  { width, height }: Size,
  reach: number,
  how: Combine,
): Float32Array {
  const rows = new Float32Array(values.length);
  const result = new Float32Array(values.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const row = y * width;
      const from = row + Math.max(0, x - reach);
      rows[row + x] = how(values, from, row + Math.min(width - 1, x + reach), 1);
    }
  }
  for (let y = 0; y < height; y++) {
    const from = Math.max(0, y - reach) * width;
    const to = Math.min(height - 1, y + reach) * width;
    for (let x = 0; x < width; x++) result[y * width + x] = how(rows, from + x, to + x, width);
  }
  return result;
}
