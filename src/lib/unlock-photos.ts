import type { OriginalPhoto } from "./locked-file.ts";

export type LockedPhoto = {
  id: string;
  /** The same for every copy of a locked photo, to count wrong passwords. */
  photo?: string;
  name: string;
  type: string;
  open: (password: string) => Promise<OriginalPhoto>;
};
export type OpenedPhoto = { id: string; file: File; isCopy: boolean };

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
      const { name, type, bytes, isCopy = false } = await photo.open(password);
      // Only ever treat the contents as a picture or video, whatever the file claims to be.
      const safeType = /^(image\/(?!svg)|video\/)/.test(type) ? type : "";
      onOpened({ id: photo.id, file: new File([bytes], name, { type: safeType }), isCopy });
    } catch (error) {
      left.push(photo);
      problem = error instanceof Error ? error.message : "UNKNOWN";
    }
  }
  return { left, problem };
}
