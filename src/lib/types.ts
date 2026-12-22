import type { Strength } from "./strength.ts";

export type Photo = {
  id: string;
  name: string;
  type: string;
  status: "waiting" | "working" | "done" | "failed";
  /** From 0 to 1 while working. */
  progress: number;
  /** Why it failed, as a code from `errors.ts`. */
  problem?: string;
  width?: number;
  height?: number;
};

/** Photos added together, protected with the same strength. */
export type Batch = {
  id: string;
  strength: Strength;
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
