import { GlassAlert } from "@zakisheriff/liquid-glass";
import type { Session } from "@/lib/types";

type Props = { sessions: Session[]; open: boolean; onClose: () => void; onDelete: () => void };

/** Long names are cut so the title fits on one line. */
const short = (name: string) => (name.length > 18 ? `${name.slice(0, 16)}…` : name);

/** Ask before deleting, because history has no copy anywhere else. */
export function DeleteAlert({ sessions, open, onClose, onDelete }: Props) {
  const one = sessions.length === 1;
  return (
    <GlassAlert
      open={open}
      onClose={onClose}
      title={one ? `Delete “${short(sessions[0].title)}”?` : "Delete All History?"}
      message={`${one ? "It will be" : "Your photos will be"} removed from this browser. This can't be undone.`}
      actions={[
        { label: "Cancel", role: "cancel" },
        { label: one ? "Delete" : "Delete All", role: "destructive", onSelect: onDelete },
      ]}
    />
  );
}
