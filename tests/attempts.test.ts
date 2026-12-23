import assert from "node:assert/strict";
import { test } from "node:test";
import { countWrong, forgetWrong, waitFor } from "../src/lib/attempts.ts";

const saved = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
  },
});

test("every three wrong passwords bring a longer wait", () => {
  let now = 1_000_000;
  for (const wait of [30, 60, 300, 600, 1800, 1800]) {
    for (let i = 0; i < 3; i++) {
      assert.equal(waitFor("a", now), 0);
      countWrong("a", now);
    }
    assert.equal(waitFor("a", now), wait);
    now += wait * 1000;
  }
});

test("photos are counted apart, and the right password starts over", () => {
  for (let i = 0; i < 3; i++) countWrong("b", 0);
  assert.equal(waitFor("b", 0), 30);
  assert.equal(waitFor("c", 0), 0);
  forgetWrong("b");
  assert.equal(waitFor("b", 0), 0);
});
