/**
 * Writes data into the 0s and 1s people see, so it survives apps that shrink and
 * compress photos. The picture is a grid of small squares. Each one has one of four
 * shades, which is two bits, and the digits are drawn by making their squares lighter.
 * The digits always follow the same pattern, which is how a reader finds the grid again.
 */

/** The longest side of a picture, in pixels. */
export const LONGEST_SIDE = 1600;
/** Apps limit the width, so wide pictures shrink more and need larger squares. */
export const SMALL_SQUARE = 4;
export const LARGE_SQUARE = 5;
const SQUARES = LONGEST_SIDE / SMALL_SQUARE;
/** One digit with the space around it, in squares. */
export const DIGIT_WIDTH = 8;
export const DIGIT_HEIGHT = 10;

const DIGIT_SQUARES = DIGIT_WIDTH * DIGIT_HEIGHT;
const DIGIT_BITS = DIGIT_SQUARES * 2;
const SHADE_STEP = 32;
const LIGHTER = 159;
/** Neighboring shades differ by one bit, so a small misreading costs only one. */
const SHADE_TO_BITS = [0b00, 0b01, 0b11, 0b10];
const BITS_TO_SHADE = [0, 1, 3, 2];
const TAIL = 6;
const CHECK = 4;

export type Area = { left: number; top: number; width: number; height: number };
/** A digit's place, counted in digits from the top left. */
export type Digit = { column: number; row: number };
export type Gray = { data: Float32Array; width: number; height: number };
/** Where the grid is in a picture, in pixels. */
export type Grid = { left: number; top: number; square: number };

const GLYPHS = [
  [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
].map((rows) => {
  const glyph = new Uint8Array(DIGIT_SQUARES);
  rows.forEach((line, y) => {
    for (let x = 0; x < line.length; x++) {
      if (line[x] === "#") glyph[(y + 1) * DIGIT_WIDTH + x + 1] = 1;
    }
  });
  return glyph;
});

/** Looks random, but is the same in every photo. */
function glyphAt(column: number, row: number): Uint8Array {
  let value = Math.imul(column + 1, 0x9e3779b1) ^ Math.imul(row + 1, 0x85ebca77);
  value = Math.imul(value ^ (value >>> 15), 0x2c1b3c6d);
  value = Math.imul(value ^ (value >>> 12), 0x297a2d39);
  return GLYPHS[(value >>> 16) & 1];
}

/** Every digit that touches an area and fits in the picture, in reading order. */
export function digitsIn(
  areas: Area[],
  width: number,
  height: number,
  square: number,
): Digit[] {
  const stepX = DIGIT_WIDTH * square;
  const stepY = DIGIT_HEIGHT * square;
  const digits: Digit[] = [];
  for (let row = 0; (row + 1) * stepY <= height; row++) {
    for (let column = 0; (column + 1) * stepX <= width; column++) {
      const touches = areas.some(
        (area) =>
          column * stepX < area.left + area.width &&
          (column + 1) * stepX > area.left &&
          row * stepY < area.top + area.height &&
          (row + 1) * stepY > area.top,
      );
      if (touches) digits.push({ column, row });
    }
  }
  return digits;
}

/** How many bytes fit in this many digits. */
export function capacity(digits: number): number {
  return Math.max(0, Math.floor((digits * DIGIT_BITS) / 2 / 8 - TAIL / 8) - CHECK);
}

/** Cover areas with random shades, then write the message in the digits. */
export function drawMessage(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  areas: Area[],
  digits: Digit[],
  message: Uint8Array,
  square: number,
) {
  const fill = (left: number, top: number, right: number, bottom: number, shade: number) => {
    for (let y = top; y < Math.min(bottom, height); y++) {
      for (let x = left; x < Math.min(right, width); x++) {
        const at = (y * width + x) * 4;
        pixels[at] = pixels[at + 1] = pixels[at + 2] = shade;
        pixels[at + 3] = 255;
      }
    }
  };
  // Digits only fit in whole steps, so this also hides the edges they can't reach.
  for (const { left, top, width: w, height: h } of areas) {
    for (let y = top; y < top + h; y += square) {
      const row = crypto.getRandomValues(new Uint8Array(Math.ceil(w / square)));
      row.forEach((value, i) => {
        const x = left + i * square;
        fill(x, y, Math.min(x + square, left + w), Math.min(y + square, top + h), (value & 3) * SHADE_STEP);
      });
    }
  }
  const bits = protect(message, digits.length * DIGIT_BITS);
  digits.forEach(({ column, row }, index) => {
    const glyph = glyphAt(column, row);
    for (let i = 0; i < DIGIT_SQUARES; i++) {
      const at = index * DIGIT_BITS + i * 2;
      const shade = BITS_TO_SHADE[(bits[at] << 1) | bits[at + 1]] * SHADE_STEP + glyph[i] * LIGHTER;
      const x = (column * DIGIT_WIDTH + (i % DIGIT_WIDTH)) * square;
      const y = (row * DIGIT_HEIGHT + Math.floor(i / DIGIT_WIDTH)) * square;
      fill(x, y, x + square, y + square, shade);
    }
  });
}

/** Find and read a message, or nothing if there is none or too much is damaged. */
export function readMessage(
  picture: Gray,
): { message: Uint8Array<ArrayBuffer>; grid: Grid; digits: Digit[] } | undefined {
  for (const start of findGrids(picture)) {
    const grid = refine(picture, start);
    const scores = scoreDigits(picture, grid);
    for (const least of [0.55, 0.45, 0.65]) {
      const digits = scores.filter(
        (digit) =>
          digit.score > least &&
          // A lone match is part of the photo, not of a hidden area.
          scores.some(
            (other) =>
              other.score > least &&
              Math.abs(other.column - digit.column) + Math.abs(other.row - digit.row) === 1,
          ),
      );
      if (capacity(digits.length) < 1) continue;
      const message = recover(readShades(picture, grid, digits));
      if (message) return { message, grid, digits };
    }
  }
  return undefined;
}

/** Double up the bits so mistakes can be fixed, and spread them over the picture. */
function protect(message: Uint8Array, size: number): Uint8Array {
  const checked = new Uint8Array(message.length + CHECK);
  checked.set(message);
  new DataView(checked.buffer).setUint32(message.length, checksum(message));
  const out = crypto.getRandomValues(new Uint8Array(Math.min(size, 65536)));
  const bits = new Uint8Array(size).map((_, i) => out[i % out.length] & 1);
  const place = spread(size);
  let state = 0;
  for (let i = 0; i < checked.length * 8 + TAIL; i++) {
    const bit = i < checked.length * 8 ? (checked[i >> 3] >> (7 - (i & 7))) & 1 : 0;
    state = ((state << 1) | bit) & 127;
    bits[place(i * 2)] = parity(state & 0o171);
    bits[place(i * 2 + 1)] = parity(state & 0o133);
  }
  return bits;
}

/** Undo `protect` with the Viterbi algorithm. Values above 0 mean a bit is likely 1. */
function recover(likely: Float32Array): Uint8Array<ArrayBuffer> | undefined {
  const bytes = capacity(likely.length / DIGIT_BITS) + CHECK;
  const steps = bytes * 8 + TAIL;
  const place = spread(likely.length);
  const outputs = Array.from({ length: 128 }, (_, state) => [
    parity(state & 0o171) ? 1 : -1,
    parity(state & 0o133) ? 1 : -1,
  ]);
  const cameFrom = new Uint8Array(steps * 64);
  let best = new Float64Array(64).fill(-1e9);
  let next = new Float64Array(64);
  best[0] = 0;
  for (let i = 0; i < steps; i++) {
    const a = likely[place(i * 2)];
    const b = likely[place(i * 2 + 1)];
    for (let state = 0; state < 64; state++) {
      const low = outputs[state];
      const high = outputs[state | 64];
      const fromLow = best[state >> 1] + a * low[0] + b * low[1];
      const fromHigh = best[(state >> 1) | 32] + a * high[0] + b * high[1];
      cameFrom[i * 64 + state] = fromHigh > fromLow ? 1 : 0;
      next[state] = Math.max(fromLow, fromHigh);
    }
    [best, next] = [next, best];
  }
  const out = new Uint8Array(bytes);
  for (let i = steps - 1, state = 0; i >= 0; i--) {
    if (state & 1 && i < bytes * 8) out[i >> 3] |= 128 >> (i & 7);
    state = (state >> 1) | (cameFrom[i * 64 + state] << 5);
  }
  const message = out.slice(0, bytes - CHECK);
  return new DataView(out.buffer).getUint32(bytes - CHECK) === checksum(message)
    ? message
    : undefined;
}

/** A damaged spot then costs a few bits everywhere instead of many in one place. */
function spread(size: number): (index: number) => number {
  const common = (a: number, b: number): number => (b ? common(b, a % b) : a);
  let step = Math.floor(size * 0.6180339887) | 1;
  while (common(step, size) !== 1) step += 2;
  return (index) => (index * step) % size;
}

function parity(value: number): number {
  value ^= value >> 4;
  value ^= value >> 2;
  return (value ^ (value >> 1)) & 1;
}

function checksum(bytes: Uint8Array): number {
  let value = 0xffffffff;
  for (const byte of bytes) {
    value ^= byte;
    for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  }
  return (value ^ 0xffffffff) >>> 0;
}

/** The shade between pixels. */
function at({ data, width, height }: Gray, x: number, y: number): number {
  x = Math.min(width - 1.001, Math.max(0, x - 0.5));
  y = Math.min(height - 1.001, Math.max(0, y - 0.5));
  const left = Math.floor(x);
  const top = Math.floor(y);
  const i = top * width + left;
  const dx = x - left;
  const dy = y - top;
  const below = height > 1 ? width : 0;
  return (
    (data[i] * (1 - dx) + data[i + 1] * dx) * (1 - dy) +
    (data[i + below] * (1 - dx) + data[i + below + 1] * dx) * dy
  );
}

/** The middle of a square, away from edges that blend into its neighbors. */
function shadeAt(picture: Gray, grid: Grid, x: number, y: number): number {
  const px = grid.left + (x + 0.5) * grid.square;
  const py = grid.top + (y + 0.5) * grid.square;
  const d = grid.square * 0.18;
  return (
    (at(picture, px - d, py - d) +
      at(picture, px + d, py - d) +
      at(picture, px - d, py + d) +
      at(picture, px + d, py + d)) /
    4
  );
}

/** How closely one spot matches the digit expected there, from -1 to 1. */
function scoreDigit(picture: Gray, grid: Grid, column: number, row: number): number {
  const glyph = glyphAt(column, row);
  let sum = 0;
  let squares = 0;
  let lit = 0;
  let count = 0;
  for (let i = 0; i < DIGIT_SQUARES; i++) {
    const x = column * DIGIT_WIDTH + (i % DIGIT_WIDTH);
    const y = row * DIGIT_HEIGHT + Math.floor(i / DIGIT_WIDTH);
    const shade = shadeAt(picture, grid, x, y);
    sum += shade;
    squares += shade * shade;
    lit += shade * glyph[i];
    count += glyph[i];
  }
  const n = DIGIT_SQUARES;
  const variation = (squares / n - (sum / n) ** 2) * ((count / n) * (1 - count / n));
  // A flat area has nothing to match.
  if (squares / n - (sum / n) ** 2 < 100) return 0;
  return (lit / n - (sum / n) * (count / n)) / Math.sqrt(variation);
}

function scoreDigits(picture: Gray, grid: Grid): (Digit & { score: number })[] {
  const scores: (Digit & { score: number })[] = [];
  for (let row = 0; row < SQUARES / DIGIT_HEIGHT; row++) {
    for (let column = 0; column < SQUARES / DIGIT_WIDTH; column++) {
      const right = grid.left + (column + 1) * DIGIT_WIDTH * grid.square;
      const bottom = grid.top + (row + 1) * DIGIT_HEIGHT * grid.square;
      if (right > picture.width + 1.5 || bottom > picture.height + 1.5) continue;
      scores.push({ column, row, score: scoreDigit(picture, grid, column, row) });
    }
  }
  return scores;
}

function readShades(picture: Gray, grid: Grid, digits: Digit[]): Float32Array {
  const size = digits.length * DIGIT_SQUARES;
  /** Each square's shade, followed by those of the eight squares around it. */
  const around = new Float64Array(size * TERMS);
  const lit = new Uint8Array(size);
  const total = [0, 0];
  const count = [0, 0];
  digits.forEach(({ column, row }, index) => {
    const glyph = glyphAt(column, row);
    for (let i = 0; i < DIGIT_SQUARES; i++) {
      const place = index * DIGIT_SQUARES + i;
      const x = column * DIGIT_WIDTH + (i % DIGIT_WIDTH);
      const y = row * DIGIT_HEIGHT + Math.floor(i / DIGIT_WIDTH);
      NEARBY.forEach(([dx, dy], term) => {
        around[place * TERMS + term] = shadeAt(picture, grid, x + dx, y + dy) / 255;
      });
      around[place * TERMS + TERMS - 1] = 1;
      lit[place] = glyph[i];
      total[glyph[i]] += around[place * TERMS];
      count[glyph[i]]++;
    }
  });
  // Apps can change brightness and contrast, so measure both from the digits.
  const dark = total[0] / count[0];
  const contrast = LIGHTER / Math.max(0.01, total[1] / count[1] - dark);
  let weights = new Float64Array(TERMS);
  weights[0] = contrast;
  weights[TERMS - 1] = 1.5 * SHADE_STEP - dark * contrast;

  const levels = new Float32Array(size);
  let noise = 1;
  // Shrinking blends squares together. Learn how from the best guesses, then undo it.
  for (let round = 0; round < 5; round++) {
    const products = Array.from({ length: TERMS }, () => new Float64Array(TERMS + 1));
    noise = 0;
    for (let place = 0; place < size; place++) {
      let shade = 0;
      for (let t = 0; t < TERMS; t++) shade += weights[t] * around[place * TERMS + t];
      const level = (shade - lit[place] * LIGHTER) / SHADE_STEP;
      const guess = Math.min(3, Math.max(0, Math.round(level)));
      levels[place] = level;
      noise += Math.min(1, (level - guess) ** 2);
      const target = guess * SHADE_STEP + lit[place] * LIGHTER;
      for (let a = 0; a < TERMS; a++) {
        const value = around[place * TERMS + a];
        for (let b = a; b < TERMS; b++) products[a][b] += value * around[place * TERMS + b];
        products[a][TERMS] += value * target;
      }
    }
    if (round < 4) weights = solve(products);
  }
  const certainty = 1 / Math.max(0.005, noise / size);

  const likely = new Float32Array(size * 2);
  for (let place = 0; place < size; place++) {
    const closest = [9e9, 9e9, 9e9, 9e9];
    SHADE_TO_BITS.forEach((bits, step) => {
      const distance = Math.min(4, (levels[place] - step) ** 2);
      closest[bits >> 1] = Math.min(closest[bits >> 1], distance);
      closest[2 + (bits & 1)] = Math.min(closest[2 + (bits & 1)], distance);
    });
    likely[place * 2] = (closest[0] - closest[1]) * certainty;
    likely[place * 2 + 1] = (closest[2] - closest[3]) * certainty;
  }
  return likely;
}

const NEARBY = [
  [0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1],
];
const TERMS = NEARBY.length + 1;

/** Least squares, from the upper half of a symmetric table with the answers last. */
function solve(table: Float64Array[]): Float64Array<ArrayBuffer> {
  const n = table.length;
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < a; b++) table[a][b] = table[b][a];
  }
  for (let a = 0; a < n; a++) table[a][a] += 1e-6;
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      const part = table[b][a] / table[a][a];
      for (let c = a; c <= n; c++) table[b][c] -= part * table[a][c];
    }
  }
  const answer = new Float64Array(n);
  for (let a = n - 1; a >= 0; a--) {
    let left = table[a][n];
    for (let b = a + 1; b < n; b++) left -= table[a][b] * answer[b];
    answer[a] = left / table[a][a];
  }
  return answer;
}

/** Likely grids, best first. Most copies are the whole picture at another size. */
function* findGrids(picture: Gray): Generator<Grid> {
  const { width, height } = picture;
  for (const size of [SMALL_SQUARE, LARGE_SQUARE]) {
    const square = (Math.max(width, height) * size) / LONGEST_SIDE;
    const whole = { left: 0, top: 0, square };
    if (matches(picture, whole) >= 4) yield whole;
  }
  // Otherwise it may be a screenshot, with other things around the picture.
  for (const square of findSizes(picture)) {
    const grid = findPlace(picture, square);
    if (grid && matches(picture, grid) >= 4) yield grid;
  }
}

const matches = (picture: Gray, grid: Grid) =>
  scoreDigits(picture, grid).filter(({ score }) => score > 0.5).length;

/** Digits repeat at an even distance, which shows how large one square is. */
function findSizes(picture: Gray): number[] {
  const { data, width, height } = picture;
  const columns = new Float64Array(width);
  const rows = new Float64Array(height);
  // Edges count more than large bright and dark areas of a photo.
  for (let y = 1; y < height; y++) {
    for (let x = 1; x < width; x++) {
      const i = y * width + x;
      columns[x] += Math.min(60, Math.abs(data[i] - data[i - 1]));
      rows[y] += Math.min(60, Math.abs(data[i] - data[i - width]));
    }
  }
  const strength = (line: Float64Array, period: number) => {
    let re = 0;
    let im = 0;
    let all = 0;
    const reach = Math.round(period);
    for (let i = reach; i < line.length; i++) {
      const change = line[i] - line[i - Math.round(reach / 2)];
      const angle = (2 * Math.PI * i) / period;
      re += change * Math.cos(angle);
      im += change * Math.sin(angle);
      all += change * change;
    }
    return (re * re + im * im) / (all * line.length + 1);
  };
  const found: { square: number; score: number }[] = [];
  const largest = Math.max(width, height) / 60;
  for (let square = 1.6; square < Math.min(12, largest); square *= 1.0008) {
    const score =
      strength(columns, square * DIGIT_WIDTH) * strength(rows, square * DIGIT_HEIGHT);
    found.push({ square, score });
  }
  found.sort((a, b) => b.score - a.score);
  const sizes: number[] = [];
  for (const { square } of found) {
    if (sizes.every((size) => Math.abs(size / square - 1) > 0.004)) sizes.push(square);
    if (sizes.length === 8) break;
  }
  return sizes;
}

/** Slide the digit pattern over the picture to find where it starts. */
function findPlace(picture: Gray, square: number): Grid | undefined {
  const across = Math.floor(picture.width / square);
  const down = Math.floor(picture.height / square);
  const size = 2 ** Math.ceil(Math.log2(Math.max(across, down) + SQUARES / 2));
  if (size > 2048) return undefined;
  const re = new Float64Array(size * size);
  const im = new Float64Array(size * size);
  const origin = { left: 0, top: 0, square };
  for (let y = 0; y < down; y++) {
    for (let x = 0; x < across; x++) {
      // Compare with the neighbors, so bright parts of a photo don't win.
      const shade = shadeAt(picture, origin, x, y);
      re[y * size + x] =
        shade - (shadeAt(picture, origin, x - 3, y) + shadeAt(picture, origin, x + 3, y)) / 2;
    }
  }
  // The pattern goes in the second half of the numbers, so one pass handles both.
  for (let y = 0; y < SQUARES && y < size; y++) {
    for (let x = 0; x < SQUARES && x < size; x++) {
      const glyph = glyphAt(Math.floor(x / DIGIT_WIDTH), Math.floor(y / DIGIT_HEIGHT));
      im[y * size + x] = glyph[(y % DIGIT_HEIGHT) * DIGIT_WIDTH + (x % DIGIT_WIDTH)] - 0.2;
    }
  }
  transform2d(re, im, size);
  const outRe = new Float64Array(size * size);
  const outIm = new Float64Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const j = ((size - y) % size) * size + ((size - x) % size);
      const aRe = (re[i] + re[j]) / 2;
      const aIm = (im[i] - im[j]) / 2;
      const bRe = (im[i] + im[j]) / 2;
      const bIm = (re[j] - re[i]) / 2;
      // Swapped, because running the transform forward on swapped parts undoes it.
      outIm[i] = aRe * bRe + aIm * bIm;
      outRe[i] = aIm * bRe - aRe * bIm;
    }
  }
  transform2d(outRe, outIm, size);
  let best = 0;
  for (let i = 1; i < outIm.length; i++) if (outIm[i] > outIm[best]) best = i;
  const x = best % size;
  const y = Math.floor(best / size);
  return {
    left: (x > across ? x - size : x) * square,
    top: (y > down ? y - size : y) * square,
    square,
  };
}

/** Nudge the grid until the digits match best. */
function refine(picture: Gray, start: Grid): Grid {
  const chosen = scoreDigits(picture, start)
    .filter(({ score }) => score > 0.4)
    .sort((a, b) => b.score - a.score);
  const some = chosen.filter((_, i) => i % Math.ceil(chosen.length / 150) === 0);
  const total = (grid: Grid) =>
    some.reduce((sum, { column, row }) => sum + scoreDigit(picture, grid, column, row), 0);
  let grid = start;
  let best = total(grid);
  for (let step = start.square / 2; step > start.square / 40; step /= 2) {
    for (let improved = true, tries = 0; improved && tries < 12; tries++) {
      improved = false;
      const size = step / 200;
      for (const [dx, dy, ds] of [
        [step, 0, 0],
        [-step, 0, 0],
        [0, step, 0],
        [0, -step, 0],
        [0, 0, size],
        [0, 0, -size],
        [-step, -step, size],
        [step, step, -size],
      ]) {
        const moved = { left: grid.left + dx, top: grid.top + dy, square: grid.square + ds };
        const score = total(moved);
        if (score > best) {
          [grid, best, improved] = [moved, score, true];
        }
      }
    }
  }
  return grid;
}

function transform2d(re: Float64Array, im: Float64Array, size: number) {
  const lineRe = new Float64Array(size);
  const lineIm = new Float64Array(size);
  for (const [step, next] of [
    [1, size],
    [size, 1],
  ]) {
    for (let line = 0; line < size; line++) {
      for (let i = 0; i < size; i++) {
        lineRe[i] = re[line * next + i * step];
        lineIm[i] = im[line * next + i * step];
      }
      transform(lineRe, lineIm);
      for (let i = 0; i < size; i++) {
        re[line * next + i * step] = lineRe[i];
        im[line * next + i * step] = lineIm[i];
      }
    }
  }
}

/** A fast Fourier transform for lengths that are powers of two. */
function transform(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let length = 2; length <= n; length *= 2) {
    const angle = (-2 * Math.PI) / length;
    for (let k = 0; k < length / 2; k++) {
      const cos = Math.cos(angle * k);
      const sin = Math.sin(angle * k);
      for (let i = k; i < n; i += length) {
        const j = i + length / 2;
        const r = re[j] * cos - im[j] * sin;
        const m = re[j] * sin + im[j] * cos;
        re[j] = re[i] - r;
        im[j] = im[i] - m;
        re[i] += r;
        im[i] += m;
      }
    }
  }
}
