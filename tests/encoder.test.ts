import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, test } from "node:test";
import * as tf from "@tensorflow/tfjs-core";
import "@tensorflow/tfjs-backend-cpu";
import { createEncoder } from "../src/engine/encoder.ts";
import type { Layer } from "../src/engine/layer.ts";
import { parseSafetensors } from "../src/engine/safetensors.ts";

// Expected values come from running the original model in PyTorch.
const expected = JSON.parse(readFileSync("tests/fixtures/encoder.json", "utf8"));
let encoder: Layer;
let image: tf.Tensor4D;

before(async () => {
  await tf.setBackend("cpu");
  const file = readFileSync("public/models/taesd-encoder.safetensors");
  encoder = createEncoder(parseSafetensors(new Uint8Array(file).buffer));
  image = tf.tensor4d(expected.pixels.map((v: number) => v / 255), expected.shape);
});

function largestDifference(actual: ArrayLike<number>, target: number[]) {
  return target.reduce((worst, value, i) => Math.max(worst, Math.abs(value - actual[i])), 0);
}

/** 1 means both point the same way. Half-precision weights cause tiny differences. */
function similarity(a: ArrayLike<number>, b: number[]) {
  let dot = 0, lengthA = 0, lengthB = 0;
  for (let i = 0; i < b.length; i++) {
    dot += a[i] * b[i];
    lengthA += a[i] ** 2;
    lengthB += b[i] ** 2;
  }
  return dot / Math.sqrt(lengthA * lengthB);
}

test("encodes an image the same way as PyTorch", () => {
  const latent = encoder(image).output;
  assert.deepEqual(latent.shape, [1, 4, 5, 4]);
  assert.ok(largestDifference(latent.dataSync(), expected.latent) < 0.01);
});

test("finds the same pixel gradients as PyTorch", () => {
  const { output, back } = encoder(image);
  // The fixture measures the average of the squared output.
  const gradient = back(tf.mul(output, 2 / output.size));
  assert.ok(similarity(gradient.dataSync(), expected.gradient) > 0.999);
});
