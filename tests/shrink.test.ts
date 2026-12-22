import assert from "node:assert/strict";
import { test } from "node:test";
import * as tf from "@tensorflow/tfjs-core";
import "@tensorflow/tfjs-backend-cpu";
import { createShrink } from "../src/engine/shrink.ts";

const from = { width: 24, height: 16 };
const to = { width: 16, height: 8 };

test("keeps flat colors when shrinking", () => {
  const { output } = createShrink(from, to)(tf.fill([1, 16, 24, 3], 0.25));
  assert.deepEqual(output.shape, [1, 8, 16, 3]);
  for (const value of output.dataSync()) assert.ok(Math.abs(value - 0.25) < 1e-5);
});

test("runs exactly in reverse", () => {
  // For any x and y, shrink(x) · y must equal x · back(y).
  const x = tf.randomUniform<tf.Rank.R4>([1, 16, 24, 3]);
  const y = tf.randomUniform<tf.Rank.R4>([1, 8, 16, 3]);
  const { output, back } = createShrink(from, to)(x);
  const forward = tf.sum(tf.mul(output, y)).dataSync()[0];
  const reverse = tf.sum(tf.mul(x, back(y))).dataSync()[0];
  assert.ok(Math.abs(forward - reverse) < 1e-2);
});
