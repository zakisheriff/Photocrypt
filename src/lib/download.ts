import { zip } from "fflate";
import { getFile } from "./files.ts";
import { lockedName, protectedName, uniqueNames } from "./names.ts";
import type { Batch, Photo } from "./types.ts";

/**
 * Phones get the share sheet, which can save to the photo library.
 * Computers get a normal download.
 */
export async function downloadPhotos(photos: Photo[], kind: Batch["kind"] = "noise") {
  const names = uniqueNames(
    photos.map((photo) =>
      kind === "noise" ? protectedName(photo.name, photo.type) : lockedName(photo.name),
    ),
  );
  const blobs = await Promise.all(photos.map((photo) => getFile(photo.id, "protected")));
  const files = blobs.flatMap((blob, i) =>
    blob ? [new File([blob], names[i], { type: blob.type })] : [],
  );
  if (!files.length) return;

  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  if (files.length === 1) saveAs(files[0], files[0].name);
  else saveAs(await zipFiles(files), "photocrypt-photos.zip");
}

async function zipFiles(files: File[]): Promise<Blob> {
  const entries: Record<string, Uint8Array> = {};
  for (const file of files) entries[file.name] = new Uint8Array(await file.arrayBuffer());
  return new Promise((resolve, reject) => {
    // Photos are already compressed, so level 0 only packs them together.
    zip(entries, { level: 0 }, (error, data) =>
      error ? reject(error) : resolve(new Blob([data as BlobPart], { type: "application/zip" })),
    );
  });
}

export function saveAs(file: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
