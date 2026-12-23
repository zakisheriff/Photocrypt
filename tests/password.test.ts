import assert from "node:assert/strict";
import { test } from "node:test";
import { suggestPassword } from "../src/lib/password.ts";

test("suggests random 4-digit codes", () => {
  const codes = Array.from({ length: 200 }, suggestPassword);
  for (const code of codes) assert.match(code, /^\d{4}$/);
  assert.ok(new Set(codes).size > 150);
});
