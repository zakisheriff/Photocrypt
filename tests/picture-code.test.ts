import assert from "node:assert/strict";
import { test } from "node:test";
import { capacity, digitsIn, drawMessage, readMessage, type Gray } from "../src/lib/picture-code.ts";

const WIDTH = 1200;
const HEIGHT = 1600;

function picture(area: { left: number; top: number; width: number; height: number }, square = 4) {
  const pixels = new Uint8ClampedArray(WIDTH * HEIGHT * 4);
  for (let i = 0; i < WIDTH * HEIGHT; i++) {
    const shade = 120 + 90 * Math.sin((i % WIDTH) / 70) * Math.cos(Math.floor(i / WIDTH) / 90);
    pixels.fill(shade, i * 4, i * 4 + 3);
  }
  const digits = digitsIn([area], WIDTH, HEIGHT, square);
  const message = Uint8Array.from({ length: capacity(digits.length) }, (_, i) => (i * 73) & 255);
  drawMessage(pixels, WIDTH, HEIGHT, [area], digits, message, square);
  return { pixels, message };
}

/** Resize, lower the contrast and round shades, like an app would. */
function copy(pixels: Uint8ClampedArray, scale: number, margin = 0): Gray {
  const width = Math.round(WIDTH * scale);
  const height = Math.round(HEIGHT * scale);
  const out = { width, height: height + margin * 2, data: new Float32Array(width * (height + margin * 2)) };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;
      for (let v = Math.floor(y / scale); v < Math.min(HEIGHT, (y + 1) / scale); v++) {
        for (let u = Math.floor(x / scale); u < Math.min(WIDTH, (x + 1) / scale); u++) {
          sum += pixels[(v * WIDTH + u) * 4];
          count++;
        }
      }
      out.data[(y + margin) * width + x] = Math.round((10 + (sum / count) * 0.9) / 8) * 8;
    }
  }
  return out;
}

const face = { left: 350, top: 300, width: 450, height: 560 };

test("reads a message from smaller copies", () => {
  for (const area of [face, { left: 0, top: 0, width: WIDTH, height: HEIGHT }]) {
    const { pixels, message } = picture(area);
    for (const scale of [1, 0.9, 0.62]) {
      assert.deepEqual(readMessage(copy(pixels, scale))?.message, message, `at ${scale}`);
    }
  }
});

test("reads a message from a screenshot with space around the picture", () => {
  const { pixels, message } = picture(face);
  assert.deepEqual(readMessage(copy(pixels, 0.9, 310))?.message, message);
});

test("reads a message from a chat screenshot with rounded corners and a time stamp", () => {
  const { pixels, message } = picture({ left: 0, top: 0, width: WIDTH, height: HEIGHT });
  const { data, width, height } = copy(pixels, 0.7);
  const screen = { width: 1080, height: 2000, data: new Float32Array(1080 * 2000).fill(235) };
  const radius = 36;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = Math.max(radius - x, x - (width - 1 - radius), 0);
      const dy = Math.max(radius - y, y - (height - 1 - radius), 0);
      if (Math.hypot(dx, dy) > radius) continue;
      const isStamp = x > width - 150 && x < width - 20 && y > height - 50 && y < height - 18;
      screen.data[(y + 430) * screen.width + x + 210] = isStamp ? 250 : data[y * width + x];
    }
  }
  assert.deepEqual(readMessage(screen)?.message, message);
});

test("reads the larger squares used for wide photos", () => {
  const { pixels, message } = picture(face, 5);
  assert.deepEqual(readMessage(copy(pixels, 0.5))?.message, message);
});

test("finds nothing in a normal photo", () => {
  const { pixels } = picture({ left: 0, top: 0, width: 0, height: 0 });
  assert.equal(readMessage(copy(pixels, 0.5)), undefined);
});
