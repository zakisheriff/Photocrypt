import assert from "node:assert/strict";
import { test } from "node:test";
import { limitPixels, workingSize } from "../src/engine/sizes.ts";

test("fits the longest side and snaps to the encoder grid", () => {
  assert.deepEqual(workingSize({ width: 4032, height: 3024 }, 768), { width: 768, height: 576 });
  assert.deepEqual(workingSize({ width: 1000, height: 3000 }, 768), { width: 256, height: 768 });
});

test("does not enlarge small photos past the minimum", () => {
  assert.deepEqual(workingSize({ width: 300, height: 200 }, 768), { width: 304, height: 200 });
  assert.deepEqual(workingSize({ width: 10, height: 10 }, 768), { width: 64, height: 64 });
});

test("limits only photos with too many pixels", () => {
  assert.deepEqual(limitPixels({ width: 4032, height: 3024 }), { width: 4032, height: 3024 });
  const { width, height } = limitPixels({ width: 9000, height: 6000 });
  assert.ok(width * height <= 4096 * 4096);
  assert.ok(Math.abs(width / height - 1.5) < 0.01);
});
