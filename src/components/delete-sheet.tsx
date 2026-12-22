"use client";

import { GlassButton, GlassSheet } from "@zakisheriff/liquid-glass";
import type { Session } from "@/lib/types";
import styles from "./delete-sheet.module.css";

type Props = { sessions: Session[]; open: boolean; onClose: () => void; onDelete: () => void };

/** Ask before deleting, because history has no copy anywhere else. */
export function DeleteSheet({ sessions, open, onClose, onDelete }: Props) {
  const title = sessions.length === 1 ? `Delete "${sessions[0].title}"?` : "Delete all history?";
  return (
    <GlassSheet open={open} onClose={onClose} aria-label={title}>
      <div className={styles.content}>
        <h2>{title}</h2>
        <p>The photos are removed from this browser. This can&apos;t be undone.</p>
        <GlassButton variant="filled" destructive size="lg" onClick={onDelete}>
          Delete
        </GlassButton>
        <GlassButton size="lg" onClick={onClose}>
          Keep
        </GlassButton>
      </div>
    </GlassSheet>
  );
}
