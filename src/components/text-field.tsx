"use client";

import { GlassInput, type GlassInputProps } from "@zakisheriff/liquid-glass";
import { useCallback } from "react";

/**
 * A glass text field that stays still. The glass normally moves with a finger and
 * blocks selecting text, which also blocks holding the field to paste on phones.
 */
export function TextField(props: GlassInputProps) {
  const keepStill = useCallback((wrapper: HTMLDivElement) => {
    const onPress = (event: Event) => {
      // The clear button inside the field still needs its press.
      if (!(event.target as Element).closest("button")) event.stopPropagation();
    };
    wrapper.addEventListener("pointerdown", onPress, true);
    return () => wrapper.removeEventListener("pointerdown", onPress, true);
  }, []);
  return (
    <div ref={keepStill}>
      <GlassInput {...props} />
    </div>
  );
}
