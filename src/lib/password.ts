export const SHORTEST_PASSWORD = 8;

/** 32 characters that are hard to mix up, so there is no 0, 1, l or o. */
const LETTERS = "abcdefghijkmnpqrstuvwxyz23456789";

/** Four groups of four, which is far too many combinations to guess. */
export function suggestPassword(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const text = Array.from(bytes, (byte) => LETTERS[byte % LETTERS.length]).join("");
  return text.match(/.{4}/g)!.join("-");
}
