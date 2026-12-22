"use client";

import { GlassButton, GlassCard, GlassSegmented } from "@zakisheriff/liquid-glass";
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
    <div className={styles.composer}>
      <GlassCard padding="10px" radius="32px">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          {files.length > 0 && (
            <ul className={styles.staged} aria-label="Photos to protect">
              {files.map((file, index) => (
                <StagedPhoto
                  key={`${file.name}-${file.lastModified}-${index}`}
                  file={file}
                  onRemove={onRemove}
                />
              ))}
            </ul>
          )}
          <div className={styles.row}>
            <GlassButton
              variant="clear"
              icon={<PlusIcon />}
              onClick={() => picker.current?.click()}
              type="button"
            >
              {files.length ? "Add more" : "Add photos"}
            </GlassButton>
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
            <GlassSegmented
              className={styles.strength}
              aria-label="Protection strength"
              options={STRENGTH_ORDER.map((option) => STRENGTHS[option].label)}
              value={STRENGTH_ORDER.indexOf(strength)}
              onChange={(index) => onStrength(STRENGTH_ORDER[index])}
            />
            <GlassButton
              type="submit"
              variant="filled"
              className={styles.send}
              icon={<UpIcon />}
              disabled={files.length === 0}
              aria-label="Protect photos"
              title="Protect photos"
            />
          </div>
        </form>
      </GlassCard>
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
      <button
        type="button"
        className={styles.remove}
        aria-label={`Remove ${file.name}`}
        onClick={() => onRemove(file)}
      >
        <CloseIcon />
      </button>
    </li>
  );
}
