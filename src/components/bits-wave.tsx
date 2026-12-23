"use client";

import { useEffect, useRef } from "react";
import { toWave, waveEnds } from "@/lib/bits-wave";
import styles from "./bits-wave.module.css";

let count = 0;

type Props = {
  /** Opens to show what is below, then calls `onEnd`. */
  finish?: boolean;
  /** Start fully covered instead of closing over what is below. */
  covered?: boolean;
  onEnd?: () => void;
};

/** Light flowing through 0s and 1s, over whatever it is placed in. */
export function BitsWave({ finish = false, covered = false, onEnd }: Props) {
  const place = useRef<HTMLSpanElement>(null);
  const id = useRef(0);
  const latest = useRef({ finish, onEnd });

  useEffect(() => {
    latest.current = { finish, onEnd };
    if (finish && id.current) toWave({ finish: id.current });
  }, [finish, onEnd]);

  useEffect(() => {
    const area = place.current!;
    const end = () => latest.current.onEnd?.();
    let me = 0;
    const start = () => {
      const canvas = document.createElement("canvas");
      // Older browsers go straight to the result.
      if (!canvas.transferControlToOffscreen) return end();
      const { width, height } = area.getBoundingClientRect();
      const ratio = Math.min(2, devicePixelRatio);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      area.append(canvas);
      me = id.current = ++count;
      waveEnds.set(me, end);
      const offscreen = canvas.transferControlToOffscreen();
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      toWave({ start: { id: me, canvas: offscreen, width, height, ratio, covered, still } }, [offscreen]);
      if (latest.current.finish) toWave({ finish: me });
    };
    // A photo that just opened needs a moment to get its size. It stays hidden until then.
    area.classList.toggle(styles.covered, covered);
    let timer = setTimeout(start, covered ? 150 : 0);
    let uncover = 0;
    const watcher = new ResizeObserver(() => {
      if (!covered || me) return;
      clearTimeout(timer);
      clearTimeout(uncover);
      timer = setTimeout(start, 150);
      uncover = window.setTimeout(() => area.classList.remove(styles.covered), 600);
    });
    watcher.observe(area);
    return () => {
      watcher.disconnect();
      clearTimeout(timer);
      clearTimeout(uncover);
      id.current = 0;
      if (!me) return;
      waveEnds.delete(me);
      toWave({ stop: me });
      area.replaceChildren();
    };
  }, [covered]);

  return <span ref={place} className={styles.wave} aria-hidden="true" />;
}
