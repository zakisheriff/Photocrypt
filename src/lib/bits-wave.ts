import type { ToWave } from "./bits-wave.worker.ts";

let worker: Worker | undefined;
/** What to do when each animation is over, by its id. */
export const waveEnds = new Map<number, () => void>();

export function startWaves(): Worker {
  if (!worker) {
    worker = new Worker(new URL("./bits-wave.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<number>) => waveEnds.get(data)?.();
    worker.onerror = () => waveEnds.forEach((end) => end());
  }
  return worker;
}

export const toWave = (message: ToWave, move: Transferable[] = []) => startWaves().postMessage(message, move);
