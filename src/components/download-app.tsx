"use client";

import { useState } from "react";
import { askToInstall, useInstallWay } from "@/lib/install";
import { Alert } from "./alert";

const STEPS = {
  android: "Open your browser's menu, then tap Install App or Add to Home Screen.",
  iphone: "Open your browser's menu and tap Share. Then tap View More and Add to Home Screen.",
  mac: "In the menu bar, choose File, then Add to Dock.",
};

/**
 * For Download App buttons. `download` is missing when the app is already installed or this browser
 * can't install it. Browsers that can't be asked get the steps in `alert`.
 */
export function useDownloadApp() {
  const way = useInstallWay();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return {
    download: way ? () => (way === "prompt" ? askToInstall() : setOpen(true)) : undefined,
    alert: way && way !== "prompt" && (
      <Alert open={open} onClose={close} title="Download Photocrypt" text={STEPS[way]}>
        <button type="button" onClick={close}>
          OK
        </button>
      </Alert>
    ),
  };
}
