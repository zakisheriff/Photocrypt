import * as tf from "@tensorflow/tfjs-core";
import type { Weight } from "./safetensors.ts";

export type Encoder = (image: tf.Tensor4D) => tf.Tensor4D;

/** Layers of TAESD in order: a residual block, or a convolution with its stride. */
const LAYERS: ("block" | { stride: 1 | 2 })[] = [
  { stride: 1 },
  "block",
  { stride: 2 },
  "block",
  "block",
  "block",
  { stride: 2 },
  "block",
  "block",
  "block",
  { stride: 2 },
  "block",
  "block",
  "block",
  { stride: 1 },
];

/**
 * Build TAESD, a small copy of the encoder Stable Diffusion uses to read images.
 * Takes RGB values from 0 to 1 and returns what the AI model would "see".
 */
export function createEncoder(weights: Map<string, Weight>): Encoder {
  const layers = LAYERS.map((layer, index) => {
    if (layer !== "block") return convolution(weights, `${index}`, layer.stride);
    const first = convolution(weights, `${index}.conv.0`, 1);
    const second = convolution(weights, `${index}.conv.2`, 1);
    const third = convolution(weights, `${index}.conv.4`, 1);
    return (x: tf.Tensor4D) =>
      tf.relu(tf.add(third(tf.relu(second(tf.relu(first(x))))), x)) as tf.Tensor4D;
  });
  return (image) => layers.reduce((x, layer) => layer(x), image);
}

function convolution(weights: Map<string, Weight>, name: string, stride: 1 | 2): Encoder {
  const kernelWeight = weights.get(`${name}.weight`);
  if (!kernelWeight) throw new Error(`The model file is missing ${name}`);
  const biasWeight = weights.get(`${name}.bias`);
  const kernel = tf.tensor4d(
    kernelWeight.data,
    kernelWeight.shape as [number, number, number, number],
  );
  const bias = biasWeight && tf.tensor1d(biasWeight.data);

  // The built-in gradient also works out how to train the weights. They never
  // change here, so this skips that and saves about half the work.
  return tf.customGrad((input) => {
    const x = input as tf.Tensor4D;
    const inputShape = x.shape;
    const output = tf.conv2d(x, kernel, stride, 1, "NHWC", 1, "floor");
    return {
      value: bias ? tf.add(output, bias) : output,
      gradFunc: (dy: tf.Tensor) =>
        tf.conv2dTranspose(dy as tf.Tensor4D, kernel, inputShape, stride, 1, "floor"),
    };
  }) as Encoder;
}
