import { halfToFloat32 } from "./half-float.ts";

export type Weight = { shape: number[]; data: Float32Array };

type Header = Record<
  string,
  { dtype: string; shape: number[]; data_offsets: [number, number] }
>;

/** Read a .safetensors file: an 8-byte length, a JSON header, then raw data. */
export function parseSafetensors(file: ArrayBuffer): Map<string, Weight> {
  const headerLength = Number(new DataView(file).getBigUint64(0, true));
  const headerText = new TextDecoder().decode(new Uint8Array(file, 8, headerLength));
  const header = JSON.parse(headerText) as Header;
  const start = 8 + headerLength;

  const weights = new Map<string, Weight>();
  for (const [name, entry] of Object.entries(header)) {
    if (name === "__metadata__") continue;
    if (entry.dtype !== "F16") {
      throw new Error(`Unsupported weight type ${entry.dtype} for ${name}`);
    }
    const [from, to] = entry.data_offsets;
    const data = halfToFloat32(new Uint16Array(file.slice(start + from, start + to)));
    weights.set(name, { shape: entry.shape, data });
  }
  return weights;
}
