import type { Box } from "./boxes.ts";
import { lockInside } from "./locked-file.ts";
import { drawLocked } from "./locked-picture.ts";

/**
 * A locked photo holds the original twice. The exact file is stored next to the
 * picture, and a smaller copy is in the 0s and 1s, for when an app removes the first.
 */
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
  const canvas = await drawLocked(bitmap, password, faces).finally(() => bitmap.close());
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
