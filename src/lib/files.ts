import { useEffect, useState } from "react";
import { loadFile, saveFile } from "./storage.ts";
import type { Version } from "./types.ts";

/** Files from this visit, so everything works even if the browser blocks saving. */
const recent = new Map<string, Blob>();

const keyOf = (photoId: string, version: Version) => `${photoId}/${version}`;

export async function keepFile(photoId: string, version: Version, file: Blob) {
  recent.set(keyOf(photoId, version), file);
  await saveFile(photoId, version, file);
}

export async function getFile(photoId: string, version: Version): Promise<Blob | undefined> {
  return recent.get(keyOf(photoId, version)) ?? (await loadFile(photoId, version));
}

export function forgetFiles(photoId: string) {
  recent.delete(keyOf(photoId, "original"));
  recent.delete(keyOf(photoId, "protected"));
}

/** An image address for a photo, released when it is no longer on screen. */
export function usePhotoUrl(photoId: string, version: Version, ready = true) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!ready) return;
    let current: string | undefined;
    let stopped = false;
    getFile(photoId, version)
      .then((file) => {
        if (!file || stopped) return;
        current = URL.createObjectURL(file);
        setUrl(current);
      })
      .catch(() => {});
    return () => {
      stopped = true;
      if (current) URL.revokeObjectURL(current);
    };
  }, [photoId, version, ready]);
  return url;
}
