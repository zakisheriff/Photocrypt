"use client";

import { GlassAlert, GlassButton } from "@zakisheriff/liquid-glass";
import { useEffect, useState } from "react";
import { passwordOf } from "@/lib/store";
import { unlockPrompt } from "@/lib/unlock-prompt";
import styles from "./ai-prompt.module.css";

type Props = { batchId: string; onPdf: () => void };

/** Copies a message that lets ChatGPT or Gemini unlock a photo, after a strict warning. */
export function AiPrompt({ batchId, onPdf }: Props) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<"copied" | "failed">();

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(undefined), 2500);
    return () => clearTimeout(timer);
  }, [result]);

  const copy = () => {
    navigator.clipboard.writeText(unlockPrompt(passwordOf(batchId))).then(
      () => setResult("copied"),
      () => setResult("failed"),
    );
  };

  return (
    <>
      <GlassButton className={styles.button} onClick={() => setOpen(true)}>
        {result === "copied" ? "Prompt Copied" : result === "failed" ? "Couldn't Copy" : "Copy Prompt"}
      </GlassButton>
      <GlassAlert
        open={open}
        onClose={() => setOpen(false)}
        title="Never Use This for Sensitive Photos"
        message={
          <>
            ChatGPT or Gemini gets the photo <b>and its password</b>. Even a temporary chat can be kept for
            up to 30 days.
            <br />
            <br />
            For other photos, open a <b>temporary chat</b>, add the locked photo, and paste the prompt. For
            full quality, add{" "}
            <button type="button" className={styles.link} onClick={onPdf}>
              this PDF
            </button>{" "}
            instead.
          </>
        }
        actions={[
          { label: "Cancel", role: "cancel" },
          { label: "Copy Prompt", onSelect: copy },
        ]}
      />
    </>
  );
}
