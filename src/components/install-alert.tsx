import type { InstallWay } from "@/lib/install";
import { Alert } from "./alert";

const STEPS = {
  iphone: "Open your browser's menu and tap Share. Then tap View More and Add to Home Screen.",
  mac: "In the menu bar, choose File, then Add to Dock.",
};

type Props = { way: InstallWay; open: boolean; onClose: () => void };

/** Safari can't install an app from a button, so this says where to find it. */
export function InstallAlert({ way, open, onClose }: Props) {
  return (
    <Alert
      open={open}
      onClose={onClose}
      title="Install Photocrypt"
      text={way === "mac" ? STEPS.mac : STEPS.iphone}
    >
      <button type="button" onClick={onClose}>
        OK
      </button>
    </Alert>
  );
}
