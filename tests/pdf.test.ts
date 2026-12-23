import assert from "node:assert/strict";
import { test } from "node:test";
import { pdfWith } from "../src/lib/pdf.ts";

test("keeps the attached file byte for byte, and points at every object", () => {
  const file = Uint8Array.from({ length: 3000 }, (_, i) => (i * 7) % 256);
  const pdf = Buffer.from(pdfWith({ jpeg: new Uint8Array([255, 216, 255, 217]), width: 4, height: 5 }, file));
  assert.ok(pdf.includes(Buffer.from(file)));
  const text = pdf.toString("latin1");
  const table = Number(/startxref\n(\d+)/.exec(text)?.[1]);
  assert.ok(text.startsWith("xref\n", table));
  const places = [...text.slice(table).matchAll(/^(\d{10}) 00000 n $/gm)].map((match) => Number(match[1]));
  assert.equal(places.length, 7);
  places.forEach((place, i) => assert.ok(text.startsWith(`${i + 1} 0 obj\n`, place)));
});
