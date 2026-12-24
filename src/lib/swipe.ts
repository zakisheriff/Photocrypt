/** Places where a sideways drag already does something else. */
const TAKEN = "input, textarea, video, dialog, [role=tablist], [role=dialog], [role=alertdialog]";
/** Browsers go back when a swipe starts at the very edge of the screen. */
const EDGE = 24;
/** Movement that decides between scrolling and swiping, and then how far a swipe goes. */
const START = 10;
const FAR = 48;

type Move = "waiting" | "swipe" | "none";

/** A swipe is clearly more sideways than up or down. */
export function moveOf(x: number, y: number): Move {
  if (Math.hypot(x, y) < START) return "waiting";
  return Math.abs(x) > Math.abs(y) * 1.5 ? "swipe" : "none";
}

function scrollsSideways(element: Element | null): boolean {
  for (; element; element = element.parentElement) {
    if (element.scrollWidth > element.clientWidth && /auto|scroll/.test(getComputedStyle(element).overflowX)) {
      return true;
    }
  }
  return false;
}

/** Tell when a finger swipes across the page. Returns a way to stop. */
export function watchSwipes(onSwipe: (to: "left" | "right") => void) {
  let from: { x: number; y: number } | undefined;
  let move: Move = "none";
  let told = false;

  const start = (event: TouchEvent) => {
    const { clientX: x, clientY: y } = event.touches[0];
    const target = event.target as Element;
    const free =
      event.touches.length === 1 &&
      x > EDGE &&
      x < innerWidth - EDGE &&
      !target.closest(TAKEN) &&
      !scrollsSideways(target);
    from = free ? { x, y } : undefined;
    move = "waiting";
    told = false;
  };
  const drag = (event: TouchEvent) => {
    if (!from) return;
    const x = event.touches[0].clientX - from.x;
    if (move === "waiting") move = moveOf(x, event.touches[0].clientY - from.y);
    if (move === "none") from = undefined;
    if (move === "swipe" && !told && Math.abs(x) > FAR) {
      told = true;
      onSwipe(x > 0 ? "right" : "left");
    }
  };
  const end = (event: TouchEvent) => {
    // Otherwise a swipe that starts and ends on a button would also press it.
    if (from && move === "swipe" && event.cancelable) event.preventDefault();
    from = undefined;
  };

  addEventListener("touchstart", start, { passive: true });
  addEventListener("touchmove", drag, { passive: true });
  addEventListener("touchend", end, { passive: false });
  addEventListener("touchcancel", end);
  return () => {
    removeEventListener("touchstart", start);
    removeEventListener("touchmove", drag);
    removeEventListener("touchend", end);
    removeEventListener("touchcancel", end);
  };
}
