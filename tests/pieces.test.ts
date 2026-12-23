import assert from "node:assert/strict";
import { test } from "node:test";
import { join, readPiece, roomIn, split } from "../src/lib/pieces.ts";

const random = (size: number) => {
  const bytes = new Uint8Array(size);
  for (let i = 0; i < size; i += 65536) crypto.getRandomValues(bytes.subarray(i, i + 65536));
  return bytes;
};

test("brings data back when any fifth of the pieces is missing", () => {
  for (const size of [1, 500, 20_000, 190 * 2345]) {
    const data = random(size);
    const pieces = split(data, 2357).map((message) => readPiece(message)!);
    const { needed } = pieces[0];
    const spare = pieces.length - needed;
    for (const kept of [
      pieces.slice(0, needed),
      pieces.slice(spare),
      pieces.filter((_, i) => i % 5 !== 2 || i >= spare * 5).slice(0, needed),
    ]) {
      assert.deepEqual(Buffer.from(join(kept.reverse())), Buffer.from(data));
    }
  }
});

test("refuses when too much is missing", () => {
  const pieces = split(random(20_000), 2357).map((message) => readPiece(message)!);
  assert.throws(() => join(pieces.slice(0, pieces[0].needed - 1)), /NOT_LOCKED/);
});

test("data that fits the room never needs more pictures", () => {
  for (const pictures of [20, 61, 240]) {
    assert.ok(split(random(roomIn(pictures, 2357)), 2357).length <= pictures);
  }
});

test("ignores messages from photos", () => {
  assert.equal(readPiece(new Uint8Array(100)), undefined);
  assert.equal(readPiece(new Uint8Array(100).fill(9)), undefined);
});
