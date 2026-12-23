"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useState } from "react";
import { downloadPhotos } from "@/lib/download";
import { retryPhoto } from "@/lib/store";
import { STRENGTHS } from "@/lib/strength";
import type { Batch, Photo } from "@/lib/types";
import styles from "./batch-view.module.css";
import { CompareDialog } from "./compare-dialog";
import { DownloadIcon } from "./icons";
import { Logo } from "./logo";
import { PhotoCard } from "./photo-card";

const count = (photos: Photo[]) => (photos.length === 1 ? "1 photo" : `${photos.length} photos`);

export function BatchView({ batch, sessionId }: { batch: Batch; sessionId: string }) {
  const [comparing, setComparing] = useState<Photo>();
  const done = batch.photos.filter((photo) => photo.status === "done");
  const locked = batch.kind === "face" || batch.kind === "photo";
  const failed = batch.photos.filter((photo) => photo.status === "failed");

  return (
    <section className={styles.batch}>
      <p className={styles.sent}>
        {describe(batch)}
      </p>
      <div className={styles.reply}>
        <p className={styles.message} role="status">
          <Logo size={28} />
          {summarize(batch.photos, done, failed, locked)}
        </p>
        <ul className={styles.photos}>
          {batch.photos.map((photo) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              kind={batch.kind}
              onCompare={locked ? undefined : () => setComparing(photo)}
              onRetry={() => retryPhoto(sessionId, photo, batch)}
            />
          ))}
        </ul>
        {locked && done.length > 0 && (
          <p className={styles.note}>
            You can post this anywhere, and the hidden part stays hidden. To let someone unlock it,
            send them this file as a document, because social apps usually remove the locked
            original. Share the password separately, and keep it safe. Nobody can recover it.
          </p>
        )}
        {done.length > 1 && (
          <GlassButton
            variant="filled"
            className={styles.all}
            icon={<DownloadIcon />}
            onClick={() => downloadPhotos(done, batch.kind)}
          >
            Download all
          </GlassButton>
        )}
      </div>
      {comparing && <CompareDialog photo={comparing} onClose={() => setComparing(undefined)} />}
    </section>
  );
}

function describe({ kind, strength, photos }: Batch): string {
  if (kind === "face") return `Lock the faces in ${count(photos)}`;
  if (kind === "photo") return `Lock ${count(photos)}`;
  return `Add noise to ${count(photos)}, ${STRENGTHS[strength ?? "balanced"].label.toLowerCase()} strength`;
}

function summarize(photos: Photo[], done: Photo[], failed: Photo[], locked: boolean): string {
  const did = locked ? "locked" : "protected";
  if (done.length + failed.length < photos.length) {
    return `${locked ? "Locking" : "Protecting"} your photos. Keep this page open.`;
  }
  if (!done.length) {
    return photos.length === 1 ? `This photo isn't ${did} yet.` : `These photos aren't ${did} yet.`;
  }
  if (failed.length) return `${count(done)} ${did}. ${count(failed)} couldn't be ${did}.`;
  return done.length === 1 ? `Your photo is ${did}.` : `Your ${count(done)} are ${did}.`;
}
