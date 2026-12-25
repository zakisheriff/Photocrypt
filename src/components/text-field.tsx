"use client";

import { GlassInput, type GlassInputProps } from "@zakisheriff/liquid-glass";
import { useCallback } from "react";

/**
 * A glass text field that keeps the keyboard open while a button is pressed.
 *
 * On iPhones, glass buttons vibrate by clicking a hidden switch, which takes the focus from the
 * field. The keyboard then closes and the button moves away before the finger is lifted, so the
 * press is lost.
 */
export function TextField(props: GlassInputProps) {
  const keepKeyboard = useCallback((wrapper: HTMLDivElement) => {
    const onClick = (event: Event) => {
      const isVibration = (event.target as Element).matches("body > label[aria-hidden]");
      if (isVibration && wrapper.contains(document.activeElement)) event.preventDefault();
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);
  return (
    <div ref={keepKeyboard}>
      <GlassInput {...props} />
    </div>
  );
}
