"use client";

import { GlassAlert, GlassButton } from "@zakisheriff/liquid-glass";
import { useEffect, useState } from "react";
import { passwordOf } from "@/lib/store";
import { unlockPrompt } from "@/lib/unlock-prompt";
import { DownloadIcon } from "./icons";
import styles from "./ai-prompt.module.css";

type Props = { batchId: string; onPdf: () => void };

/** Saves a PDF for ChatGPT or Gemini, and copies a message that lets them unlock it, after a strict warning. */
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
      <div className={styles.buttons}>
        <GlassButton variant="filled" icon={<DownloadIcon />} onClick={onPdf}>
          Download PDF
        </GlassButton>
        <GlassButton onClick={() => setOpen(true)}>
          {result === "copied" ? "Copied" : result === "failed" ? "Couldn't Copy" : "Copy Prompt"}
        </GlassButton>
      </div>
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
            For other photos, open a <b>temporary chat</b>, add <b>the PDF, not the photo</b>, and paste the
            prompt. Photos lose quality there.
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
