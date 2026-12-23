import assert from "node:assert/strict";
import { test } from "node:test";
import { createId, lockedName, protectedName, sessionTitle, uniqueNames } from "../src/lib/names.ts";

test("titles a session after its photos", () => {
  assert.equal(sessionTitle(["beach.jpg"]), "beach");
  assert.equal(sessionTitle(["beach.jpg", "b.png", "c.png"]), "beach and 2 more");
});

test("names protected files by their new type", () => {
  assert.equal(protectedName("me.at.home.HEIC", "image/jpeg"), "me.at.home-protected.jpg");
  assert.equal(protectedName("art.webp", "image/png"), "art-protected.png");
});

test("names locked files as png", () => {
  assert.equal(lockedName("me.HEIC"), "me-locked.png");
});

test("keeps repeated names apart", () => {
  assert.deepEqual(uniqueNames(["a.jpg", "a.jpg", "a.jpg"]), ["a.jpg", "a-2.jpg", "a-3.jpg"]);
});

test("creates different ids", () => {
  assert.notEqual(createId(), createId());
});
