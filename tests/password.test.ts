import assert from "node:assert/strict";
import { test } from "node:test";
import { SHORTEST_PASSWORD, suggestPassword } from "../src/lib/password.ts";

test("suggests long passwords that are easy to copy by hand", () => {
  const password = suggestPassword();
  assert.match(password, /^[a-z2-9]{4}(-[a-z2-9]{4}){3}$/);
  assert.ok(password.length >= SHORTEST_PASSWORD);
  assert.notEqual(password, suggestPassword());
});
