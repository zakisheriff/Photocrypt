import assert from "node:assert/strict";
import { test } from "node:test";
import { halfToFloat32 } from "../src/engine/half-float.ts";

test("decodes half floats", () => {
  const input = new Uint16Array([0x0000, 0x3c00, 0xc000, 0x3555, 0x0001, 0x7c00]);
  const [zero, one, minusTwo, third, tiny, infinity] = halfToFloat32(input);
  assert.equal(zero, 0);
  assert.equal(one, 1);
  assert.equal(minusTwo, -2);
  assert.ok(Math.abs(third - 1 / 3) < 1e-3);
  assert.equal(tiny, 2 ** -24);
  assert.equal(infinity, Infinity);
});
