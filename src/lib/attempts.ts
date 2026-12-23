/** How long to wait after each three wrong passwords, in seconds. The last one repeats. */
const WAITS = [30, 60, 5 * 60, 10 * 60, 30 * 60];
const TRIES = 3;
const PLACE = "photocrypt-attempts";

type Attempts = { wrong: number; until: number };

/**
 * There is no server, so this is kept in the browser. It slows down guessing on this
 * page, but only a strong password protects against someone who uses their own tools.
 */
function read(): Record<string, Attempts> {
  try {
    return JSON.parse(localStorage.getItem(PLACE) ?? "{}");
  } catch {
    return {};
  }
}

function write(all: Record<string, Attempts>) {
  try {
    localStorage.setItem(PLACE, JSON.stringify(all));
  } catch {
    // Private windows can refuse to store anything.
  }
}

/** Seconds until a photo can be tried again, or 0. */
export function waitFor(photo: string, now = Date.now()): number {
  return Math.max(0, Math.ceil(((read()[photo]?.until ?? 0) - now) / 1000));
}

export function countWrong(photo: string, now = Date.now()) {
  const all = read();
  const wrong = (all[photo]?.wrong ?? 0) + 1;
  const round = wrong / TRIES;
  const wait = Number.isInteger(round) ? WAITS[Math.min(round, WAITS.length) - 1] : 0;
  write({ ...all, [photo]: { wrong, until: now + wait * 1000 } });
}

export function forgetWrong(photo: string) {
  const all = read();
  delete all[photo];
  write(all);
}
