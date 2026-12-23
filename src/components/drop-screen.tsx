"use client";

import { useEffect, useEffectEvent, useState } from "react";
import styles from "./drop-screen.module.css";
import { Logo } from "./logo";

type Props = { label: string; onFiles: (files: File[]) => void };

/** Takes photos dropped or pasted anywhere on the page, and shows when they can be dropped. */
export function DropScreen({ label, onFiles }: Props) {
  const [dragging, setDragging] = useState(false);
  const take = useEffectEvent(onFiles);

  useEffect(() => {
    const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes("Files");
    const onDrag = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setDragging(true);
    };
    const onLeave = (event: DragEvent) => {
      if (!event.relatedTarget) setDragging(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setDragging(false);
      take([...(event.dataTransfer?.files ?? [])]);
    };
    const onPaste = (event: ClipboardEvent) => take([...(event.clipboardData?.files ?? [])]);
    addEventListener("dragover", onDrag);
    addEventListener("dragleave", onLeave);
    addEventListener("drop", onDrop);
    addEventListener("paste", onPaste);
    return () => {
      removeEventListener("dragover", onDrag);
      removeEventListener("dragleave", onLeave);
      removeEventListener("drop", onDrop);
      removeEventListener("paste", onPaste);
    };
  }, []);

  if (!dragging) return null;
  return (
    <div className={styles.drop}>
      <Logo size={88} />
      {label}
    </div>
  );
}
