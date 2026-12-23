/** Works on plain http too, where crypto.randomUUID is missing. */
export function createId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function sessionTitle(fileNames: string[]): string {
  const [first = "Photos", ...others] = fileNames.map(withoutExtension);
  return others.length ? `${first} and ${others.length} more` : first;
}

export function protectedName(fileName: string, type: string): string {
  return `${withoutExtension(fileName)}-protected.${type === "image/png" ? "png" : "jpg"}`;
}

export function lockedName(fileName: string): string {
  return `${withoutExtension(fileName)}-locked.png`;
}

/** Number repeated names so files in one download do not replace each other. */
export function uniqueNames(names: string[]): string[] {
  const taken = new Set<string>();
  return names.map((name) => {
    const dot = name.lastIndexOf(".");
    let candidate = name;
    for (let copy = 2; taken.has(candidate); copy++) {
      candidate = `${name.slice(0, dot)}-${copy}${name.slice(dot)}`;
    }
    taken.add(candidate);
    return candidate;
  });
}

export function withoutExtension(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "") || fileName;
}
