"use client";

import { useCallback, useRef } from "react";
import { STRENGTH_ORDER, STRENGTHS, type Strength } from "@/lib/strength";
import styles from "./composer.module.css";
import { CloseIcon, PlusIcon, UpIcon } from "./icons";

type Props = {
  files: File[];
  strength: Strength;
  onAdd: (files: File[]) => void;
  onRemove: (file: File) => void;
  onStrength: (strength: Strength) => void;
  onSubmit: () => void;
};

export function Composer({ files, strength, onAdd, onRemove, onStrength, onSubmit }: Props) {
  const picker = useRef<HTMLInputElement>(null);

  return (
    <div style={{ width: "100%", maxWidth: 740 }}>
      <form
        className={styles.composer}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        {files.length > 0 && (
          <ul className={styles.staged} aria-label="Photos to protect">
            {files.map((file, index) => (
              <StagedPhoto key={`${file.name}-${file.lastModified}-${index}`} file={file} onRemove={onRemove} />
            ))}
          </ul>
        )}
        <div className={styles.row}>
          <button type="button" className={styles.add} onClick={() => picker.current?.click()}>
            <PlusIcon />
            {files.length ? "Add more" : "Add photos"}
          </button>
          <input
            ref={picker}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(event) => {
              onAdd([...(event.target.files ?? [])]);
              event.target.value = "";
            }}
          />
          <select
            className={styles.strength}
            aria-label="Protection strength"
            value={strength}
            onChange={(event) => onStrength(event.target.value as Strength)}
          >
            {STRENGTH_ORDER.map((option) => (
              <option key={option} value={option}>
                {STRENGTHS[option].label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className={styles.send}
            disabled={files.length === 0}
            aria-label="Protect photos"
            title="Protect photos"
          >
            <UpIcon />
          </button>
        </div>
      </form>
      <p className={styles.hint}>
        {STRENGTHS[strength].label}: {STRENGTHS[strength].description.toLowerCase()}.
      </p>
    </div>
  );
}

function StagedPhoto({ file, onRemove }: { file: File; onRemove: (file: File) => void }) {
  // Setting the address with the element keeps it valid for as long as it is shown.
  const showPreview = useCallback(
    (image: HTMLImageElement) => {
      const url = URL.createObjectURL(file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  return (
    <li>
      {/* eslint-disable-next-line @next/next/no-img-element -- local file, nothing to optimize */}
      <img ref={showPreview} alt={file.name} />
      <button type="button" className={styles.remove} aria-label={`Remove ${file.name}`} onClick={() => onRemove(file)}>
        <CloseIcon />
      </button>
    </li>
  );
}
