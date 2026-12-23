import { GlassButton } from "@zakisheriff/liquid-glass";
import { EyeIcon, EyeOffIcon } from "./icons";

type Props = { visible: boolean; onChange: (visible: boolean) => void };

/** Shows or hides a password. */
export function EyeButton({ visible, onChange }: Props) {
  const label = visible ? "Hide password" : "Show password";
  return (
    <GlassButton
      type="button"
      variant="clear"
      icon={visible ? <EyeOffIcon /> : <EyeIcon />}
      aria-label={label}
      title={label}
      onClick={() => onChange(!visible)}
    />
  );
}
