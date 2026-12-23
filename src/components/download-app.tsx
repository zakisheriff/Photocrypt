"use client";

import { GlassAlert } from "@zakisheriff/liquid-glass";
import { useState } from "react";
import { askToInstall, useInstallWay } from "@/lib/install";
import styles from "./download-app.module.css";
import { ShareIcon } from "./icons";

/** Menus differ between versions, so the steps also say where to look when a button is missing. */
const GUIDES = {
  android: {
    title: "Add to Home Screen",
    steps: [
      <>
        Tap the <b>⋮</b> menu beside the address bar.
      </>,
      <>
        Tap <b>Add to Home Screen</b> or <b>Install App</b>.
      </>,
      <>
        Tap <b>Install</b> or <b>Add</b>.
      </>,
      <>
        Open <b>Photocrypt</b> from your Home Screen.
      </>,
    ],
  },
  iphone: {
    title: "Add to Home Screen",
    steps: [
      <>
        Tap{" "}
        <b>
          <ShareIcon /> Share
        </b>
        . If you don&apos;t see it, open the menu beside the address bar first.
      </>,
      <>
        Tap <b>Add to Home Screen</b>. If you don&apos;t see it, tap <b>View More</b> first.
      </>,
      <>
        Tap <b>Add</b>.
      </>,
      <>
        Open <b>Photocrypt</b> from your Home Screen.
      </>,
    ],
  },
  mac: {
    title: "Add to Dock",
    steps: [
      <>
        Click <b>File</b> in the menu bar at the top of the screen.
      </>,
      <>
        Click <b>Add to Dock</b>.
      </>,
      <>
        Click <b>Add</b>.
      </>,
      <>
        Open <b>Photocrypt</b> from your Dock.
      </>,
    ],
  },
};

/**
 * For Download App buttons. `download` is missing when the app is already installed or this browser
 * can't install it. Browsers that can't be asked get the steps in `alert`.
 */
export function useDownloadApp() {
  const way = useInstallWay();
  const [open, setOpen] = useState(false);
  const guide = way && way !== "prompt" && GUIDES[way];
  return {
    download: way ? () => (way === "prompt" ? askToInstall() : setOpen(true)) : undefined,
    alert: guide && (
      <GlassAlert
        open={open}
        onClose={() => setOpen(false)}
        title={guide.title}
        message={
          <ol className={styles.steps}>
            {guide.steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        }
      />
    ),
  };
}
