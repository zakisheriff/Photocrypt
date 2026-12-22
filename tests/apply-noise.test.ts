import assert from "node:assert/strict";
import { test } from "node:test";
import { applyNoise } from "../src/engine/apply-noise.ts";

const gray = (count: number, alpha = 255) =>
  new Uint8ClampedArray(Array.from({ length: count }, () => [100, 100, 100, alpha]).flat());

test("adds noise pixel for pixel at the same size", () => {
  const pixels = gray(2);
  applyNoise(
    pixels,
    { width: 2, height: 1 },
    new Float32Array([10 / 255, 0, 0, 0, -10 / 255, 0]),
    { width: 2, height: 1 },
  );
  assert.deepEqual([...pixels], [110, 100, 100, 255, 100, 90, 100, 255]);
});

test("never exceeds the noise limit when stretched and keeps transparency", () => {
  const limit = 6 / 255;
  const noise = Float32Array.from({ length: 4 * 4 * 3 }, (_, i) => (i % 2 ? limit : -limit));
  const pixels = gray(17 * 13, 40);
  applyNoise(pixels, { width: 17, height: 13 }, noise, { width: 4, height: 4 });
  pixels.forEach((value, i) => {
    if (i % 4 === 3) assert.equal(value, 40);
    else assert.ok(Math.abs(value - 100) <= 6);
  });
});
