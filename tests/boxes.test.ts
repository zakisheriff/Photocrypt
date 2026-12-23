import assert from "node:assert/strict";
import { test } from "node:test";
import { boxBetween, boxPixels, moveBox, resizeBox } from "../src/lib/boxes.ts";

test("draws a box in any direction and keeps it on the photo", () => {
  assert.deepEqual(boxBetween(0.75, 0.5, 0.25, -1), { x: 0.25, y: 0, width: 0.5, height: 0.5 });
  assert.equal(boxBetween(0.5, 0.5, 0.51, 0.9), undefined);
});

test("moving and resizing stay on the photo", () => {
  const box = { x: 0.5, y: 0.5, width: 0.25, height: 0.25 };
  assert.deepEqual(moveBox(box, 1, -1), { ...box, x: 0.75, y: 0 });
  assert.deepEqual(resizeBox(box, 1, 0), { ...box, width: 0.5 });
});

test("rounds outward so the edge of a face is covered", () => {
  const box = { x: 0.101, y: 0.101, width: 0.2, height: 0.2 };
  assert.deepEqual(boxPixels(box, 100, 100), { left: 10, top: 10, width: 21, height: 21 });
  assert.deepEqual(boxPixels({ x: 0, y: 0, width: 1, height: 1 }, 99, 77), {
    left: 0,
    top: 0,
    width: 99,
    height: 77,
  });
});
