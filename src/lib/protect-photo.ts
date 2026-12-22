import type { ProtectReply, ProtectRequest } from "../worker/messages.ts";
import { FINAL_PROBLEMS } from "./errors.ts";

export type ProtectedPhoto = { file: Blob; width: number; height: number };

/** Try fine detail first, then less if the device runs out of memory. */
const DETAIL_LEVELS = [768, 512, 384];

let worker: Worker | undefined;
let queue: Promise<unknown> = Promise.resolve();

/** Protect one photo. Photos wait their turn so they never compete for memory. */
export function protectPhoto(
  file: Blob,
  limit: number,
  onProgress: (fraction: number) => void,
): Promise<ProtectedPhoto> {
  const result = queue.then(() => protectWithRetries(file, limit, onProgress));
  queue = result.catch(() => {});
  return result;
}

async function protectWithRetries(
  file: Blob,
  limit: number,
  onProgress: (fraction: number) => void,
): Promise<ProtectedPhoto> {
  if (typeof OffscreenCanvas === "undefined") throw new Error("OLD_BROWSER");
  const isPhone = matchMedia("(pointer: coarse) and (max-width: 700px)").matches;
  let problem: unknown;
  for (const detail of isPhone ? DETAIL_LEVELS.slice(1) : DETAIL_LEVELS) {
    try {
      return await runWorker(file, limit, detail, onProgress);
    } catch (error) {
      problem = error;
      if (error instanceof Error && FINAL_PROBLEMS.includes(error.message)) break;
      // Start fresh, because a worker that ran out of memory may stay broken.
      stopWorker();
    }
  }
  throw problem;
}

function runWorker(
  file: Blob,
  limit: number,
  detail: number,
  onProgress: (fraction: number) => void,
): Promise<ProtectedPhoto> {
  worker ??= new Worker(new URL("../worker/protect.worker.ts", import.meta.url), {
    type: "module",
  });
  const active = worker;
  const id = `${Date.now()}`;
  return new Promise<ProtectedPhoto>((resolve, reject) => {
    active.onmessage = ({ data }: MessageEvent<ProtectReply>) => {
      if (data.id !== id) return;
      if (data.kind === "progress") onProgress(data.fraction);
      else if (data.kind === "done") resolve(data);
      else reject(new Error(data.reason));
    };
    active.onerror = () => reject(new Error("CRASHED"));
    const modelUrl = new URL("/models/taesd-encoder.safetensors", location.origin).href;
    active.postMessage({ id, file, limit, detail, modelUrl } satisfies ProtectRequest);
  });
}

function stopWorker() {
  worker?.terminate();
  worker = undefined;
}
