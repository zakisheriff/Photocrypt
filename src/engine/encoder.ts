import * as tf from "@tensorflow/tfjs-core";
import { chain, type Layer } from "./layer.ts";
import type { Weight } from "./safetensors.ts";

type Weights = Map<string, Weight>;

/** Layers of TAESD in order: a residual block, or a convolution with its stride. */
const LAYERS = [1, "block", 2, "block", "block", "block", 2, "block", "block", "block", 2, "block", "block", "block", 1] as const;

/**
 * Build TAESD, a small copy of the encoder Stable Diffusion uses to read images.
 * Takes RGB values from 0 to 1 and returns what the AI model would "see".
 */
export function createEncoder(weights: Weights): Layer {
  return chain(
    LAYERS.map((layer, index) =>
      layer === "block" ? block(weights, `${index}`) : convolution(weights, `${index}`, layer),
    ),
  );
}

/** Three convolutions whose result is added to the block's own input. */
function block(weights: Weights, name: string): Layer {
  const inner = chain([
    convolution(weights, `${name}.conv.0`, 1),
    relu,
    convolution(weights, `${name}.conv.2`, 1),
    relu,
    convolution(weights, `${name}.conv.4`, 1),
  ]);
  return (input) => {
    const changed = inner(input);
    const result = relu(tf.add(changed.output, input));
    return {
      output: result.output,
      back: (change) => {
        const sum = result.back(change);
        return tf.add(changed.back(sum), sum);
      },
    };
  };
}

const relu: Layer = (input) => {
  const output = tf.relu(input);
  return { output, back: (change) => tf.mul(change, tf.step(output)) };
};

function convolution(weights: Weights, name: string, stride: 1 | 2): Layer {
  const kernelWeight = weights.get(`${name}.weight`);
  if (!kernelWeight) throw new Error(`The model file is missing ${name}`);
  const biasWeight = weights.get(`${name}.bias`);
  const kernel = tf.tensor4d(
    kernelWeight.data,
    kernelWeight.shape as [number, number, number, number],
  );
  const bias = biasWeight && tf.tensor1d(biasWeight.data);

  return (input) => {
    const shape = input.shape;
    const output = tf.conv2d(input, kernel, stride, 1, "NHWC", 1, "floor");
    return {
      output: bias ? tf.add(output, bias) : output,
      back: (change) => tf.conv2dTranspose(change, kernel, shape, stride, 1, "floor"),
    };
  };
}
