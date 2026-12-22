import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as tf from "@tensorflow/tfjs-core";
import "@tensorflow/tfjs-backend-cpu";
import { createEncoder } from "../src/engine/encoder.ts";
import { findNoise } from "../src/engine/find-noise.ts";
import { parseSafetensors } from "../src/engine/safetensors.ts";

test("misleads the encoder more than random noise of the same size, within the limit", async () => {
  await tf.setBackend("cpu");
  const file = readFileSync("public/models/taesd-encoder.safetensors");
  const encoder = createEncoder(parseSafetensors(new Uint8Array(file).buffer));
  const [height, width] = [64, 72];
  const photo = tf.tensor4d(
    Float32Array.from({ length: height * width * 3 }, (_, i) => 0.5 + 0.5 * Math.sin(i / 500)),
    [1, height, width, 3],
  );
  const limit = 6 / 255;
  const steps: number[] = [];
  const tensorsBefore = tf.memory().numTensors;

  const noise = await findNoise(encoder, photo, {
    limit,
    rounds: 4,
    onProgress: (fraction) => steps.push(fraction),
  });

  assert.equal(tf.memory().numTensors, tensorsBefore, "leaves no tensors behind");
  assert.deepEqual(steps, [1]);
  const pixels = photo.dataSync();
  noise.forEach((value, i) => {
    assert.ok(Math.abs(value) <= limit + 1e-6);
    assert.ok(pixels[i] + value >= -1e-6 && pixels[i] + value <= 1 + 1e-6);
  });

  const original = encoder(photo).output;
  const shift = (added: tf.Tensor) =>
    tf.norm(tf.sub(encoder(tf.add(photo, added)).output, original)).dataSync()[0];
  const found = tf.tensor4d(noise, photo.shape);
  const random = tf.mul(tf.sign(tf.randomNormal(photo.shape)), tf.abs(found));
  assert.ok(shift(found) > shift(random) * 2);
});
