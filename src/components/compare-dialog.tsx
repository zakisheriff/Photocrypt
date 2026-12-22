"use client";

import { GlassButton, GlassSegmented } from "@zakisheriff/liquid-glass";
import { useEffect, useRef, useState } from "react";
import { downloadPhotos } from "@/lib/download";
import { getFile, usePhotoUrl } from "@/lib/files";
import { drawNoise, NOISE_BOOST } from "@/lib/noise-picture";
import type { Photo } from "@/lib/types";
import styles from "./compare-dialog.module.css";
import { CloseIcon, DownloadIcon } from "./icons";

export function CompareDialog({ photo, onClose }: { photo: Photo; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"compare" | "noise">("compare");

  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog
      ref={dialog}
      data-theme="dark"
      className={styles.dialog}
      aria-label={`Compare ${photo.name}`}
      onClose={onClose}
    >
      <div className={styles.bar}>
        <h2>{photo.name}</h2>
        <GlassButton
          icon={<CloseIcon />}
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        />
      </div>
      {mode === "compare" ? <Slider photo={photo} /> : <Noise photo={photo} />}
      <div className={styles.bottom}>
        <p className={styles.explain}>
          {mode === "compare"
            ? "Drag across the photo to compare."
            : `The noise added to the middle of your photo, made ${NOISE_BOOST} times stronger so you can see it.`}
        </p>
        <GlassSegmented
          className={styles.modes}
          aria-label="View"
          options={["Compare", "Show noise"]}
          value={mode === "compare" ? 0 : 1}
          onChange={(index) => setMode(index === 0 ? "compare" : "noise")}
        />
        <GlassButton icon={<DownloadIcon />} onClick={() => downloadPhotos([photo])}>
          Download
        </GlassButton>
      </div>
    </dialog>
  );
}

function Slider({ photo }: { photo: Photo }) {
  const [split, setSplit] = useState(50);
  const original = usePhotoUrl(photo.id, "original");
  const result = usePhotoUrl(photo.id, "protected");
  return (
    <div className={styles.stage} style={{ ["--split" as string]: `${split}%` }}>
      {/* eslint-disable @next/next/no-img-element -- local files, nothing to optimize */}
      {original && <img src={original} alt="Original" />}
      {result && <img className={styles.protected} src={result} alt="Protected" />}
      {/* eslint-enable @next/next/no-img-element */}
      <input
        type="range"
        min={0}
        max={100}
        step={0.1}
        value={split}
        aria-label="Show more of the original or protected photo"
        onChange={(event) => setSplit(Number(event.target.value))}
      />
      <div className={styles.line} />
      <span className={styles.side}>Original</span>
      <span className={`${styles.side} ${styles.right}`}>Protected</span>
    </div>
  );
}

function Noise({ photo }: { photo: Photo }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    void (async () => {
      const [original, result] = await Promise.all([
        getFile(photo.id, "original"),
        getFile(photo.id, "protected"),
      ]);
      if (original && result && canvas.current) await drawNoise(canvas.current, original, result);
    })();
  }, [photo.id]);
  return (
    <div className={styles.stage}>
      <canvas ref={canvas} role="img" aria-label="Noise added to the photo" />
    </div>
  );
}
