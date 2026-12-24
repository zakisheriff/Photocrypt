import assert from "node:assert/strict";
import { test } from "node:test";
import { moveOf } from "../src/lib/swipe.ts";

test("tells swipes from taps and scrolling", () => {
  assert.equal(moveOf(4, 3), "waiting");
  assert.equal(moveOf(30, 5), "swipe");
  assert.equal(moveOf(-30, -8), "swipe");
  assert.equal(moveOf(5, 40), "none");
  assert.equal(moveOf(20, 18), "none");
});
