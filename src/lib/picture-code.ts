/**
 * Writes data behind the 0s and 1s people see, so it survives apps that shrink and
 * compress photos. The picture is a grid of small squares. Those that no digit covers have
 * one of four shades, which is two bits. The digits always follow the same pattern, which
 * is how a reader finds the grid again.
 */

/** The longest side of a picture, in pixels. */
export const LONGEST_SIDE = 1600;
/** Apps limit the width, so wide pictures shrink more and need larger squares. */
export const SMALL_SQUARE = 4;
export const LARGE_SQUARE = 5;
/** Videos are compressed much more, so they need the largest squares. */
export const VIDEO_SQUARE = 7.5;
const SQUARES = LONGEST_SIDE / SMALL_SQUARE;
/** One digit with the space around it, in squares. */
export const DIGIT_WIDTH = 8;
export const DIGIT_HEIGHT = 10;

const DIGIT_SQUARES = DIGIT_WIDTH * DIGIT_HEIGHT;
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

/** How much of a spot the smooth shape of a digit covers, measured in squares. */
function inkAt(digit: number, x: number, y: number, square: number): number {
  const toLine = (ax: number, ay: number, bx: number, by: number) => {
    const along = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2);
    const t = Math.min(1, Math.max(0, along));
    return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
  };
  const distance = digit
    ? Math.min(toLine(3.5, 1.5, 3.5, 7.5), toLine(2.3, 2.6, 3.5, 1.5), toLine(2.4, 7.5, 4.6, 7.5))
    : Math.abs(Math.hypot(x - 3.5, Math.max(0, Math.abs(y - 4.5) - 1)) - 2);
  return Math.min(1, Math.max(0, (0.52 - distance) * square + 0.5));
}

/** How the squares of a 0 and a 1 are used. */
type Style = {
  /** The squares that hold data, the same number for both digits. */
  data: number[][];
  /** How much of each square is covered by the digit. */
  ink: ArrayLike<number>[];
  step: number;
};

const INK = [0, 1].map((digit) =>
  Array.from({ length: DIGIT_SQUARES }, (_, i) => {
    let sum = 0;
    for (let j = 0; j < 64; j++) {
      const x = (i % DIGIT_WIDTH) + ((j % 8) + 0.5) / 8;
      const y = Math.floor(i / DIGIT_WIDTH) + (Math.floor(j / 8) + 0.5) / 8;
      sum += inkAt(digit, x, y, SMALL_SQUARE);
    }
    return sum / 64;
  }),
);
const EVERY_SQUARE = Array.from({ length: DIGIT_SQUARES }, (_, i) => i);
const STYLE: Style = {
  data: INK.map((ink) =>
    [...EVERY_SQUARE].sort((a, b) => ink[a] - ink[b] || a - b).slice(0, 60).sort((a, b) => a - b),
  ),
  ink: INK,
  step: 32,
};
/** Photos locked before the digits were smooth also have data in the digits themselves. */
const OLD_STYLE: Style = { data: [EVERY_SQUARE, EVERY_SQUARE], ink: GLYPHS, step: 32 };

/** Whether a 0 or a 1 goes here. Looks random, but is the same in every photo. */
function digitAt(column: number, row: number): number {
  let value = Math.imul(column + 1, 0x9e3779b1) ^ Math.imul(row + 1, 0x85ebca77);
  value = Math.imul(value ^ (value >>> 15), 0x2c1b3c6d);
  value = Math.imul(value ^ (value >>> 12), 0x297a2d39);
  return (value >>> 16) & 1;
}

const glyphAt = (column: number, row: number) => GLYPHS[digitAt(column, row)];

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
export function capacity(digits: number, style = STYLE): number {
  return bytesIn(digits * style.data[0].length * 2);
}

const bytesIn = (bits: number) => Math.max(0, Math.floor(bits / 2 / 8 - TAIL / 8) - CHECK);

/** Cover areas with random shades, then write the message around the digits. */
export function drawMessage(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  areas: Area[],
  digits: Digit[],
  message: Uint8Array,
  square: number,
) {
  const across = Math.ceil(width / square);
  const down = Math.ceil(height / square);
  // Digits only fit in whole steps, so the edges they can't reach stay random.
  const levels = randomBytes(across * down).map((value) => value & 3);
  const bits = protect(message, digits.length * STYLE.data[0].length * 2);
  let used = 0;
  for (const { column, row } of digits) {
    for (const i of STYLE.data[digitAt(column, row)]) {
      const x = column * DIGIT_WIDTH + (i % DIGIT_WIDTH);
      const y = row * DIGIT_HEIGHT + Math.floor(i / DIGIT_WIDTH);
      levels[y * across + x] = BITS_TO_SHADE[(bits[used++] << 1) | bits[used++]];
    }
  }
  // Shades blend from the middle of one square to the next, which hides the grid.
  const shade = (x: number, y: number) => {
    const px = Math.min(across - 1, Math.max(0, (x + 0.5) / square - 0.5));
    const py = Math.min(down - 1, Math.max(0, (y + 0.5) / square - 0.5));
    const left = Math.min(across - 2, Math.floor(px));
    const top = Math.min(down - 2, Math.floor(py));
    const i = top * across + left;
    const dx = px - left;
    const dy = py - top;
    return (
      STYLE.step *
      ((levels[i] * (1 - dx) + levels[i + 1] * dx) * (1 - dy) +
        (levels[i + across] * (1 - dx) + levels[i + across + 1] * dx) * dy)
    );
  };
  const wide = DIGIT_WIDTH * square;
  const inks = [0, 1].map((digit) =>
    Float32Array.from({ length: wide * DIGIT_HEIGHT * square }, (_, i) =>
      inkAt(digit, ((i % wide) + 0.5) / square, (Math.floor(i / wide) + 0.5) / square, square),
    ),
  );
  const paint = (left: number, top: number, right: number, bottom: number, digit?: number) => {
    for (let y = top; y < Math.min(bottom, height); y++) {
      for (let x = left; x < Math.min(right, width); x++) {
        const ink = digit === undefined ? 0 : inks[digit][(y - top) * wide + x - left];
        const at = (y * width + x) * 4;
        pixels[at] = pixels[at + 1] = pixels[at + 2] = shade(x, y) * (1 - ink) + 255 * ink;
        pixels[at + 3] = 255;
      }
    }
  };
  for (const { left, top, width: w, height: h } of areas) paint(left, top, left + w, top + h);
  for (const { column, row } of digits) {
    const left = column * DIGIT_WIDTH * square;
    const top = row * DIGIT_HEIGHT * square;
    paint(left, top, left + DIGIT_WIDTH * square, top + DIGIT_HEIGHT * square, digitAt(column, row));
  }
}

/** Browsers only give out this many random bytes at a time. */
function randomBytes(size: number): Uint8Array {
  const bytes = new Uint8Array(size);
  for (let i = 0; i < size; i += 65536) crypto.getRandomValues(bytes.subarray(i, i + 65536));
  return bytes;
}

/** Find and read a message, or nothing if there is none or too much is damaged. */
export function readMessage(
  picture: Gray,
  isVideo = false,
): { message: Uint8Array<ArrayBuffer>; grid: Grid; digits: Digit[] } | undefined {
  for (const start of isVideo ? videoGrid(picture) : findGrids(picture)) {
    const grid = refine(picture, start);
    const scores = scoreDigits(picture, grid);
    const tried = new Set<string>();
    for (const digits of likelyDigits(scores)) {
      const name = digits.map(({ column, row }) => `${column},${row}`).join();
      if (tried.has(name) || capacity(digits.length) < 1) continue;
      tried.add(name);
      for (const style of [STYLE, OLD_STYLE]) {
        const message = recover(readShades(picture, grid, digits, style));
        if (message) return { message, grid, digits };
      }
    }
  }
  return undefined;
}

type Scored = Digit & { score: number };

/** The digits must be exactly the ones that were drawn, so try a few ways to tell. */
function* likelyDigits(scores: Scored[]): Generator<Scored[]> {
  for (const least of [0.55, 0.4, 0.65]) {
    const good = scores.filter(({ score }) => score > least);
    const has = new Set(good.map(({ column, row }) => row * SQUARES + column));
    const beside = ({ column, row }: Digit) =>
      [row * SQUARES + column - 1, row * SQUARES + column + 1, (row - 1) * SQUARES + column, (row + 1) * SQUARES + column]
        .filter((place) => has.has(place)).length;
    // A lone match is part of the photo, and a lone gap is a covered digit.
    yield scores.filter((digit) => (digit.score > least ? beside(digit) > 0 : beside(digit) > 2));
  }
  // Rounded corners, time stamps and stickers can cover digits at the edge of an area.
  const good = scores.filter(({ score }) => score > 0.55);
  const left = new Set(good);
  const boxes: { left: number; right: number; top: number; bottom: number }[] = [];
  while (left.size) {
    const group = [left.values().next().value!];
    left.delete(group[0]);
    for (const digit of group) {
      for (const other of left) {
        if (Math.abs(other.column - digit.column) + Math.abs(other.row - digit.row) === 1) {
          left.delete(other);
          group.push(other);
        }
      }
    }
    if (group.length < 2) continue;
    const columns = group.map(({ column }) => column);
    const rows = group.map(({ row }) => row);
    boxes.push({
      left: Math.min(...columns),
      right: Math.max(...columns),
      top: Math.min(...rows),
      bottom: Math.max(...rows),
    });
  }
  yield scores.filter(({ column, row }) =>
    boxes.some((b) => column >= b.left && column <= b.right && row >= b.top && row <= b.bottom),
  );
}

/** Double up the bits so mistakes can be fixed, and spread them over the picture. */
function protect(message: Uint8Array, size: number): Uint8Array {
  const checked = new Uint8Array(message.length + CHECK);
  checked.set(message);
  new DataView(checked.buffer).setUint32(message.length, checksum(message));
  const bits = randomBytes(size).map((value) => value & 1);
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
  const bytes = bytesIn(likely.length) + CHECK;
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

function scoreDigits(picture: Gray, grid: Grid): Scored[] {
  const scores: Scored[] = [];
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

function readShades(picture: Gray, grid: Grid, digits: Scored[], style: Style): Float32Array {
  const each = style.data[0].length;
  const size = digits.length * each;
  /** Each square's shade, those of the squares around it, and how much the digit covers. */
  const around = new Float64Array(size * TERMS);
  const sums = { n: 0, ink: 0, inks: 0, shade: 0, both: 0 };
  let place = 0;
  for (const { column, row } of digits) {
    const digit = digitAt(column, row);
    const ink = style.ink[digit];
    const shades = new Float64Array(PADDED * (DIGIT_HEIGHT + 4));
    for (let k = 0; k < shades.length; k++) {
      const x = (k % PADDED) - 2;
      const y = Math.floor(k / PADDED) - 2;
      const shade = shadeAt(picture, grid, column * DIGIT_WIDTH + x, row * DIGIT_HEIGHT + y) / 255;
      shades[k] = shade;
      if (x < 0 || y < 0 || x >= DIGIT_WIDTH || y >= DIGIT_HEIGHT) continue;
      const covered = ink[y * DIGIT_WIDTH + x];
      sums.n++;
      sums.ink += covered;
      sums.inks += covered * covered;
      sums.shade += shade;
      sums.both += covered * shade;
    }
    for (const i of style.data[digit]) {
      const middle = (Math.floor(i / DIGIT_WIDTH) + 2) * PADDED + (i % DIGIT_WIDTH) + 2;
      NEARBY.forEach(([dx, dy], term) => {
        around[place + term] = shades[middle + dy * PADDED + dx];
      });
      around[place + TERMS - 2] = ink[i];
      around[place + TERMS - 1] = 1;
      place += TERMS;
    }
  }
  // Apps can change brightness and contrast, so measure both from the digits.
  const slope =
    (sums.n * sums.both - sums.ink * sums.shade) / (sums.n * sums.inks - sums.ink * sums.ink);
  const dark = (sums.shade - slope * sums.ink) / sums.n;
  const lighter = style === OLD_STYLE ? 159 : 255 - 1.5 * style.step;
  const contrast = lighter / Math.max(0.01, slope) / style.step;
  let weights = new Float64Array(TERMS);
  weights[0] = contrast;
  weights[TERMS - 2] = -lighter / style.step;
  weights[TERMS - 1] = 1.5 - dark * contrast;

  const levels = new Float32Array(size);
  // A digit that matches less than most is probably covered, so its shades mean little.
  const usual = digits.map(({ score }) => score).sort((a, b) => a - b)[digits.length >> 1];
  const trust = digits.map(({ score }) => Math.min(1, Math.max(0.01, (score / usual - 0.7) / 0.2)));
  const noise = new Float64Array(digits.length);
  // The light of a digit spills into the squares beside it, in the same way every time.
  const spill = [0, 1].map(() => new Float64Array(each));
  const kinds = digits.map(({ column, row }) => digitAt(column, row));
  // Shrinking blends squares together. Learn how from the best guesses, then undo it.
  for (let round = 0; round < ROUNDS; round++) {
    const products = Array.from({ length: TERMS }, () => new Float64Array(TERMS + 1));
    noise.fill(0);
    const offs = [0, 1].map(() => new Float64Array(each));
    const seen = [0, 1].map(() => new Float64Array(each));
    for (let place = 0; place < size; place++) {
      let level = -spill[kinds[Math.floor(place / each)]][place % each];
      for (let t = 0; t < TERMS; t++) level += weights[t] * around[place * TERMS + t];
      levels[place] = level;
    }
    // Encrypted data uses every shade equally often, so each gets a quarter of the squares.
    const sorted = levels.slice().sort();
    const [low, half, high] = [0.25, 0.5, 0.75].map((part) => sorted[Math.floor(size * part)]);
    for (let place = 0; place < size; place++) {
      const digit = Math.floor(place / each);
      const kind = kinds[digit];
      const spot = place % each;
      const level = levels[place];
      const guess = level < half ? (level < low ? 0 : 1) : level < high ? 2 : 3;
      offs[kind][spot] += (level - guess) * trust[digit];
      seen[kind][spot] += trust[digit];
      noise[digit] += Math.min(1, (level - guess) ** 2) / each;
      for (let a = 0; a < TERMS; a++) {
        const value = around[place * TERMS + a] * trust[digit];
        for (let b = a; b < TERMS; b++) products[a][b] += value * around[place * TERMS + b];
        products[a][TERMS] += value * (guess + spill[kind][spot]);
      }
    }
    if (round === ROUNDS - 1) break;
    weights = solve(products);
    spill.forEach((off, kind) =>
      off.forEach((_, spot) => (off[spot] += offs[kind][spot] / (seen[kind][spot] + 1))),
    );
  }
  const average = noise.reduce((sum, value) => sum + value, 0) / digits.length;
  const likely = new Float32Array(size * 2);
  for (let place = 0; place < size; place++) {
    const closest = [9e9, 9e9, 9e9, 9e9];
    SHADE_TO_BITS.forEach((bits, step) => {
      const distance = Math.min(4, (levels[place] - step) ** 2);
      closest[bits >> 1] = Math.min(closest[bits >> 1], distance);
      closest[2 + (bits & 1)] = Math.min(closest[2 + (bits & 1)], distance);
    });
    const digit = Math.floor(place / each);
    const weight = trust[digit] / (0.01 + noise[digit] + average);
    likely[place * 2] = (closest[0] - closest[1]) * weight;
    likely[place * 2 + 1] = (closest[2] - closest[3]) * weight;
  }
  return likely;
}

/** The square itself, then the others in the five by five around it. */
const NEARBY = Array.from({ length: 25 }, (_, i) => [((i + 12) % 25) % 5 - 2, Math.floor(((i + 12) % 25) / 5) - 2]);
const TERMS = NEARBY.length + 2;
const ROUNDS = 8;
/** A digit with the squares around it that `NEARBY` reaches. */
const PADDED = DIGIT_WIDTH + 4;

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
/** Apps never put anything around a video, and searching every picture of one is slow. */
function* videoGrid(picture: Gray): Generator<Grid> {
  const square = (Math.max(picture.width, picture.height) * VIDEO_SQUARE) / LONGEST_SIDE;
  const whole = { left: 0, top: 0, square };
  if (matches(picture, whole) >= 4) yield whole;
}

function* findGrids(picture: Gray): Generator<Grid> {
  const { width, height } = picture;
  for (const size of [SMALL_SQUARE, LARGE_SQUARE]) {
    const square = (Math.max(width, height) * size) / LONGEST_SIDE;
    const whole = { left: 0, top: 0, square };
    if (matches(picture, whole) >= 4) yield whole;
  }
  // Otherwise it may be a screenshot, with other things around the picture.
  const seen: Grid[] = [];
  for (const patch of findPatches(picture)) {
    let grid = findPlace(picture, patch);
    // Each round matches digits further from where the search began.
    for (let round = 0; round < 5; round++) grid = refine(picture, grid);
    const isSame = (other: Grid) =>
      Math.abs(other.square / grid.square - 1) < 0.002 &&
      Math.hypot(other.left - grid.left, other.top - grid.top) < grid.square;
    if (seen.some(isSame)) continue;
    seen.push(grid);
    if (matches(picture, grid) >= 4) yield grid;
  }
}

const matches = (picture: Gray, grid: Grid) =>
  scoreDigits(picture, grid).filter(({ score }) => score > 0.5).length;

/** A part of the picture that seems to hold digits, and how large its squares are. */
type Patch = { left: number; top: number; size: number; square: number };

/** Digits repeat at an even distance, both across and down, which little else does. */
function findPatches(picture: Gray): Patch[] {
  const { data, width, height } = picture;
  const squares: number[] = [];
  for (let square = 1.5; square < 8; square *= 1.01) squares.push(square);
  const found: (Patch & { score: number })[] = [];
  for (const size of [160, 320]) {
    if (size > Math.min(width, height)) continue;
    // Fade out toward the edges, so a patch's own border doesn't look like a pattern.
    const fade = Float64Array.from({ length: size }, (_, i) => Math.sin((Math.PI * (i + 0.5)) / size) ** 2);
    const waves = squares.map((square) =>
      [DIGIT_WIDTH, DIGIT_HEIGHT].map((length) => {
        const angle = (2 * Math.PI) / (length * square);
        return {
          cos: Float64Array.from({ length: size }, (_, i) => Math.cos(angle * i) * fade[i]),
          sin: Float64Array.from({ length: size }, (_, i) => Math.sin(angle * i) * fade[i]),
        };
      }),
    );
    const steps = (length: number) =>
      Array.from({ length: Math.ceil((length - size) / (size / 2)) + 1 }, (_, i) =>
        Math.min(length - size, (i * size) / 2),
      );
    for (const top of steps(height)) {
      for (const left of steps(width)) {
        const lines = [new Float64Array(size), new Float64Array(size)];
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const shade = data[(top + y) * width + left + x];
            lines[0][x] += shade;
            lines[1][y] += shade;
          }
        }
        const powers = lines.map((line) => {
          const middle = line.reduce((sum, value) => sum + value, 0) / size;
          return line.reduce((sum, value, i) => {
            line[i] = value - middle;
            return sum + line[i] ** 2;
          }, 1e4);
        });
        let best = { square: 0, score: 0 };
        waves.forEach((pair, index) => {
          let score = 1;
          pair.forEach(({ cos, sin }, axis) => {
            let re = 0;
            let im = 0;
            for (let i = 0; i < size; i++) {
              re += lines[axis][i] * cos[i];
              im += lines[axis][i] * sin[i];
            }
            score *= (re * re + im * im) / powers[axis] / size;
          });
          // A few repeats can happen by chance, but many rarely do.
          score /= squares[index] ** 2;
          if (score > best.score) best = { square: squares[index], score };
        });
        found.push({ left, top, size, ...best });
      }
    }
  }
  return found.sort((a, b) => b.score - a.score).slice(0, 14);
}

/** Slide the digit pattern over a patch to find which part of it this is. */
function findPlace(picture: Gray, { left, top, size: length, square }: Patch): Grid {
  const size = 512;
  const across = Math.min(size - SQUARES, Math.floor(length / square));
  const re = new Float64Array(size * size);
  const im = new Float64Array(size * size);
  const origin = { left, top, square };
  let sum = 0;
  for (let y = 0; y < across; y++) {
    for (let x = 0; x < across; x++) sum += re[y * size + x] = shadeAt(picture, origin, x, y);
  }
  const middle = sum / across ** 2;
  for (let y = 0; y < across; y++) {
    for (let x = 0; x < across; x++) re[y * size + x] -= middle;
  }
  // The pattern goes in the second half of the numbers, so one pass handles both.
  for (let y = 0; y < SQUARES; y++) {
    for (let x = 0; x < SQUARES; x++) {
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
    left: left + (x > across ? x - size : x) * square,
    top: top + (y > across ? y - size : y) * square,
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
  // Resize around the digits that match, so they stay in place while others line up.
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / (values.length || 1);
  const middle = {
    x: (mean(some.map(({ column }) => column)) + 0.5) * DIGIT_WIDTH,
    y: (mean(some.map(({ row }) => row)) + 0.5) * DIGIT_HEIGHT,
  };
  const reach = Math.max(
    20,
    ...some.map(({ column }) => Math.abs((column + 0.5) * DIGIT_WIDTH - middle.x)),
    ...some.map(({ row }) => Math.abs((row + 0.5) * DIGIT_HEIGHT - middle.y)),
  );
  let grid = start;
  let best = total(grid);
  for (let step = start.square / 2; step > start.square / 40; step /= 2) {
    for (let improved = true, tries = 0; improved && tries < 12; tries++) {
      improved = false;
      const size = step / reach;
      for (const [dx, dy, ds] of [
        [step, 0, 0],
        [-step, 0, 0],
        [0, step, 0],
        [0, -step, 0],
        [-size * middle.x, -size * middle.y, size],
        [size * middle.x, size * middle.y, -size],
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
