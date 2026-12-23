/**
 * Splits data over the pictures of a video, with spare pieces. Any pieces can be missing,
 * as long as enough others are left (a Reed-Solomon code).
 */

/** Version, pieces needed, pieces made, place, length of the data, and an ID for the video. */
const HEADER = 4 + 4 + 4;
const VERSION = 1;
/** One in five pictures can be damaged. */
const SPARE = 0.2;

export type Piece = { needed: number; place: number; length: number; id: number; data: Uint8Array };

/** How many bytes fit in this many pictures. */
export const roomIn = (pictures: number, size: number) =>
  Math.floor(pictures * (1 - SPARE)) * (size - HEADER);

/** Turn data into messages of the same size, one for each picture. */
export function split(data: Uint8Array, size: number): Uint8Array[] {
  const each = size - HEADER;
  const needed = Math.ceil(data.length / each);
  const made = Math.ceil(needed / (1 - SPARE));
  if (made > 255) throw new Error("TOO_LONG");
  const id = crypto.getRandomValues(new Uint8Array(4));
  const parts = Array.from({ length: needed }, (_, i) => {
    const part = new Uint8Array(each);
    part.set(data.subarray(i * each, (i + 1) * each));
    return part;
  });
  return Array.from({ length: made }, (_, place) => {
    const message = new Uint8Array(size);
    message.set([VERSION, needed, made, place]);
    new DataView(message.buffer).setUint32(4, data.length);
    message.set(id, 8);
    const body = message.subarray(HEADER);
    if (place < needed) body.set(parts[place]);
    else parts.forEach((part, i) => addTimes(body, part, factor(place, i)));
    return message;
  });
}

export function readPiece(message: Uint8Array): Piece | undefined {
  const [version, needed, made, place] = message;
  if (version !== VERSION || !needed || place >= made) return undefined;
  const view = new DataView(message.buffer, message.byteOffset);
  const data = message.subarray(HEADER);
  const length = view.getUint32(4);
  if (length > needed * data.length) return undefined;
  return { needed, place, length, id: view.getUint32(8), data };
}

/** Put the data back together from enough different pieces of the same video. */
export function join(pieces: Piece[]): Uint8Array<ArrayBuffer> {
  const { needed, length, data } = pieces[0];
  const parts: (Uint8Array | undefined)[] = Array(needed).fill(undefined);
  for (const piece of pieces) if (piece.place < needed) parts[piece.place] = piece.data;
  const missing = parts.flatMap((part, i) => (part ? [] : [i]));
  const spares = pieces.filter(({ place }) => place >= needed).slice(0, missing.length);
  if (spares.length < missing.length) throw new Error("NOT_LOCKED");

  // Each spare is a sum of all parts. Take away the known ones, then solve for the others.
  const rows = spares.map(({ place, data }) => {
    const sum = data.slice();
    parts.forEach((part, i) => part && addTimes(sum, part, factor(place, i)));
    return { factors: Uint8Array.from(missing, (i) => factor(place, i)), sum };
  });
  for (let i = 0; i < missing.length; i++) {
    const pivot = rows.findIndex((row, at) => at >= i && row.factors[i]);
    [rows[i], rows[pivot]] = [rows[pivot], rows[i]];
    const inverse = divide(1, rows[i].factors[i]);
    scale(rows[i].factors, inverse);
    scale(rows[i].sum, inverse);
    rows.forEach((row, at) => {
      const times = row.factors[i];
      if (at === i || !times) return;
      addTimes(row.factors, rows[i].factors, times);
      addTimes(row.sum, rows[i].sum, times);
    });
  }
  missing.forEach((i, at) => (parts[i] = rows[at].sum));

  const all = new Uint8Array(needed * data.length);
  parts.forEach((part, i) => all.set(part!, i * data.length));
  return all.slice(0, length);
}

/* Bytes are added with XOR and multiplied with these tables, so results always fit in a byte. */
const POWERS = new Uint8Array(510);
const LOGS = new Uint8Array(256);
for (let i = 0, value = 1; i < 255; i++) {
  POWERS[i] = POWERS[i + 255] = value;
  LOGS[value] = i;
  value = (value << 1) ^ (value & 128 ? 0x11d : 0);
}

const divide = (a: number, b: number) => (a ? POWERS[LOGS[a] + 255 - LOGS[b]] : 0);

/** Any square part of this table (a Cauchy matrix) can be solved. */
const factor = (place: number, part: number) => divide(1, place ^ part);

function addTimes(to: Uint8Array, from: Uint8Array, times: number) {
  const log = LOGS[times];
  for (let i = 0; i < to.length; i++) if (from[i]) to[i] ^= POWERS[LOGS[from[i]] + log];
}

function scale(bytes: Uint8Array, times: number) {
  const log = LOGS[times];
  for (let i = 0; i < bytes.length; i++) if (bytes[i]) bytes[i] = POWERS[LOGS[bytes[i]] + log];
}
