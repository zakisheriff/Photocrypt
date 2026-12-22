import * as tf from "@tensorflow/tfjs-core";
import { applyNoise } from "../engine/apply-noise.ts";
import { startGpu } from "../engine/backend.ts";
import { createEncoder } from "../engine/encoder.ts";
import { findNoise } from "../engine/find-noise.ts";
import type { Layer } from "../engine/layer.ts";
import { openPhoto, readSmallCopy, savePhoto } from "../engine/photo-file.ts";
import { parseSafetensors } from "../engine/safetensors.ts";
import { workingSize } from "../engine/sizes.ts";
import type { ProtectReply, ProtectRequest } from "./messages.ts";

const ROUNDS = 40;

let encoder: Promise<Layer> | undefined;

function loadEncoder(url: string): Promise<Layer> {
  encoder ??= (async () => {
    const [response] = await Promise.all([
      fetch(url).catch(() => {
        throw new Error("OFFLINE");
      }),
      startGpu(),
    ]);
    if (!response.ok) throw new Error("OFFLINE");
    return createEncoder(parseSafetensors(await response.arrayBuffer()));
  })().catch((error) => {
    // Let the next photo try again.
    encoder = undefined;
    throw error;
  });
  return encoder;
}

async function protect({ id, file, limit, detail, modelUrl }: ProtectRequest) {
  const photo = await openPhoto(file);
  const size = workingSize(photo, detail);
  const look = await loadEncoder(modelUrl);
  const pixels = tf.tensor4d(readSmallCopy(photo, size), [1, size.height, size.width, 3]);
  let noise: Float32Array;
  try {
    noise = await findNoise(look, pixels, {
      limit: limit / 255,
      rounds: ROUNDS,
      onProgress: (fraction) => reply({ id, kind: "progress", fraction }),
    });
  } finally {
    pixels.dispose();
  }
  const image = photo.context.getImageData(0, 0, photo.width, photo.height);
  applyNoise(image.data, photo, noise, size);
  photo.context.putImageData(image, 0, 0);
  const result = await savePhoto(photo, file.type);
  reply({ id, kind: "done", file: result, width: photo.width, height: photo.height });
}

function reply(message: ProtectReply) {
  postMessage(message);
}

addEventListener("message", async (event: MessageEvent<ProtectRequest>) => {
  try {
    await protect(event.data);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    reply({ id: event.data.id, kind: "failed", reason });
  }
});
