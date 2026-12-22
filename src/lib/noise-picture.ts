/** How much to brighten the noise so people can see it. */
export const NOISE_BOOST = 12;

/** Draw only what changed between two photos, brightened, on a gray background. */
export async function drawNoise(canvas: HTMLCanvasElement, original: Blob, result: Blob) {
  const [before, after] = await Promise.all([createImageBitmap(original), createImageBitmap(result)]);
  // Crop the middle at full size, because shrinking would blur the noise away.
  const scale = after.width / before.width;
  const width = Math.min(after.width, 900);
  const height = Math.min(after.height, 900);
  const left = Math.floor((after.width - width) / 2);
  const top = Math.floor((after.height - height) / 2);
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;

  const read = (image: ImageBitmap, ratio: number) => {
    context.clearRect(0, 0, width, height);
    context.drawImage(image, left / ratio, top / ratio, width / ratio, height / ratio, 0, 0, width, height);
    return context.getImageData(0, 0, width, height);
  };
  const first = read(before, scale);
  const second = read(after, 1);
  before.close();
  after.close();
  for (let i = 0; i < second.data.length; i++) {
    second.data[i] =
      i % 4 === 3 ? 255 : 128 + (second.data[i] - first.data[i]) * NOISE_BOOST;
  }
  context.putImageData(second, 0, 0);
}
