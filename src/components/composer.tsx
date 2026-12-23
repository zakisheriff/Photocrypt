"use client";

import { GlassButton, GlassSegmented } from "@zakisheriff/liquid-glass";
import { useRef, useState } from "react";
import { isVideo } from "@/lib/names";
import { suggestPassword } from "@/lib/password";
import type { Protection, StagedPhoto } from "@/lib/types";
import styles from "./composer.module.css";
import { EyeButton } from "./eye-button";
import { FaceDialog } from "./face-dialog";
import { CloseIcon, DiceIcon, PlusIcon, UpIcon } from "./icons";
import { Preview } from "./preview";
import { TextField } from "./text-field";

const KINDS: { kind: Protection["kind"]; label: string }[] = [
  { kind: "face", label: "Lock Face" },
  { kind: "photo", label: "Lock Photo" },
];

type Props = {
  photos: StagedPhoto[];
  onAdd: (files: File[]) => void;
  onChange: (photos: StagedPhoto[]) => void;
  onSubmit: (protection: Protection) => void;
};

export function Composer({ photos, onAdd, onChange, onSubmit }: Props) {
  const picker = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<Protection["kind"]>("photo");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [markingId, setMarkingId] = useState<string>();
  // Faces move in a video, so all of it is locked.
  const unmarked = photos.find(({ file, faces }) => !faces.length && !isVideo(file.type));
  const marking = photos.find(({ id }) => id === markingId);

  const submit = () => {
    if (kind === "face" && unmarked) return setMarkingId(unmarked.id);
    onSubmit({ kind, password });
    setPassword("");
  };

  return (
    <div className={styles.composer}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        {photos.length > 0 && (
          <ul className={styles.staged} aria-label="Photos and videos to lock">
            {photos.map((photo) => (
              <Staged
                key={photo.id}
                photo={photo}
                onMark={kind === "face" && !isVideo(photo.file.type) ? () => setMarkingId(photo.id) : undefined}
                onRemove={() => onChange(photos.filter(({ id }) => id !== photo.id))}
              />
            ))}
          </ul>
        )}
        {photos.length > 0 && (
          <div className={styles.password}>
            <TextField
              type={visible ? "text" : "password"}
              aria-label="Password to unlock them"
              placeholder="Choose a password"
              autoComplete="new-password"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {password && <EyeButton visible={visible} onChange={setVisible} />}
            <GlassButton
              type="button"
              variant="clear"
              icon={<DiceIcon />}
              aria-label="Make a 4-digit password"
              title="Make a 4-digit password"
              onClick={() => {
                setPassword(suggestPassword());
                setVisible(true);
              }}
            />
          </div>
        )}
        <div className={styles.row}>
          <GlassButton
            variant={photos.length ? "clear" : "filled"}
            className={styles.add}
            icon={<PlusIcon />}
            onClick={() => picker.current?.click()}
            type="button"
          >
            {photos.length ? "Add More" : "Lock Photos and Videos"}
          </GlassButton>
          <input
            ref={picker}
            type="file"
            accept="image/*,video/*"
            multiple
            hidden
            onChange={(event) => {
              onAdd([...(event.target.files ?? [])]);
              event.target.value = "";
            }}
          />
          <GlassSegmented
            className={styles.kind}
            aria-label="What to lock"
            options={KINDS.map(({ label }) => label)}
            value={KINDS.findIndex((option) => option.kind === kind)}
            onChange={(index) => setKind(KINDS[index].kind)}
          />
          {photos.length > 0 && (
            <GlassButton
              type="submit"
              variant="filled"
              icon={<UpIcon />}
              aria-label="Lock Photos and Videos"
              title="Lock Photos and Videos"
            />
          )}
        </div>
      </form>
      {kind === "face" && unmarked && (
        <p className={styles.hint}>Tap each photo to mark the faces to hide.</p>
      )}
      {kind === "face" && photos.some(({ file }) => isVideo(file.type)) && (
        <p className={styles.hint}>Videos are locked whole, because faces move.</p>
      )}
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

type StagedProps = { photo: StagedPhoto; onMark?: () => void; onRemove: () => void };

function Staged({ photo: { file, faces }, onMark, onRemove }: StagedProps) {
  return (
    <li>
      <button
        type="button"
        className={styles.preview}
        disabled={!onMark}
        aria-label={onMark ? `Mark faces in ${file.name}` : file.name}
        onClick={onMark}
      >
        <Preview file={file} alt="" />
        {onMark && <span>{faces.length ? `${faces.length} hidden` : "Mark Face"}</span>}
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
