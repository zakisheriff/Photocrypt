"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { isLocked } from "@/lib/locked-file";
import { createId } from "@/lib/names";
import { addPhotos, useStore } from "@/lib/store";
import type { StagedPhoto } from "@/lib/types";
import { BatchView } from "./batch-view";
import { Composer } from "./composer";
import { useDownloadApp } from "./download-app";
import { DropScreen } from "./drop-screen";
import { InstallIcon, UnlockIcon } from "./icons";
import { LinkButton } from "./link-button";
import { Logo } from "./logo";
import styles from "./studio.module.css";

export function Studio() {
  const { fresh } = useStore();
  return <Workspace key={fresh} />;
}

function Workspace() {
  const { sessions, activeId } = useStore();
  const [photos, setPhotos] = useState<StagedPhoto[]>([]);
  const [skipped, setSkipped] = useState<"none" | "other" | "locked">("none");
  const app = useDownloadApp();
  const end = useRef<HTMLDivElement>(null);
  const session = sessions.find(({ id }) => id === activeId);
  const batchCount = session?.batches.length ?? 0;

  const add = async (added: File[]) => {
    if (!added.length) return;
    // Some systems leave the type empty for HEIC, so let those through to try.
    const images = added.filter((file) => file.type.startsWith("image/") || !file.type);
    const locked = await Promise.all(
      images.map(async (file) =>
        file.type === "image/png" ? isLocked(new Uint8Array(await file.arrayBuffer())) : false,
      ),
    );
    if (locked.includes(true)) setSkipped("locked");
    else setSkipped(images.length < added.length ? "other" : "none");
    const fresh = images
      .filter((_, index) => !locked[index])
      .map((file) => ({ id: createId(), file, faces: [] }));
    setPhotos((current) => [...current, ...fresh]);
  };
  useEffect(() => {
    if (batchCount > 1) end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [activeId, batchCount]);

  const composer = (
    <Composer
      photos={photos}
      onAdd={add}
      onChange={setPhotos}
      onSubmit={(protection) => {
        addPhotos(photos, protection);
        setPhotos([]);
        setSkipped("none");
      }}
    />
  );
  const skippedNotice = skipped !== "none" && (
    <p className={styles.skipped} role="alert">
      {skipped === "other" ? (
        "Some files weren't photos, so they were left out."
      ) : (
        <>
          That photo is already locked. <Link href="/unlock">Unlock It Here</Link>
        </>
      )}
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
          <h1>Which photos should I lock?</h1>
          {skippedNotice}
          {composer}
          <div className={styles.actions}>
            <LinkButton href="/unlock" variant="filled" tint="var(--unlock)" icon={<UnlockIcon />}>
              Unlock Photo
            </LinkButton>
            {app.download && (
              <GlassButton type="button" icon={<InstallIcon />} onClick={app.download}>
                Download App
              </GlassButton>
            )}
          </div>
          <p className={styles.about}>
            <span>We never store your photos.</span>{" "}
            <Link href="/how-it-works">See How It Works</Link>
          </p>
          {app.alert}
        </div>
      )}
      <DropScreen label="Drop your photos here" onFiles={add} />
    </div>
  );
}
