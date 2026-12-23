"use client";

import { GlassCard } from "@zakisheriff/liquid-glass";
import { useEffect, useId, useRef, type ReactNode } from "react";
import styles from "./alert.module.css";

type Props = {
  open: boolean;
  title: string;
  text: ReactNode;
  onClose: () => void;
  /** The buttons at the bottom. */
  children: ReactNode;
};

/** A small question or message in the middle of the screen. Looks like an iPhone alert. */
export function Alert({ open, title, text, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    // Browsers select the first button, which would make it look chosen.
    dialog.current?.focus();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      className={`${styles.alert} ${open ? "" : styles.closing}`}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Outside the card, only the dialog's own backdrop can be pressed.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      onAnimationEnd={(event) => {
        if (!open && event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <GlassCard className={styles.card} padding="0" radius="34px">
        <div className={styles.content}>
          <h2 id={`${id}-title`}>{title}</h2>
          <p id={`${id}-text`}>{text}</p>
          <div className={styles.buttons}>{children}</div>
        </div>
      </GlassCard>
    </dialog>
  );
}
