import type { Box } from "./boxes.ts";

/** Hide only the marked faces, or the whole photo, behind a password. */
export type Protection = { kind: "face" | "photo"; password: string };

export type StagedPhoto = { id: string; file: File; faces: Box[] };

export type Photo = {
  id: string;
  name: string;
  type: string;
  status: "waiting" | "working" | "done" | "failed";
  /** How much of a video is locked, from 0 to 1. */
  progress?: number;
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
  /** Missing or "noise" in old history, from before photos could be locked. */
  kind?: Protection["kind"] | "noise";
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
