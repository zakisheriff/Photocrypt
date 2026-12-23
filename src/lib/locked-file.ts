/**
 * A locked photo is a normal PNG with the encrypted original stored in a chunk
 * of its own. Any app can show the picture, but only the password opens the original.
 */
export type OriginalPhoto = {
  name: string;
  type: string;
  bytes: Uint8Array<ArrayBuffer>;
  /** Brought back from the 0s and 1s, so smaller than the exact original. */
  isCopy?: boolean;
};

const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const CHUNK = "pcRt";
const VERSION = 1;
export const ROUNDS = 600_000;
/** A made-up file could otherwise ask for so many rounds that the page hangs. */
const MOST_ROUNDS = 5_000_000;
export const SALT = 16;
const NONCE = 12;
/** Version, rounds, salt and nonce come before the encrypted part. */
const HEADER = 1 + 4 + SALT + NONCE;

/** Asks AI companies not to use the photo. It is only a request, the lock does the work. */
const NO_AI = `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:plus="http://ns.useplus.org/ldf/xmp/1.0/" plus:DataMining="http://ns.useplus.org/ldf/vocab/DMI-PROHIBITED"/></rdf:RDF></x:xmpmeta>`;

export async function lockInside(
  cover: Uint8Array,
  original: OriginalPhoto,
  password: string,
): Promise<Uint8Array<ArrayBuffer>> {
  const end = findChunk(cover, "IEND");
  if (!end) throw new Error("NOT_LOCKED");
  return join([
    cover.subarray(0, end.start),
    makeChunk("iTXt", new TextEncoder().encode(`XML:com.adobe.xmp\0\0\0\0\0${NO_AI}`)),
    makeChunk(CHUNK, await seal(original, password)),
    cover.subarray(end.start),
  ]);
}

/** Encrypt a file with its name, so only the password brings them back. */
export async function seal(original: OriginalPhoto, password: string): Promise<Uint8Array<ArrayBuffer>> {
  const header = new Uint8Array(HEADER);
  header[0] = VERSION;
  new DataView(header.buffer).setUint32(1, ROUNDS);
  crypto.getRandomValues(header.subarray(5));

  const about = new TextEncoder().encode(
    JSON.stringify({ name: original.name, type: original.type }),
  );
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, about.length);
  const secret = join([size, about, original.bytes]);

  const key = await makeKey(password, saltOf(header), ROUNDS);
  const encrypted = await crypto.subtle.encrypt(settings(header), key, secret);
  return join([header, new Uint8Array(encrypted)]);
}

export async function unlock(file: Uint8Array, password: string): Promise<OriginalPhoto> {
  const chunk = findChunk(file, CHUNK);
  if (!chunk) throw new Error("NOT_LOCKED");
  return unseal(chunk.data, password);
}

export async function unseal(sealed: Uint8Array, password: string): Promise<OriginalPhoto> {
  if (sealed.length <= HEADER || sealed[0] !== VERSION) throw new Error("NOT_LOCKED");
  const header = sealed.slice(0, HEADER);
  const rounds = new DataView(header.buffer).getUint32(1);
  if (rounds < 1 || rounds > MOST_ROUNDS) throw new Error("NOT_LOCKED");

  const key = await makeKey(password, saltOf(header), rounds);
  let secret: Uint8Array<ArrayBuffer>;
  try {
    secret = new Uint8Array(
      await crypto.subtle.decrypt(settings(header), key, sealed.slice(HEADER)),
    );
  } catch {
    throw new Error("WRONG_PASSWORD");
  }
  const size = new DataView(secret.buffer).getUint32(0);
  const { name, type } = JSON.parse(new TextDecoder().decode(secret.subarray(4, 4 + size)));
  return { name, type, bytes: secret.slice(4 + size) };
}

export function isLocked(file: Uint8Array): boolean {
  return findChunk(file, CHUNK) !== undefined;
}

/** The header is covered too, so changing any of it makes unlocking fail. */
function settings(header: Uint8Array<ArrayBuffer>): AesGcmParams {
  return { name: "AES-GCM", iv: header.slice(5 + SALT), additionalData: header };
}

const saltOf = (header: Uint8Array<ArrayBuffer>) => header.slice(5, 5 + SALT);

export async function makeKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
) {
  // Browsers only offer encryption on secure pages.
  if (!crypto.subtle) throw new Error("NOT_SECURE");
  // Phones and computers can write the same accented letter differently.
  const text = new TextEncoder().encode(password.normalize("NFKC"));
  const base = await crypto.subtle.importKey("raw", text, "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

function findChunk(file: Uint8Array, name: string) {
  if (SIGNATURE.some((byte, i) => file[i] !== byte)) return undefined;
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
  for (let start = SIGNATURE.length; start + 12 <= file.length; ) {
    const length = view.getUint32(start);
    const next = start + 12 + length;
    if (next > file.length) return undefined;
    if (String.fromCharCode(...file.subarray(start + 4, start + 8)) === name) {
      return { start, data: file.subarray(start + 8, start + 8 + length) };
    }
    start = next;
  }
  return undefined;
}

function makeChunk(name: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) chunk[4 + i] = name.charCodeAt(i);
  chunk.set(data, 8);
  view.setUint32(8 + data.length, checksum(chunk.subarray(4, 8 + data.length)));
  return chunk;
}

const CHECKSUMS = Uint32Array.from({ length: 256 }, (_, byte) => {
  let value = byte;
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value;
});

function checksum(bytes: Uint8Array): number {
  let value = 0xffffffff;
  for (const byte of bytes) value = CHECKSUMS[(value ^ byte) & 255] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
}

function join(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const all = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}
