"use client";

import { GlassButton, GlassCard, GlassInput, GlassSegmented } from "@zakisheriff/liquid-glass";
import { useCallback, useRef, useState } from "react";
import { SHORTEST_PASSWORD, suggestPassword } from "@/lib/password";
import { DEFAULT_STRENGTH, STRENGTH_ORDER, STRENGTHS, type Strength } from "@/lib/strength";
import type { Protection, StagedPhoto } from "@/lib/types";
import styles from "./composer.module.css";
import { FaceDialog } from "./face-dialog";
import { CloseIcon, PlusIcon, UpIcon } from "./icons";

const KINDS: { kind: Protection["kind"]; label: string }[] = [
  { kind: "face", label: "Lock face" },
  { kind: "photo", label: "Lock photo" },
  { kind: "noise", label: "Add noise" },
];

type Props = {
  photos: StagedPhoto[];
  onAdd: (files: File[]) => void;
  onChange: (photos: StagedPhoto[]) => void;
  onSubmit: (protection: Protection) => void;
};

export function Composer({ photos, onAdd, onChange, onSubmit }: Props) {
  const picker = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<Protection["kind"]>("face");
  const [strength, setStrength] = useState<Strength>(DEFAULT_STRENGTH);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [markingId, setMarkingId] = useState<string>();
  const marking = photos.find(({ id }) => id === markingId);

  const submit = () => {
    if (kind === "noise") return onSubmit({ kind, strength });
    const unmarked = photos.find(({ faces }) => !faces.length);
    if (kind === "face" && unmarked) return setMarkingId(unmarked.id);
    onSubmit({ kind, password });
    setPassword("");
  };

  return (
    <div className={styles.composer}>
      <GlassCard padding="10px" radius="32px">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          {photos.length > 0 && (
            <ul className={styles.staged} aria-label="Photos to protect">
              {photos.map((photo) => (
                <Staged
                  key={photo.id}
                  photo={photo}
                  onMark={kind === "face" ? () => setMarkingId(photo.id) : undefined}
                  onRemove={() => onChange(photos.filter(({ id }) => id !== photo.id))}
                />
              ))}
            </ul>
          )}
          {photos.length > 0 && kind !== "noise" && (
            <div className={styles.password}>
              <GlassInput
                type={visible ? "text" : "password"}
                aria-label="Password to unlock the photo"
                placeholder="Choose a password"
                autoComplete="new-password"
                autoCapitalize="none"
                spellCheck={false}
                minLength={SHORTEST_PASSWORD}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <GlassButton
                type="button"
                variant="clear"
                onClick={() => {
                  if (password) return setVisible(!visible);
                  setPassword(suggestPassword());
                  setVisible(true);
                }}
              >
                {password ? (visible ? "Hide" : "Show") : "Suggest one"}
              </GlassButton>
            </div>
          )}
          {photos.length > 0 && kind === "noise" && (
            <GlassSegmented
              className={styles.strength}
              aria-label="Noise strength"
              options={STRENGTH_ORDER.map((option) => STRENGTHS[option].label)}
              value={STRENGTH_ORDER.indexOf(strength)}
              onChange={(index) => setStrength(STRENGTH_ORDER[index])}
            />
          )}
          <div className={styles.row}>
            <GlassButton
              variant="clear"
              icon={<PlusIcon />}
              onClick={() => picker.current?.click()}
              type="button"
            >
              {photos.length ? "Add more" : "Add photos"}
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
              className={styles.kind}
              aria-label="How to protect the photos"
              options={KINDS.map(({ label }) => label)}
              value={KINDS.findIndex((option) => option.kind === kind)}
              onChange={(index) => setKind(KINDS[index].kind)}
            />
            <GlassButton
              type="submit"
              variant="filled"
              icon={<UpIcon />}
              disabled={photos.length === 0}
              aria-label="Protect photos"
              title="Protect photos"
            />
          </div>
        </form>
      </GlassCard>
      <p className={styles.hint}>{explain(kind, strength, photos)}</p>
      {marking && (
        <FaceDialog
          photo={marking}
          onDone={(faces) => {
            onChange(photos.map((photo) => (photo === marking ? { ...photo, faces } : photo)));
            setMarkingId(undefined);
          }}
          onClose={() => setMarkingId(undefined)}
        />
      )}
    </div>
  );
}

function explain(kind: Protection["kind"], strength: Strength, photos: StagedPhoto[]): string {
  if (kind === "noise") {
    return `${STRENGTHS[strength].description}. Only for Stable Diffusion, doesn't stop ChatGPT or Gemini.`;
  }
  if (kind === "photo") return "Hides everything until someone enters the password.";
  return photos.some(({ faces }) => !faces.length)
    ? "Tap each photo to mark the faces to hide."
    : "Hides faces until someone enters the password.";
}

type StagedProps = { photo: StagedPhoto; onMark?: () => void; onRemove: () => void };

function Staged({ photo: { file, faces }, onMark, onRemove }: StagedProps) {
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
      <button
        type="button"
        className={styles.preview}
        disabled={!onMark}
        aria-label={onMark ? `Mark faces in ${file.name}` : file.name}
        onClick={onMark}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- local file, nothing to optimize */}
        <img ref={showPreview} alt="" />
        {onMark && (
          <span>
            {faces.length ? `${faces.length} hidden` : "Mark face"}
          </span>
        )}
      </button>
      <button
        type="button"
        className={styles.remove}
        aria-label={`Remove ${file.name}`}
        onClick={onRemove}
      >
        <CloseIcon />
      </button>
    </li>
  );
}
