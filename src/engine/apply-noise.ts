import type { Size } from "./sizes.ts";

/**
 * Stretch the noise to the photo's full size and add it to the pixels in place.
 * `noise` holds RGB values where 1 equals full brightness. Transparency is kept.
 */
export function applyNoise(
  pixels: Uint8ClampedArray,
  photo: Size,
  noise: Float32Array,
  noiseSize: Size,
): void {
  const { width, height } = photo;
  const columns = sampleAxis(width, noiseSize.width);
  const rows = sampleAxis(height, noiseSize.height);
  const stride = noiseSize.width * 3;

  for (let y = 0; y < height; y++) {
    const top = rows.low[y] * stride;
    const bottom = rows.high[y] * stride;
    const down = rows.mix[y];
    for (let x = 0; x < width; x++) {
      const left = columns.low[x] * 3;
      const right = columns.high[x] * 3;
      const across = columns.mix[x];
      const pixel = (y * width + x) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const above =
          noise[top + left + channel] * (1 - across) + noise[top + right + channel] * across;
        const below =
          noise[bottom + left + channel] * (1 - across) +
          noise[bottom + right + channel] * across;
        pixels[pixel + channel] += (above * (1 - down) + below * down) * 255;
      }
    }
  }
}

/** Find which two noise samples each photo pixel sits between, and how far along. */
function sampleAxis(length: number, samples: number) {
  const low = new Uint32Array(length);
  const high = new Uint32Array(length);
  const mix = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const position = Math.min(
      samples - 1,
      Math.max(0, ((i + 0.5) * samples) / length - 0.5),
    );
    low[i] = Math.floor(position);
    high[i] = Math.min(samples - 1, low[i] + 1);
    mix[i] = position - low[i];
  }
  return { low, high, mix };
}
