import { unlock } from "./locked-file.ts";

export type LockedPhoto = { id: string; name: string; bytes: Uint8Array };
export type OpenedPhoto = { id: string; file: File };

/**
 * Try one password on many photos. Any it doesn't open are kept, so another
 * password can be tried on them.
 */
export async function unlockPhotos(
  photos: LockedPhoto[],
  password: string,
  onOpened: (opened: OpenedPhoto) => void,
): Promise<{ left: LockedPhoto[]; problem?: string }> {
  const left: LockedPhoto[] = [];
  let problem: string | undefined;
  // One at a time, so many large photos never compete for memory.
  for (const photo of photos) {
    try {
      const { name, type, bytes } = await unlock(photo.bytes, password);
      // Only ever treat the contents as a picture, whatever the file claims to be.
      const safeType = /^image\/(?!svg)/.test(type) ? type : "";
      onOpened({ id: photo.id, file: new File([bytes], name, { type: safeType }) });
    } catch (error) {
      left.push(photo);
      problem = error instanceof Error ? error.message : "UNKNOWN";
    }
  }
  return { left, problem };
}
