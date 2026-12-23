"use client";

import { GlassInput, type GlassInputProps } from "@zakisheriff/liquid-glass";
import { useCallback } from "react";

/**
 * A glass text field that stays still. The glass normally moves with a finger and
 * blocks selecting text, which also blocks holding the field to paste on phones.
 *
 * It also keeps the keyboard open while a button is pressed. On iPhones, glass buttons vibrate by
 * clicking a hidden switch, which takes the focus from the field. The keyboard then closes and the
 * button moves away before the finger is lifted, so the press is lost.
 */
export function TextField(props: GlassInputProps) {
  const keepStill = useCallback((wrapper: HTMLDivElement) => {
    const onPress = (event: Event) => {
      // The clear button inside the field still needs its press.
      if (!(event.target as Element).closest("button")) event.stopPropagation();
    };
    const onClick = (event: Event) => {
      const isVibration = (event.target as Element).matches("body > label[aria-hidden]");
      if (isVibration && wrapper.contains(document.activeElement)) event.preventDefault();
    };
    wrapper.addEventListener("pointerdown", onPress, true);
    window.addEventListener("click", onClick, true);
    return () => {
      wrapper.removeEventListener("pointerdown", onPress, true);
      window.removeEventListener("click", onClick, true);
    };
  }, []);
  return (
    <div ref={keepStill}>
      <GlassInput {...props} />
    </div>
  );
}
