import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { lockInside, unlock } from "../src/lib/locked-file.ts";
import { unlockPhotos, type OpenedPhoto } from "../src/lib/unlock-photos.ts";

const cover = new Uint8Array(readFileSync("public/icons/icon-192.png"));
const locked = async (id: string, password: string, type = "image/jpeg") => {
  const original = { name: `${id}.jpg`, type, bytes: new Uint8Array([1, 2]) };
  const file = await lockInside(cover, original, password);
  return { id, name: `${id}-locked.png`, type: "image/png", open: (attempt: string) => unlock(file, attempt) };
};

test("opens every photo that fits the password and keeps the rest", async () => {
  const photos = [await locked("a", "one"), await locked("b", "two"), await locked("c", "one")];
  const opened: OpenedPhoto[] = [];
  const first = await unlockPhotos(photos, "one", (photo) => opened.push(photo));
  assert.deepEqual(opened.map(({ file }) => file.name), ["a.jpg", "c.jpg"]);
  assert.deepEqual(first, { left: [photos[1]], problem: "WRONG_PASSWORD" });

  const second = await unlockPhotos(first.left, "two", (photo) => opened.push(photo));
  assert.deepEqual(second, { left: [], problem: undefined });
  assert.equal(opened.length, 3);
});

test("never treats a locked file as anything but a picture", async () => {
  const opened: OpenedPhoto[] = [];
  const photos = [await locked("a", "x", "text/html"), await locked("b", "x", "image/svg+xml")];
  await unlockPhotos(photos, "x", (photo) => opened.push(photo));
  assert.deepEqual(opened.map(({ file }) => file.type), ["", ""]);
});
