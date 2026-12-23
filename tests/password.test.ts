import assert from "node:assert/strict";
import { test } from "node:test";
import { suggestPassword } from "../src/lib/password.ts";

test("suggests long passwords that are easy to copy by hand", () => {
  const password = suggestPassword();
  assert.match(password, /^[a-z2-9]{4}(-[a-z2-9]{4}){3}$/);
  assert.notEqual(password, suggestPassword());
});
