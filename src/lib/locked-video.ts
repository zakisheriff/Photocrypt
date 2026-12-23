import type { ConversionAudioOptions, Input } from "mediabunny";
import { makeKey, ROUNDS, SALT, seal, unseal, type OriginalPhoto } from "./locked-file.ts";
import { withoutExtension } from "./names.ts";
import { join, readPiece, roomIn, split, type Piece } from "./pieces.ts";
import { capacity, digitsIn, drawMessage, LONGEST_SIDE, readMessage, VIDEO_SQUARE } from "./picture-code.ts";

/** The shape of stories and reels, so apps show all of it. */
const WIDTH = 720;
const HEIGHT = 1280;
const SQUARE = (VIDEO_SQUARE * HEIGHT) / LONGEST_SIDE;
const RATE = 30;
/** Each picture stays this long, which gives apps time to show it clearly. */
const HOLD = 0.5;
/** Sharp enough for the digits to survive being compressed again. */
const COVER_BITRATE = 4_000_000;
/** Short videos get a longer locked one, because that leaves more room for a clear copy. */
const STRETCH = 3;
const SHORTEST = 10;
/** The longest locked video that reels and statuses take, and the longest to put in one. */
const LONGEST_COVER = 90;
const LONGEST = 60;
const MOST_BYTES = 200 * 1024 * 1024;
const TAG = 16;
/** Every video has its own salt and so its own key, which makes a fixed nonce safe. */
const SETTINGS: AesGcmParams = { name: "AES-GCM", iv: new Uint8Array(12) };
/** Players skip a box they don't know. This name marks the encrypted original. */
const BOX = new TextEncoder().encode("uuidPhotocryptLocked");

type Progress = (share: number) => void;

/**
 * Like a locked photo, a locked video holds the original twice. The exact file is at the
 * end, and a smaller copy is spread over the moving 0s and 1s, for when an app removes the first.
 */
export async function lockVideo(video: Blob, name: string, password: string, onProgress: Progress) {
  if (typeof VideoEncoder === "undefined") throw new Error("NO_VIDEO");
  if (video.size > MOST_BYTES) throw new Error("TOO_LONG");
  const { seconds } = await measure(video);
  if (seconds > LONGEST + 0.5) throw new Error("TOO_LONG");

  const pictures = Math.floor(Math.min(LONGEST_COVER, Math.max(SHORTEST, seconds * STRETCH)) / HOLD);
  const areas = [{ left: 0, top: 0, width: WIDTH, height: HEIGHT }];
  const digits = digitsIn(areas, WIDTH, HEIGHT, SQUARE);
  const size = capacity(digits.length);
  const copy = await shrink(video, seconds, roomIn(pictures, size) - SALT - TAG, (share) =>
    onProgress(share * 0.4),
  );
  const salt = crypto.getRandomValues(new Uint8Array(SALT));
  const encrypted = await crypto.subtle.encrypt(SETTINGS, await makeKey(password, salt, ROUNDS), copy);
  const secret = new Uint8Array(SALT + encrypted.byteLength);
  secret.set(salt);
  secret.set(new Uint8Array(encrypted), SALT);
  const messages = split(secret, size);

  const { BufferTarget, CanvasSource, Mp4OutputFormat, Output } = await import("mediabunny");
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = pen(canvas);
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const source = new CanvasSource(canvas, { codec: "avc", bitrate: COVER_BITRATE, keyFrameInterval: 2 });
  output.addVideoTrack(source, { frameRate: RATE });
  await output.start();
  for (const [index, message] of messages.entries()) {
    const pixels = context.createImageData(WIDTH, HEIGHT);
    for (let i = 0; i < pixels.data.length; i += 4) pixels.data.set([13, 13, 13, 255], i);
    drawMessage(pixels.data, WIDTH, HEIGHT, areas, digits, message, SQUARE);
    context.putImageData(pixels, 0, 0);
    for (let frame = 0; frame < HOLD * RATE; frame++) {
      await source.add(index * HOLD + frame / RATE, 1 / RATE);
    }
    onProgress(0.4 + (0.6 * (index + 1)) / messages.length);
  }
  await output.finalize();

  const original = { name, type: video.type, bytes: new Uint8Array(await video.arrayBuffer()) };
  const sealed = await seal(original, password);
  const start = new Uint8Array(4 + BOX.length);
  new DataView(start.buffer).setUint32(0, start.length + sealed.length);
  start.set(BOX, 4);
  return {
    file: new Blob([target.buffer!, start, sealed], { type: "video/mp4" }),
    width: WIDTH,
    height: HEIGHT,
  };
}

/** Look for a locked video in a file, and return a way to open it. */
export async function findLockedVideo(
  file: File,
  onProgress?: Progress,
): Promise<{ photo: string; open: (password: string) => Promise<OriginalPhoto> } | undefined> {
  const sealed = await findSealed(file);
  if (sealed) {
    return { photo: toName(sealed.subarray(5, 5 + SALT)), open: (password) => unseal(sealed, password) };
  }

  const pieces = await readPieces(file, onProgress);
  if (!pieces) return undefined;
  const secret = join(pieces);
  const open = async (password: string) => {
    const key = await makeKey(password, secret.slice(0, SALT), ROUNDS);
    const plain = await crypto.subtle.decrypt(SETTINGS, key, secret.slice(SALT)).catch(() => {
      throw new Error("WRONG_PASSWORD");
    });
    return {
      name: `${withoutExtension(file.name).replace(/-locked$/, "")}.mp4`,
      type: "video/mp4",
      isCopy: true,
      bytes: new Uint8Array(plain),
    };
  };
  return { photo: toName(secret.subarray(0, SALT)), open };
}

const toName = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

/** The encrypted original, if no app removed it. */
export async function findSealed(file: Blob): Promise<Uint8Array<ArrayBuffer> | undefined> {
  for (let at = 0; at + 8 <= file.size; ) {
    const start = new Uint8Array(await file.slice(at, at + 4 + BOX.length).arrayBuffer());
    const view = new DataView(start.buffer);
    let length = view.getUint32(0);
    if (length === 1 && start.length >= 16) length = Number(view.getBigUint64(8));
    if (length < 8) return undefined;
    if (start.length === 4 + BOX.length && BOX.every((byte, i) => start[4 + i] === byte)) {
      return new Uint8Array(await file.slice(at + start.length, at + length).arrayBuffer());
    }
    at += length;
  }
  return undefined;
}

function pen(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("UNKNOWN");
  return context;
}

async function openVideo(video: Blob): Promise<Input> {
  const { ALL_FORMATS, BlobSource, Input } = await import("mediabunny");
  return new Input({ formats: ALL_FORMATS, source: new BlobSource(video) });
}

async function measure(video: Blob) {
  const input = await openVideo(video);
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) throw new Error("UNREADABLE");
    return {
      seconds: await input.computeDuration(),
      width: await track.getDisplayWidth(),
      height: await track.getDisplayHeight(),
    };
  } catch {
    throw new Error("UNREADABLE");
  } finally {
    input.dispose();
  }
}

/** Make a copy that fits in the 0s and 1s. */
async function shrink(video: Blob, seconds: number, room: number, onProgress: Progress) {
  const { getFirstEncodableAudioCodec } = await import("mediabunny");
  const { width, height } = await measure(video);
  const total = (room * 8) / seconds;
  const sound = Math.round(Math.min(32_000, Math.max(12_000, total * 0.2)));
  const format = { numberOfChannels: 1, sampleRate: 24_000 };
  const codec = await getFirstEncodableAudioCodec(["aac", "opus"], format);
  const sized = (scale: number) => ({
    width: Math.max(16, Math.round((width * scale) / 2) * 2),
    height: Math.max(16, Math.round((height * scale) / 2) * 2),
  });

  // Finding what fits takes a few tries, which are much faster from a small, clear video.
  const largest = Math.min(1, 640 / Math.max(width, height));
  const small = await convert(
    video,
    { ...sized(largest), frameRate: 24, bitrate: 2_500_000 },
    codec ? { ...format, codec, bitrate: sound, forceTranscode: true } : { discard: true },
    (share) => onProgress(share * 0.7),
  );

  let bitrate = (total - sound) * 0.7;
  let best: Uint8Array<ArrayBuffer> | undefined;
  for (let attempt = 0; attempt < 8; attempt++) {
    onProgress(Math.min(0.95, 0.7 + attempt * 0.06));
    // Fewer, cleaner pixels look better than many blocky ones.
    const frameRate = bitrate > 150_000 ? 24 : bitrate > 45_000 ? 15 : 10;
    const scale = Math.min(largest, Math.sqrt(bitrate / frameRate / 0.035 / (width * height)));
    const copy = await convert(small, { ...sized(scale), frameRate, bitrate: Math.round(bitrate) }, {});
    const used = copy.size / room;
    if (used <= 1 && copy.size > (best?.length ?? 0)) best = new Uint8Array(await copy.arrayBuffer());
    // Encoders often miss low targets, so aim again by as much as this one missed.
    if (best && (used > 0.8 || attempt >= 4 || scale === largest)) return best;
    bitrate *= 0.9 / used;
  }
  if (best) return best;
  throw new Error("TOO_LONG");
}

type Size = { width: number; height: number; frameRate: number; bitrate: number };

async function convert(video: Blob, size: Size, audio: ConversionAudioOptions, onProgress?: Progress) {
  const { BufferTarget, Conversion, Mp4OutputFormat, Output } = await import("mediabunny");
  const input = await openVideo(video);
  try {
    const target = new BufferTarget();
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
    const conversion = await Conversion.init({
      input,
      output,
      tracks: "primary",
      video: { ...size, fit: "fill", codec: "avc", keyFrameInterval: 10, forceTranscode: true },
      audio,
    });
    if (!conversion.isValid) throw new Error("UNREADABLE");
    conversion.onProgress = onProgress;
    await conversion.execute();
    return new Blob([target.buffer!], { type: "video/mp4" });
  } finally {
    input.dispose();
  }
}

/** Read pictures until there are enough pieces to bring the copy back. */
async function readPieces(file: Blob, onProgress?: Progress): Promise<Piece[] | undefined> {
  const input = await openVideo(file);
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) return undefined;
    const { CanvasSink } = await import("mediabunny");
    const scale = Math.min(1, HEIGHT / Math.max(await track.getDisplayWidth(), await track.getDisplayHeight()));
    const width = Math.round((await track.getDisplayWidth()) * scale);
    const height = Math.round((await track.getDisplayHeight()) * scale);
    const sink = new CanvasSink(track, { width, height, fit: "fill", poolSize: 2 });
    const first = await track.getFirstTimestamp();
    const end = first + Math.min(await input.computeDuration(), LONGEST_COVER * 1.5);
    const found = new Map<number, Map<number, Piece>>();
    // Pictures are clearest just before they change. The other moments are for trimmed videos.
    for (const moment of [0.8, 0.5, 0.25, 0]) {
      const times: number[] = [];
      for (let time = first + moment * HOLD; time < end; time += HOLD) times.push(time);
      for await (const frame of sink.canvasesAtTimestamps(times)) {
        if (!frame) continue;
        const piece = readFrame(frame.canvas as HTMLCanvasElement);
        if (!piece) continue;
        const pieces = found.get(piece.id) ?? new Map<number, Piece>();
        found.set(piece.id, pieces.set(piece.place, piece));
        onProgress?.(Math.min(1, pieces.size / piece.needed));
        if (pieces.size >= piece.needed) return [...pieces.values()];
      }
      // Nothing at all in this pass means it is just another video.
      if (!found.size && moment === 0.5) return undefined;
    }
    return undefined;
  } finally {
    input.dispose();
  }
}

function readFrame(canvas: HTMLCanvasElement): Piece | undefined {
  const { width, height } = canvas;
  const { data } = pen(canvas).getImageData(0, 0, width, height);
  const gray = new Float32Array(width * height);
  for (let i = 0; i < gray.length; i++) {
    gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }
  const found = readMessage({ data: gray, width, height }, true);
  return found && readPiece(found.message);
}
