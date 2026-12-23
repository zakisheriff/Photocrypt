import { useState } from "react";
import type { Session } from "@/lib/types";
import { IconButton } from "./icon-button";
import { RenameIcon, TrashIcon } from "./icons";
import styles from "./sidebar.module.css";

type Props = {
  session: Session;
  current: boolean;
  onOpen: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
};

/** Select the old name, so typing replaces it. The menu must not move to show the field. */
function startTyping(input: HTMLInputElement | null) {
  input?.focus({ preventScroll: true });
  input?.select();
}

/** One item in the history, which can be opened, renamed in place, or deleted. */
export function HistoryRow({ session, current, onOpen, onRename, onDelete }: Props) {
  const [renaming, setRenaming] = useState(false);

  if (renaming) {
    return (
      <li className={styles.row}>
        <input
          className={styles.rename}
          defaultValue={session.title}
          aria-label="New name"
          maxLength={80}
          enterKeyHint="done"
          autoComplete="off"
          ref={startTyping}
          // Pressing Return or anywhere else saves, and Escape keeps the old name.
          onBlur={(event) => {
            onRename(event.currentTarget.value);
            setRenaming(false);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape") {
              event.stopPropagation();
              event.currentTarget.value = session.title;
            }
            if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur();
          }}
        />
      </li>
    );
  }

  return (
    <li className={styles.row}>
      <button
        type="button"
        className={`${styles.item} ${current ? styles.current : ""}`}
        onClick={onOpen}
      >
        <span>{session.title}</span>
      </button>
      <div className={styles.actions}>
        <IconButton label={`Rename ${session.title}`} onClick={() => setRenaming(true)}>
          <RenameIcon />
        </IconButton>
        <IconButton label={`Delete ${session.title}`} className={styles.delete} onClick={onDelete}>
          <TrashIcon />
        </IconButton>
      </div>
    </li>
  );
}
