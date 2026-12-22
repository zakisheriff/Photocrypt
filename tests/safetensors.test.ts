import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseSafetensors } from "../src/engine/safetensors.ts";

test("reads the bundled encoder", () => {
  const file = readFileSync("public/models/taesd-encoder.safetensors");
  const weights = parseSafetensors(new Uint8Array(file).buffer);
  assert.deepEqual(weights.get("0.weight")?.shape, [3, 3, 3, 64]);
  assert.deepEqual(weights.get("14.bias")?.shape, [4]);
  for (const { data } of weights.values()) assert.ok(data.every(Number.isFinite));
});
