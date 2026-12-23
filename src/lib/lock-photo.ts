import { boxPixels, type Box } from "./boxes.ts";
import { lockInside } from "./locked-file.ts";

/** The part everyone sees is only a stand-in, because the original is locked inside. */
const LONGEST_SIDE = 1600;
const WHOLE_PHOTO: Box = { x: 0, y: 0, width: 1, height: 1 };

export async function lockPhoto(
  photo: Blob,
  name: string,
  password: string,
  /** Areas to hide. Leave empty to hide the whole photo. */
  faces: Box[],
): Promise<{ file: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(photo).catch(() => {
    throw new Error("UNREADABLE");
  });
  const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("UNKNOWN");
  if (faces.length) {
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  }
  bitmap.close();
  for (const face of faces.length ? faces : [WHOLE_PHOTO]) coverWithBits(context, face);

  const cover = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!cover) throw new Error("UNKNOWN");
  const original = { name, type: photo.type, bytes: new Uint8Array(await photo.arrayBuffer()) };
  const locked = await lockInside(new Uint8Array(await cover.arrayBuffer()), original, password);
  return {
    file: new Blob([locked], { type: "image/png" }),
    width: canvas.width,
    height: canvas.height,
  };
}

/**
 * Replace an area with random 0s and 1s, like the logo. Nothing here comes from
 * the photo, unlike blur, so there is no face left to bring back.
 */
function coverWithBits(context: CanvasRenderingContext2D, box: Box) {
  const { width, height } = context.canvas;
  const area = boxPixels(box, width, height);
  const size = Math.max(8, Math.round(Math.max(width, height) / 90));
  context.save();
  context.beginPath();
  context.rect(area.left, area.top, area.width, area.height);
  context.clip();
  context.fillStyle = "#0d0d0d";
  context.fillRect(area.left, area.top, area.width, area.height);
  context.font = `600 ${size}px ui-monospace, Menlo, Consolas, monospace`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  for (let y = area.top; y < area.top + area.height; y += size * 1.15) {
    const row = crypto.getRandomValues(new Uint8Array(Math.ceil(area.width / (size * 0.8))));
    row.forEach((value, column) => {
      context.fillStyle = `rgb(255 255 255 / ${35 + (value >> 2)}%)`;
      context.fillText(String(value & 1), area.left + (column + 0.5) * size * 0.8, y + size * 0.6);
    });
  }
  context.restore();
}
