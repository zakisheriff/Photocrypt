import { limitPixels, type Size } from "./sizes.ts";

export type OpenPhoto = Size & {
  canvas: OffscreenCanvas;
  context: OffscreenCanvasRenderingContext2D;
};

/** Decode a photo the right way up. Camera and location details are left behind. */
export async function openPhoto(file: Blob): Promise<OpenPhoto> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("UNREADABLE");
  }
  const size = limitPixels(bitmap);
  const photo = createCanvas(size);
  photo.context.drawImage(bitmap, 0, 0, size.width, size.height);
  bitmap.close();
  return { ...photo, ...size };
}

/** Read a smaller copy of the photo as RGB values from 0 to 1. */
export function readSmallCopy(photo: OpenPhoto, size: Size): Float32Array {
  const { context } = createCanvas(size);
  // Transparent areas are read as white, as most editors do.
  context.fillStyle = "white";
  context.fillRect(0, 0, size.width, size.height);
  context.drawImage(photo.canvas, 0, 0, size.width, size.height);
  const { data } = context.getImageData(0, 0, size.width, size.height);
  const rgb = new Float32Array(size.width * size.height * 3);
  for (let i = 0; i < size.width * size.height; i++) {
    for (let channel = 0; channel < 3; channel++) {
      rgb[i * 3 + channel] = data[i * 4 + channel] / 255;
    }
  }
  return rgb;
}

/** JPEG photos stay JPEG. Everything else becomes PNG, which keeps transparency. */
export function savePhoto(photo: OpenPhoto, originalType: string): Promise<Blob> {
  return photo.canvas.convertToBlob(
    originalType === "image/png" || originalType === "image/webp"
      ? { type: "image/png" }
      : { type: "image/jpeg", quality: 0.95 },
  );
}

function createCanvas({ width, height }: Size) {
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("OUT_OF_MEMORY");
  context.imageSmoothingQuality = "high";
  return { canvas, context };
}
