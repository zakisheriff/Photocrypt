import type * as tf from "@tensorflow/tfjs-core";

/**
 * One step of the encoder. `back` turns "how should the output change?" into
 * "how should the input change?", which is how the engine traces the encoder's
 * result back to individual pixels.
 */
export type Layer = (input: tf.Tensor4D) => {
  output: tf.Tensor4D;
  back: (change: tf.Tensor4D) => tf.Tensor4D;
};

/** Run layers one after another as a single layer. */
export function chain(layers: Layer[]): Layer {
  return (input) => {
    const backs: ReturnType<Layer>["back"][] = [];
    let output = input;
    for (const layer of layers) {
      const result = layer(output);
      output = result.output;
      backs.push(result.back);
    }
    return {
      output,
      back: (change) => backs.reduceRight((current, back) => back(current), change),
    };
  };
}
