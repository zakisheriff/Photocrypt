"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { downloadPhotos } from "@/lib/download";
import { retryPhoto } from "@/lib/store";
import { countFiles, isVideo } from "@/lib/names";
import type { Batch, Photo } from "@/lib/types";
import { AiPrompt } from "./ai-prompt";
import styles from "./batch-view.module.css";
import { DownloadIcon } from "./icons";
import { Logo } from "./logo";
import { PhotoCard } from "./photo-card";

const count = (photos: Photo[]) => countFiles(photos.map(({ type }) => type));
/** What to call them without a number. */
const name = (photos: Photo[]) => count(photos).replace(/^\d+ /, "");

export function BatchView({ batch, sessionId }: { batch: Batch; sessionId: string }) {
  const done = batch.photos.filter((photo) => photo.status === "done");
  const locked = batch.kind === "face" || batch.kind === "photo";
  const failed = batch.photos.filter((photo) => photo.status === "failed");

  return (
    <section className={styles.batch}>
      <p className={styles.sent}>{describe(batch)}</p>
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
              onRetry={() => retryPhoto(sessionId, photo, batch)}
            />
          ))}
        </ul>
        {done.length > 1 && (
          <GlassButton
            variant="filled"
            className={styles.all}
            icon={<DownloadIcon />}
            onClick={() => downloadPhotos(done, batch.kind)}
          >
            Download All
          </GlassButton>
        )}
        {locked && done.some(({ type }) => !isVideo(type)) && <AiPrompt batchId={batch.id} />}
      </div>
    </section>
  );
}

function describe({ kind, photos }: Batch): string {
  if (kind === "face" && !photos.some(({ type }) => isVideo(type))) return `Lock the faces in ${count(photos)}`;
  if (kind === "face" || kind === "photo") return `Lock ${count(photos)}`;
  return `Add noise to ${count(photos)}`;
}

function summarize(photos: Photo[], done: Photo[], failed: Photo[], locked: boolean): string {
  const did = locked ? "locked" : "protected";
  if (done.length + failed.length < photos.length) {
    const progress = photos.find(({ status }) => status === "working")?.progress;
    const what = progress === undefined ? `your ${name(photos)}` : `${Math.round(progress * 100)}%`;
    return `Locking ${what}. Keep this page open.`;
  }
  if (!done.length) {
    return photos.length === 1 ? `This ${name(photos)} isn't ${did} yet.` : `These ${name(photos)} aren't ${did} yet.`;
  }
  if (failed.length) return `${count(done)} ${did}. ${count(failed)} couldn't be ${did}.`;
  return done.length === 1 ? `Your ${name(done)} is ${did}.` : `Your ${count(done)} are ${did}.`;
}
