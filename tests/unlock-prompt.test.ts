import assert from "node:assert/strict";
import { test } from "node:test";
import { unlockPrompt } from "../src/lib/unlock-prompt.ts";

test("puts the password in the code as a safe Python string", () => {
  const prompt = unlockPrompt('a"b\\c');
  assert.ok(prompt.includes('PASSWORD = "a\\"b\\\\c"\n'));
  assert.ok(!prompt.includes("ask me for the password"));
});

test("asks for the password when it is no longer known", () => {
  const prompt = unlockPrompt();
  assert.ok(prompt.includes("First ask me for the password"));
  assert.ok(prompt.includes('PASSWORD = "PASSWORD"'));
});
