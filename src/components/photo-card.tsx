"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { explainProblem } from "@/lib/errors";
import { downloadPhotos } from "@/lib/download";
import { usePhotoUrl } from "@/lib/files";
import { isVideo } from "@/lib/names";
import type { Batch, Photo } from "@/lib/types";
import { DownloadIcon, RetryIcon } from "./icons";
import styles from "./photo-card.module.css";

type Props = {
  photo: Photo;
  kind: Batch["kind"];
  onRetry: () => void;
};

export function PhotoCard({ photo, kind, onRetry }: Props) {
  const done = photo.status === "done";
  const original = usePhotoUrl(photo.id, "original");
  const result = usePhotoUrl(photo.id, "protected", done);
  const url = result ?? original;

  return (
    <li className={styles.card}>
      <div className={styles.stage}>
        <div className={`${styles.frame} ${done || photo.status === "failed" ? "" : styles.busy}`}>
          {url && photo.problem !== "UNREADABLE" && isVideo(photo.type) && (
            <video src={`${url}#t=0.1`} aria-label={photo.name} muted playsInline preload="metadata" />
          )}
          {url && photo.problem !== "UNREADABLE" && !isVideo(photo.type) && (
            // eslint-disable-next-line @next/next/no-img-element -- local file, nothing to optimize
            <img src={url} alt={photo.name} />
          )}
          <span className={styles.bits} />
        </div>
        {done && (
          <div className={styles.actions}>
            <GlassButton icon={<DownloadIcon />} onClick={() => downloadPhotos([photo], kind)}>
              Download
            </GlassButton>
          </div>
        )}
      </div>
      {photo.status === "waiting" && <p className={styles.status}>Waiting its turn</p>}
      {photo.status === "working" && <p className={styles.status}>Locking</p>}
      {photo.status === "failed" && (
        <>
          <p className={`${styles.status} ${styles.failed}`}>{explainProblem(photo.problem)}</p>
          {!["UNREADABLE", "TOO_LONG", "NO_VIDEO", "NO_PASSWORD", "MISSING"].includes(photo.problem ?? "") && (
            <GlassButton size="sm" className={styles.retry} icon={<RetryIcon />} onClick={onRetry}>
              Try Again
            </GlassButton>
          )}
        </>
      )}
    </li>
  );
}
