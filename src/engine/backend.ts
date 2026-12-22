import * as tf from "@tensorflow/tfjs-core";
import "@tensorflow/tfjs-backend-webgl";
import "@tensorflow/tfjs-backend-webgpu";

/** Use the newest graphics API the browser offers. */
export async function startGpu(): Promise<string> {
  const names = "gpu" in navigator ? ["webgpu", "webgl"] : ["webgl"];
  for (const name of names) {
    try {
      if (await tf.setBackend(name)) {
        await tf.ready();
        return name;
      }
    } catch {
      // Some devices list WebGPU but cannot start it. Try the next one.
    }
  }
  throw new Error("NO_GPU");
}
