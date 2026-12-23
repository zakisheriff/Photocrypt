import { useSyncExternalStore } from "react";
import { startWaves } from "./bits-wave.ts";

/** Chrome, Edge and Android browsers send this when the site can be installed. */
type InstallEvent = Event & { prompt: () => Promise<unknown> };

declare global {
  interface Window {
    installEvent?: InstallEvent | null;
  }
}

/** "prompt" can ask right away. The others add the app from the browser's own menu. */
export type InstallWay = "prompt" | "android" | "iphone" | "mac" | null;

const isInstalled = () =>
  matchMedia("(display-mode: standalone)").matches ||
  (navigator as { standalone?: boolean }).standalone === true;

function installWay(): InstallWay {
  if (isInstalled()) return null;
  if (window.installEvent) return "prompt";
  const agent = navigator.userAgent;
  if (agent.includes("Android")) return "android";
  const isMac = agent.includes("Macintosh");
  // iPads say they are Macs, but only iPads have a touch screen.
  if (/iPhone|iPad/.test(agent) || (isMac && navigator.maxTouchPoints > 1)) return "iphone";
  if (isMac && agent.includes("Safari/") && !/Chrom|Edg|Firefox/.test(agent)) return "mac";
  return null;
}

function watch(onChange: () => void) {
  const onInstalled = () => {
    window.installEvent = null;
    onChange();
  };
  addEventListener("installchange", onChange);
  addEventListener("appinstalled", onInstalled);
  return () => {
    removeEventListener("installchange", onChange);
    removeEventListener("appinstalled", onInstalled);
  };
}

export const useInstallWay = () => useSyncExternalStore(watch, installWay, () => null);

export async function askToInstall() {
  const event = window.installEvent;
  // Each event can only ask once. The browser sends a new one if the person says no.
  window.installEvent = null;
  dispatchEvent(new Event("installchange"));
  await event?.prompt();
}

/** Save the website on the device, so it opens and works without internet. */
export async function workOffline() {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_RELEASE}`);
    if (!isInstalled()) return;
    await navigator.serviceWorker.ready;
    // Locking loads these parts the first time they are used, so the app uses them once while online.
    startWaves();
    await import("mediabunny");
    const { default: encode } = await import("@jsquash/webp/encode");
    await encode(new ImageData(1, 1));
  } catch {
    // The website still works without it.
  }
}
