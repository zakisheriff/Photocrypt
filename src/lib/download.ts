import { zip } from "fflate";
import { getFile } from "./files.ts";
import { lockedName, protectedName, uniqueNames } from "./names.ts";
import type { Batch, Photo } from "./types.ts";

export async function downloadPhotos(photos: Photo[], kind: Batch["kind"]) {
  const blobs = await Promise.all(photos.map((photo) => getFile(photo.id, "protected")));
  const isLock = kind === "face" || kind === "photo";
  const files = photos.flatMap((photo, i) => {
    const blob = blobs[i];
    if (!blob) return [];
    const name = isLock ? lockedName(photo.name, blob.type) : protectedName(photo.name, photo.type);
    return [new File([blob], name, { type: blob.type })];
  });
  await downloadFiles(files);
}

/**
 * Phones get the share sheet, which can save to the photo library.
 * Computers get a normal download, as a zip when there are several files.
 */
export async function downloadFiles(chosen: File[]) {
  const names = uniqueNames(chosen.map((file) => file.name));
  const files = chosen.map((file, i) => new File([file], names[i], { type: file.type }));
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

function saveAs(file: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
