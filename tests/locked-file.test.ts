import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { isLocked, lockInside, unlock } from "../src/lib/locked-file.ts";

const cover = new Uint8Array(readFileSync("public/icons/icon-192.png"));
const original = {
  name: "me at home.jpg",
  type: "image/jpeg",
  bytes: crypto.getRandomValues(new Uint8Array(50_000)),
};
const locked = await lockInside(cover, original, "correct horse é");

test("the right password gives back the exact original", async () => {
  assert.deepEqual(await unlock(locked, "correct horse é"), original);
  assert.deepEqual(await unlock(locked, "correct horse e\u0301"), original);
});

test("a wrong password gives nothing", async () => {
  await assert.rejects(unlock(locked, "correct horse e"), /WRONG_PASSWORD/);
});

test("changing the encrypted part or its settings makes unlocking fail", async () => {
  const start = Buffer.from(locked).indexOf("pcRt") + 4;
  for (const at of [start + 6, start + 25, start + 500]) {
    const changed = locked.slice();
    changed[at] ^= 1;
    await assert.rejects(unlock(changed, "correct horse é"), /WRONG_PASSWORD/);
  }
});

test("nothing readable from the original is left in the file", () => {
  const file = Buffer.from(locked);
  assert.equal(file.includes("me at home"), false);
  assert.equal(file.includes(Buffer.from(original.bytes.subarray(0, 16))), false);
});

test("locking the same photo twice gives different files", async () => {
  const again = await lockInside(cover, original, "correct horse é");
  assert.notDeepEqual(again, locked);
});

test("knows which files are locked", async () => {
  assert.equal(isLocked(locked), true);
  assert.equal(isLocked(cover), false);
  assert.equal(isLocked(new Uint8Array([1, 2, 3])), false);
  assert.equal(isLocked(locked.subarray(0, locked.length - 5000)), false);
  await assert.rejects(unlock(cover, "correct horse é"), /NOT_LOCKED/);
});
