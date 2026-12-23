"use client";

import { GlassCard } from "@zakisheriff/liquid-glass";
import { useEffect, useRef } from "react";
import type { Session } from "@/lib/types";
import styles from "./delete-alert.module.css";

type Props = { sessions: Session[]; open: boolean; onClose: () => void; onDelete: () => void };

/** Long names are cut so the title fits on one line. */
const short = (name: string) => (name.length > 18 ? `${name.slice(0, 16)}…` : name);

/** Ask before deleting, because history has no copy anywhere else. Looks like an iPhone alert. */
export function DeleteAlert({ sessions, open, onClose, onDelete }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const one = sessions.length === 1;

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    // Browsers select the first button, which would make Cancel look chosen.
    dialog.current?.focus();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      className={`${styles.alert} ${open ? "" : styles.closing}`}
      aria-labelledby="delete-title"
      aria-describedby="delete-text"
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
          <h2 id="delete-title">{one ? `Delete “${short(sessions[0].title)}”?` : "Delete All History?"}</h2>
          <p id="delete-text">
            {one ? "It will be" : "Your photos will be"} removed from this browser. This can&apos;t be
            undone.
          </p>
          <div className={styles.buttons}>
            <button type="button" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className={styles.delete} onClick={onDelete}>
              {one ? "Delete" : "Delete All"}
            </button>
          </div>
        </div>
      </GlassCard>
    </dialog>
  );
}
