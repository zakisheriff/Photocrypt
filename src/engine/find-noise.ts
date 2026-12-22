import * as tf from "@tensorflow/tfjs-core";
import { BRIGHTNESS, findHidingRoom } from "./hiding-room.ts";
import { chain, type Layer } from "./layer.ts";
import { createShrink } from "./shrink.ts";
import { workingSize } from "./sizes.ts";

export type NoiseOptions = {
  /** Most any color value may change, from 0 to 1. */
  limit: number;
  rounds: number;
  onProgress?: (fraction: number) => void;
};

/** AI editors shrink photos before editing, so protect a smaller view as well. */
const SMALLER_VIEW = 2 / 3;
/** How often to wait for the GPU, so progress is real and the device can breathe. */
const ROUNDS_PER_PAUSE = 4;

/**
 * Find noise that makes the encoder misread a photo.
 *
 * Each round asks which way to nudge every pixel to push the encoder's result
 * further from the real one, takes a small step, and keeps it within the limit.
 * Smooth areas get a much lower limit, so the noise hides where eyes miss it.
 * This is projected gradient descent, the approach PhotoGuard introduced.
 */
export async function findNoise(
  encoder: Layer,
  pixels: tf.Tensor4D,
  { limit, rounds, onProgress }: NoiseOptions,
): Promise<Float32Array> {
  const [, height, width] = pixels.shape;
  const smaller = workingSize({ width, height }, Math.max(width, height) * SMALLER_VIEW);
  const shrink = createShrink({ width, height }, smaller);
  const views = [encoder, chain([shrink, encoder])].map((look) => ({
    look,
    original: tf.tidy(() => look(pixels).output),
  }));
  // Noise may not push a color below black or above white.
  const lowest = tf.tidy(() => tf.neg(pixels));
  const highest = tf.tidy(() => tf.sub(1, pixels));
  const weights = tf.tensor4d(BRIGHTNESS, [1, 1, 1, 3]);
  const room = findHidingRoom((await pixels.data()) as Float32Array, { width, height });
  // Brightness and color each get half, or all three channels could move
  // together and draw visible lines.
  const most = tf.tidy(() => tf.mul(tf.tensor4d(room, [1, height, width, 1]), limit / 2));
  const least = tf.tidy(() => tf.neg(most));
  const within = (value: tf.Tensor, low: tf.Tensor, high: tf.Tensor) =>
    tf.minimum(tf.maximum(value, low), high);
  const clamp = (value: tf.Tensor4D): tf.Tensor4D => {
    const brightness = tf.sum(tf.mul(value, weights), 3, true);
    const color = tf.sub(value, brightness);
    const hidden = tf.add(within(brightness, least, most), within(color, least, most));
    return within(hidden, lowest, highest) as tf.Tensor4D;
  };

  let noise = tf.tidy(() => clamp(tf.randomUniform(pixels.shape, -limit / 2, limit / 2)));

  try {
    for (let round = 0; round < rounds; round++) {
      const { look, original } = views[round % views.length];
      const step = (1 / 6) * (1 - (0.85 * round) / rounds);
      const next = tf.tidy(() => {
        const seen = look(tf.add(pixels, noise));
        const awayFromOriginal = seen.back(tf.sub(seen.output, original));
        return clamp(tf.add(noise, tf.mul(tf.sign(awayFromOriginal), tf.mul(most, step))));
      });
      noise.dispose();
      noise = next;

      if ((round + 1) % ROUNDS_PER_PAUSE === 0 || round === rounds - 1) {
        const marker = tf.tidy(() => tf.slice(noise, [0, 0, 0, 0], [1, 1, 1, 1]));
        await marker.data();
        marker.dispose();
        onProgress?.((round + 1) / rounds);
      }
    }
    return (await noise.data()) as Float32Array;
  } finally {
    shrink.dispose();
    tf.dispose([noise, lowest, highest, weights, most, least, ...views.map((view) => view.original)]);
  }
}
