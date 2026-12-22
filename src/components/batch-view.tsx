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
  const failed = batch.photos.filter((photo) => photo.status === "failed");

  return (
    <section className={styles.batch}>
      <p className={styles.sent}>
        Protect {count(batch.photos)}, {STRENGTHS[batch.strength].label.toLowerCase()} strength
      </p>
      <div className={styles.reply}>
        <p className={styles.message} role="status">
          <Logo size={28} />
          {summarize(batch.photos, done, failed)}
        </p>
        <ul className={styles.photos}>
          {batch.photos.map((photo) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              onCompare={() => setComparing(photo)}
              onRetry={() => retryPhoto(sessionId, photo.id, batch.strength)}
            />
          ))}
        </ul>
        {done.length > 1 && (
          <GlassButton
            variant="filled"
            className={styles.all}
            icon={<DownloadIcon />}
            onClick={() => downloadPhotos(done)}
          >
            Download all
          </GlassButton>
        )}
      </div>
      {comparing && <CompareDialog photo={comparing} onClose={() => setComparing(undefined)} />}
    </section>
  );
}

function summarize(photos: Photo[], done: Photo[], failed: Photo[]): string {
  if (done.length + failed.length < photos.length) {
    return "Protecting your photos. Keep this page open.";
  }
  if (!done.length) return photos.length === 1 ? "This photo isn't protected yet." : "These photos aren't protected yet.";
  if (failed.length) return `${count(done)} protected. ${count(failed)} still need another try.`;
  return done.length === 1 ? "Your photo is protected." : `Your ${count(done)} are protected.`;
}
