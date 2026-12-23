import type { Box } from "./boxes.ts";
import type { Strength } from "./strength.ts";

/** What to do with photos: hide faces or everything behind a password, or add noise. */
export type Protection =
  | { kind: "face" | "photo"; password: string }
  | { kind: "noise"; strength: Strength };

export type StagedPhoto = { id: string; file: File; faces: Box[] };

export type Photo = {
  id: string;
  name: string;
  type: string;
  status: "waiting" | "working" | "done" | "failed";
  /** From 0 to 1 while working. */
  progress: number;
  /** Why it failed, as a code from `errors.ts`. */
  problem?: string;
  /** Where the faces are, when only faces are locked. */
  faces?: Box[];
  width?: number;
  height?: number;
};

/** Photos added together and protected the same way. */
export type Batch = {
  id: string;
  /** Missing in history saved before locking existed, which was all noise. */
  kind?: Protection["kind"];
  strength?: Strength;
  photos: Photo[];
};

export type Session = {
  id: string;
  title: string;
  updatedAt: number;
  batches: Batch[];
};

/** Which version of a photo's file to read. */
export type Version = "original" | "protected";
