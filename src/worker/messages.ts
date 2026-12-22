export type ProtectRequest = {
  id: string;
  file: Blob;
  /** Most any color value may change, out of 255. */
  limit: number;
  /** Longest side used while searching for noise. Smaller needs less memory. */
  detail: number;
  modelUrl: string;
};

export type ProtectReply =
  | { id: string; kind: "progress"; fraction: number }
  | { id: string; kind: "done"; file: Blob; width: number; height: number }
  | { id: string; kind: "failed"; reason: string };
