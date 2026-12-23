import { boxPixels, type Box } from "./boxes.ts";
import { isLocked, makeKey, ROUNDS, SALT, unlock, type OriginalPhoto } from "./locked-file.ts";
import { withoutExtension } from "./names.ts";
import {
  capacity,
  digitsIn,
  drawMessage,
  LARGE_SQUARE,
  LONGEST_SIDE,
  readMessage,
  SMALL_SQUARE,
  DIGIT_HEIGHT,
  DIGIT_WIDTH,
  type Area,
  type Digit,
} from "./picture-code.ts";

/** Square size, or 0 if all is hidden, photo size, place of the copy and its length, two bytes each. */
const DETAILS = 8 * 2;
const TAG = 16;
/** Small faces have little room, so a strip of digits is added to reach this many. */
const FEWEST_DIGITS = 260;
/** Pixels around the digits that are replaced when unlocking, and saved when locking. */
const REPLACED = 6;
const SAVED = 14;
/** Every message has its own salt and so its own key, which makes a fixed nonce safe. */
const SETTINGS: AesGcmParams = { name: "AES-GCM", iv: new Uint8Array(12) };
/** Screenshots are rarely larger, and searching huge pictures is slow. */
const LONGEST_READ = 2600;

/** Draw the picture everyone sees, with an encrypted copy of what it hides. */
export async function drawLocked(photo: ImageBitmap, password: string, faces: Box[]) {
  const scale = LONGEST_SIDE / Math.max(photo.width, photo.height);
  const size = {
    width: Math.max(1, Math.round(photo.width * scale)),
    height: Math.max(1, Math.round(photo.height * scale)),
  };
  const upright = size.height >= size.width;
  const square = faces.length && size.width > LONGEST_SIDE * 0.8 ? LARGE_SQUARE : SMALL_SQUARE;
  const canvas = document.createElement("canvas");
  let areas: Area[];
  if (faces.length) {
    areas = faces.map((face) => boxPixels(face, size.width, size.height));
    const strip = stripFor(size, areas, upright, square);
    canvas.width = upright ? strip.end : size.width;
    canvas.height = upright ? size.height : strip.end;
    if (strip.area) areas.push(strip.area);
  } else {
    // Nothing of the photo shows, so use a shape that no app crops. Apps limit the width,
    // so an upright picture has room for more digits, and so for a sharper copy.
    canvas.width = LONGEST_SIDE * 0.8;
    canvas.height = LONGEST_SIDE;
    areas = [{ left: 0, top: 0, width: canvas.width, height: canvas.height }];
  }
  const context = pen(canvas);
  context.fillStyle = "#0d0d0d";
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (faces.length) context.drawImage(photo, 0, 0, size.width, size.height);

  const digits = digitsIn(areas, canvas.width, canvas.height, square);
  const room = capacity(digits.length) - SALT - TAG - DETAILS;
  const box = faces.length ? around(digits, size, square) : { left: 0, top: 0, ...size };
  const copy = await shrink(photo, size, box, faces.length ? digits : undefined, room, square);

  const plain = new Uint8Array(DETAILS + room);
  const details = new DataView(plain.buffer);
  [
    faces.length ? square : 0,
    size.width,
    size.height,
    box.left,
    box.top,
    box.width,
    box.height,
    copy.length,
  ].forEach((value, i) => details.setUint16(i * 2, value));
  plain.set(copy, DETAILS);
  const message = new Uint8Array(capacity(digits.length));
  const salt = crypto.getRandomValues(new Uint8Array(SALT));
  const key = await makeKey(password, salt, ROUNDS);
  message.set(salt);
  message.set(new Uint8Array(await crypto.subtle.encrypt(SETTINGS, key, plain)), SALT);

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  drawMessage(pixels.data, canvas.width, canvas.height, areas, digits, message, square);
  context.putImageData(pixels, 0, 0);
  return canvas;
}

const toName = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

/** Look for a locked photo in a file, and return a way to open it. */
export async function findLocked(
  file: File,
): Promise<{ photo: string; open: (password: string) => Promise<OriginalPhoto> } | undefined> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (isLocked(bytes)) {
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return {
      photo: toName(new Uint8Array(hash, 0, SALT)),
      open: (password) => unlock(bytes, password),
    };
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST_READ / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = pen(canvas);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const gray = new Float32Array(data.length / 4);
  for (let i = 0; i < gray.length; i++) {
    gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }
  const found = readMessage({ data: gray, width: canvas.width, height: canvas.height });
  if (!found) return undefined;

  const { message, grid, digits } = found;
  const open = async (password: string) => {
    const key = await makeKey(password, message.slice(0, SALT), ROUNDS);
    const plain = await crypto.subtle.decrypt(SETTINGS, key, message.slice(SALT)).catch(() => {
      throw new Error("WRONG_PASSWORD");
    });
    const details = new DataView(plain);
    const [square, width, height, left, top, boxWidth, boxHeight, length] = Array.from(
      { length: DETAILS / 2 },
      (_, i) => details.getUint16(i * 2),
    );
    const copy = await createImageBitmap(
      new Blob([plain.slice(DETAILS, DETAILS + length)], { type: "image/webp" }),
    );
    const result = document.createElement("canvas");
    result.width = width;
    result.height = height;
    const draw = pen(result);
    if (square) {
      const zoom = square / grid.square;
      draw.drawImage(
        canvas,
        -grid.left * zoom,
        -grid.top * zoom,
        canvas.width * zoom,
        canvas.height * zoom,
      );
      clipTo(draw, digits, { width, height }, REPLACED, square);
    }
    draw.drawImage(copy, left, top, boxWidth, boxHeight);
    copy.close();
    const photo = await new Promise<Blob | null>((resolve) =>
      result.toBlob(resolve, "image/jpeg", 0.92),
    );
    if (!photo) throw new Error("UNKNOWN");
    return {
      name: `${withoutExtension(file.name).replace(/-locked$/, "")}.jpg`,
      type: "image/jpeg",
      isCopy: true,
      bytes: new Uint8Array(await photo.arrayBuffer()),
    };
  };
  return { photo: toName(message.subarray(0, SALT)), open };
}

type Size = { width: number; height: number };

const digitSize = (square: number): Size => ({
  width: DIGIT_WIDTH * square,
  height: DIGIT_HEIGHT * square,
});

function pen(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("UNKNOWN");
  context.imageSmoothingQuality = "high";
  return context;
}

/** The strip goes along the longer side, so the picture doesn't get too long for apps. */
function stripFor(
  size: Size,
  faces: Area[],
  upright: boolean,
  square: number,
): { end: number; area?: Area } {
  const digit = digitSize(square);
  const missing = FEWEST_DIGITS - digitsIn(faces, size.width, size.height, square).length;
  const short = upright ? size.width : size.height;
  if (missing <= 0) return { end: short };
  const step = upright ? digit.width : digit.height;
  const perLine = Math.floor(LONGEST_SIDE / (upright ? digit.height : digit.width));
  const start = Math.ceil(short / step) * step;
  const thickness = Math.ceil(missing / perLine) * step;
  return {
    end: start + thickness,
    area: upright
      ? { left: start, top: 0, width: thickness, height: LONGEST_SIDE }
      : { left: 0, top: start, width: LONGEST_SIDE, height: thickness },
  };
}

/**
 * The parts of the photo that digits hide, out to its edges where digits don't fit.
 * Compression smears the digits a little, so more than that is replaced, and even more is
 * saved, which keeps any line from showing around a face.
 */
function hiddenParts(digits: Digit[], { width, height }: Size, extra: number, square: number): Area[] {
  const digit = digitSize(square);
  return digits.flatMap(({ column, row }) => {
    const left = column * digit.width;
    const top = row * digit.height;
    if (left >= width || top >= height) return [];
    const right = left + digit.width * 2 > width ? width : Math.min(width, left + digit.width + extra);
    const bottom = top + digit.height * 2 > height ? height : Math.min(height, top + digit.height + extra);
    const start = { left: Math.max(0, left - extra), top: Math.max(0, top - extra) };
    return [{ ...start, width: right - start.left, height: bottom - start.top }];
  });
}

function around(digits: Digit[], size: Size, square: number): Area {
  const parts = hiddenParts(digits, size, SAVED, square);
  const left = Math.min(...parts.map((part) => part.left));
  const top = Math.min(...parts.map((part) => part.top));
  return {
    left,
    top,
    width: Math.max(...parts.map((part) => part.left + part.width)) - left,
    height: Math.max(...parts.map((part) => part.top + part.height)) - top,
  };
}

function clipTo(context: CanvasRenderingContext2D, digits: Digit[], size: Size, extra: number, square: number) {
  context.beginPath();
  for (const { left, top, width, height } of hiddenParts(digits, size, extra, square)) {
    context.rect(left, top, width, height);
  }
  context.clip();
}

/** Make a copy of the hidden part that fits, as WebP, which Safari can't write itself. */
async function shrink(
  photo: ImageBitmap,
  size: Size,
  box: Area,
  digits: Digit[] | undefined,
  room: number,
  square: number,
): Promise<Uint8Array> {
  const { default: encode } = await import("@jsquash/webp/encode");
  const covered = digits
    ? hiddenParts(digits, size, 0, square).reduce((sum, part) => sum + part.width * part.height, 0)
    : box.width * box.height;
  // Fewer, cleaner pixels look better than many blocky ones.
  for (let detail = 4.5; detail > 0.5; detail *= 0.7) {
    const scale = Math.min(1, Math.sqrt((room * 8 * detail) / covered));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(box.width * scale));
    canvas.height = Math.max(1, Math.round(box.height * scale));
    const context = pen(canvas);
    context.scale(canvas.width / box.width, canvas.height / box.height);
    context.translate(-box.left, -box.top);
    if (digits) clipTo(context, digits, size, SAVED, square);
    context.drawImage(photo, 0, 0, size.width, size.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    for (const share of [1, 0.97, 0.85]) {
      const copy = await encode(pixels, { target_size: Math.floor(room * share), pass: 8, method: 6 });
      if (copy.byteLength <= room) return new Uint8Array(copy);
    }
  }
  throw new Error("UNKNOWN");
}
