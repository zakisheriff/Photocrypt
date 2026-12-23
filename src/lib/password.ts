/** A random 4-digit code, which is easy to remember and share. */
export function suggestPassword(): string {
  const [number] = crypto.getRandomValues(new Uint32Array(1));
  return String(number % 10000).padStart(4, "0");
}
