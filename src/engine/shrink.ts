import * as tf from "@tensorflow/tfjs-core";
import type { Layer } from "./layer.ts";
import type { Size } from "./sizes.ts";

/** Smoothly shrink an image, the way photo editors do before using an AI model. */
export function createShrink(from: Size, to: Size): Layer & { dispose: () => void } {
  const rows = shrinkMatrix(from.height, to.height);
  const columns = shrinkMatrix(from.width, to.width);

  // Multiplying by the same matrices, flipped, runs the resize in reverse.
  const apply = (image: tf.Tensor4D, reverse: boolean) => {
    const channelsFirst = tf.transpose(image, [0, 3, 1, 2]);
    const tall = tf.matMul(rows, tf.reshape(channelsFirst, [3, image.shape[1], -1]), reverse);
    const wide = tf.matMul(tall, columns, false, !reverse);
    return tf.expandDims(tf.transpose(wide, [1, 2, 0]), 0) as tf.Tensor4D;
  };

  const layer: Layer = (input) => ({
    output: apply(input, false),
    back: (change) => apply(change, true),
  });
  return Object.assign(layer, { dispose: () => tf.dispose([rows, columns]) });
}

/** Each output pixel is a weighted average of the input pixels it covers. */
export function shrinkWeights(from: number, to: number): Float32Array {
  const scale = from / to;
  const reach = Math.max(1, scale);
  const weights = new Float32Array(from * to);
  for (let output = 0; output < to; output++) {
    const center = (output + 0.5) * scale - 0.5;
    let total = 0;
    for (let input = 0; input < from; input++) {
      const weight = Math.max(0, 1 - Math.abs(input - center) / reach);
      weights[output * from + input] = weight;
      total += weight;
    }
    for (let input = 0; input < from; input++) weights[output * from + input] /= total;
  }
  return weights;
}

/** One copy per color channel, because every GPU backend supports equal batches. */
function shrinkMatrix(from: number, to: number): tf.Tensor3D {
  return tf.tidy(() => {
    const matrix = tf.tensor3d(shrinkWeights(from, to), [1, to, from]);
    return tf.tile(matrix, [3, 1, 1]);
  });
}
