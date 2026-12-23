"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { explainProblem } from "@/lib/errors";
import { downloadPhotos } from "@/lib/download";
import { usePhotoUrl } from "@/lib/files";
import type { Batch, Photo } from "@/lib/types";
import { CompareIcon, DownloadIcon, RetryIcon } from "./icons";
import styles from "./photo-card.module.css";

type Props = {
  photo: Photo;
  kind: Batch["kind"];
  /** Missing for locked photos, which have nothing to compare. */
  onCompare?: () => void;
  onRetry: () => void;
};

export function PhotoCard({ photo, kind, onCompare, onRetry }: Props) {
  const done = photo.status === "done";
  const original = usePhotoUrl(photo.id, "original");
  const result = usePhotoUrl(photo.id, "protected", done);
  const url = result ?? original;

  return (
    <li className={`${styles.card} ${done ? styles.done : ""}`}>
      <div className={styles.stage}>
        <button
          type="button"
          className={styles.frame}
          style={{ ["--progress" as string]: photo.status === "failed" ? 0 : photo.progress }}
          disabled={!done || !onCompare}
          aria-label={photo.name}
          tabIndex={-1}
          onClick={onCompare}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- local file, nothing to optimize */}
          {url && photo.problem !== "UNREADABLE" && <img src={url} alt="" />}
          <span className={styles.bits} />
        </button>
        {done && (
          <div className={styles.actions}>
            <GlassButton icon={<DownloadIcon />} onClick={() => downloadPhotos([photo], kind)}>
              Download
            </GlassButton>
            {onCompare && (
              <GlassButton
                icon={<CompareIcon />}
                aria-label={`Compare ${photo.name} with the original`}
                title="Compare"
                onClick={onCompare}
              />
            )}
          </div>
        )}
      </div>
      {photo.status === "waiting" && <p className={styles.status}>Waiting its turn</p>}
      {photo.status === "working" && (
        <p className={styles.status}>Protecting, {Math.round(photo.progress * 100)}%</p>
      )}
      {photo.status === "failed" && (
        <>
          <p className={`${styles.status} ${styles.failed}`}>{explainProblem(photo.problem)}</p>
          {photo.problem !== "UNREADABLE" && photo.problem !== "NO_PASSWORD" && (
            <GlassButton size="sm" className={styles.retry} icon={<RetryIcon />} onClick={onRetry}>
              Try again
            </GlassButton>
          )}
        </>
      )}
    </li>
  );
}
