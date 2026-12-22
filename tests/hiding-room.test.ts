import assert from "node:assert/strict";
import { test } from "node:test";
import { findHidingRoom } from "../src/engine/hiding-room.ts";

const size = { width: 48, height: 24 };

function roomFor(brightness: (x: number, y: number) => number) {
  const pixels = Float32Array.from({ length: size.width * size.height * 3 }, (_, i) => {
    const pixel = Math.floor(i / 3);
    return brightness(pixel % size.width, Math.floor(pixel / size.width));
  });
  const room = findHidingRoom(pixels, size);
  return (x: number, y: number) => room[y * size.width + x];
}
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 0.02, `${actual} should be near ${expected}`);

test("plain areas get little noise and busy areas get all of it", () => {
  const room = roomFor((x, y) => (x < 24 ? 0.8 : ((x + y) % 2) * 0.5));
  near(room(8, 12), 0.2);
  near(room(40, 12), 1);
});

test("the smooth sides of an edge stay clean", () => {
  const room = roomFor((x) => (x < 24 ? 0.2 : 0.9));
  for (let x = 0; x < size.width; x++) if (x < 20 || x > 27) near(room(x, 12), 0.2);
});
