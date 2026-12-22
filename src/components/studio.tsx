"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { addPhotos, useStore } from "@/lib/store";
import { DEFAULT_STRENGTH, type Strength } from "@/lib/strength";
import { BatchView } from "./batch-view";
import { Composer } from "./composer";
import { Logo } from "./logo";
import styles from "./studio.module.css";

export function Studio() {
  const { sessions, activeId } = useStore();
  const [files, setFiles] = useState<File[]>([]);
  const [strength, setStrength] = useState<Strength>(DEFAULT_STRENGTH);
  const [dragging, setDragging] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const session = sessions.find(({ id }) => id === activeId);
  const batchCount = session?.batches.length ?? 0;

  const add = (added: File[]) => {
    if (!added.length) return;
    // Some systems leave the type empty for HEIC, so let those through to try.
    const photos = added.filter((file) => file.type.startsWith("image/") || !file.type);
    setSkipped(photos.length < added.length);
    setFiles((current) => [...current, ...photos]);
  };
  const addFromPage = useEffectEvent(add);

  useEffect(() => {
    const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes("Files");
    const onDrag = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setDragging(true);
    };
    const onLeave = (event: DragEvent) => {
      if (!event.relatedTarget) setDragging(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setDragging(false);
      addFromPage([...(event.dataTransfer?.files ?? [])]);
    };
    const onPaste = (event: ClipboardEvent) => addFromPage([...(event.clipboardData?.files ?? [])]);
    addEventListener("dragover", onDrag);
    addEventListener("dragleave", onLeave);
    addEventListener("drop", onDrop);
    addEventListener("paste", onPaste);
    return () => {
      removeEventListener("dragover", onDrag);
      removeEventListener("dragleave", onLeave);
      removeEventListener("drop", onDrop);
      removeEventListener("paste", onPaste);
    };
  }, []);

  useEffect(() => {
    if (batchCount > 1) end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [activeId, batchCount]);

  const composer = (
    <Composer
      files={files}
      strength={strength}
      onAdd={add}
      onRemove={(file) => setFiles((current) => current.filter((other) => other !== file))}
      onStrength={setStrength}
      onSubmit={() => {
        addPhotos(files, strength);
        setFiles([]);
        setSkipped(false);
      }}
    />
  );
  const skippedNotice = skipped && (
    <p className={styles.skipped} role="alert">
      Some files weren&apos;t photos, so they were left out.
    </p>
  );

  return (
    <div className={styles.studio}>
      {session ? (
        <>
          <div className={styles.thread}>
            {session.batches.map((batch) => (
              <BatchView key={batch.id} batch={batch} sessionId={session.id} />
            ))}
            <div ref={end} />
          </div>
          <div className={styles.dock}>
            <div style={{ width: "100%", maxWidth: 740 }}>
              {skippedNotice}
              {composer}
            </div>
          </div>
        </>
      ) : (
        <div className={styles.welcome}>
          <Logo size={88} />
          <h1>Which photos should I protect?</h1>
          {skippedNotice}
          {composer}
          <p className={styles.about}>
            Photocrypt adds hidden noise that misleads Stable Diffusion and similar AI editors. It
            doesn&apos;t stop ChatGPT. Your photos are never uploaded.{" "}
            <Link href="/how-it-works">See how it works</Link>
          </p>
        </div>
      )}
      {dragging && (
        <div className={styles.drop}>
          <Logo size={88} />
          Drop your photos here
        </div>
      )}
    </div>
  );
}
