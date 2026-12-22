"use client";

import { explainProblem } from "@/lib/errors";
import { downloadPhotos } from "@/lib/download";
import { usePhotoUrl } from "@/lib/files";
import type { Photo } from "@/lib/types";
import { CompareIcon, DownloadIcon, RetryIcon } from "./icons";
import styles from "./photo-card.module.css";

type Props = { photo: Photo; onCompare: () => void; onRetry: () => void };

export function PhotoCard({ photo, onCompare, onRetry }: Props) {
  const done = photo.status === "done";
  const original = usePhotoUrl(photo.id, "original");
  const result = usePhotoUrl(photo.id, "protected", done);
  const url = result ?? original;

  return (
    <li className={`${styles.card} ${done ? styles.done : ""}`}>
      <button
        type="button"
        className={styles.frame}
        style={{ ["--progress" as string]: photo.status === "failed" ? 0 : photo.progress }}
        disabled={!done}
        aria-label={done ? `Compare ${photo.name} with the original` : photo.name}
        onClick={onCompare}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- local file, nothing to optimize */}
        {url && photo.problem !== "UNREADABLE" && <img src={url} alt="" />}
        <span className={styles.bits} />
      </button>
      {photo.status === "waiting" && <p className={styles.status}>Waiting its turn</p>}
      {photo.status === "working" && (
        <p className={styles.status}>Protecting, {Math.round(photo.progress * 100)}%</p>
      )}
      {photo.status === "failed" && (
        <>
          <p className={`${styles.status} ${styles.failed}`}>{explainProblem(photo.problem)}</p>
          <div className={styles.actions}>
            <button type="button" className={styles.action} onClick={onRetry}>
              <RetryIcon />
              Try again
            </button>
          </div>
        </>
      )}
      {done && (
        <div className={styles.actions}>
          <button type="button" className={styles.action} onClick={() => downloadPhotos([photo])}>
            <DownloadIcon />
            Download
          </button>
          <button type="button" className={styles.action} onClick={onCompare}>
            <CompareIcon />
            Compare
          </button>
        </div>
      )}
    </li>
  );
}
