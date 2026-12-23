import type { Session } from "@/lib/types";
import { Alert } from "./alert";
import styles from "./alert.module.css";

type Props = { sessions: Session[]; open: boolean; onClose: () => void; onDelete: () => void };

/** Long names are cut so the title fits on one line. */
const short = (name: string) => (name.length > 18 ? `${name.slice(0, 16)}…` : name);

/** Ask before deleting, because history has no copy anywhere else. */
export function DeleteAlert({ sessions, open, onClose, onDelete }: Props) {
  const one = sessions.length === 1;
  return (
    <Alert
      open={open}
      onClose={onClose}
      title={one ? `Delete “${short(sessions[0].title)}”?` : "Delete All History?"}
      text={`${one ? "It will be" : "Your photos will be"} removed from this browser. This can't be undone.`}
    >
      <button type="button" onClick={onClose}>
        Cancel
      </button>
      <button type="button" className={styles.delete} onClick={onDelete}>
        {one ? "Delete" : "Delete All"}
      </button>
    </Alert>
  );
}
