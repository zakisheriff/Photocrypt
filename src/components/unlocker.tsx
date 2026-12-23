"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { countWrong, forgetWrong, waitFor } from "@/lib/attempts";
import { downloadFiles } from "@/lib/download";
import { explainProblem } from "@/lib/errors";
import { findLocked } from "@/lib/locked-picture";
import { createId } from "@/lib/names";
import { unlockPhotos, type LockedPhoto, type OpenedPhoto } from "@/lib/unlock-photos";
import { DownloadIcon, PlusIcon, UnlockIcon } from "./icons";
import { Logo } from "./logo";
import { TextField } from "./text-field";
import styles from "./unlocker.module.css";

const shortestWait = (photos: LockedPhoto[]) =>
  photos.length ? Math.min(...photos.map(({ photo }) => (photo ? waitFor(photo) : 0))) : 0;
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const count = (amount: number) => (amount === 1 ? "1 photo" : `${amount} photos`);

export function Unlocker() {
  const picker = useRef<HTMLInputElement>(null);
  const [locked, setLocked] = useState<LockedPhoto[]>([]);
  const [opened, setOpened] = useState<OpenedPhoto[]>([]);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  /** Seconds until another password can be tried. */
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(shortestWait(locked)), 1000);
    return () => clearTimeout(timer);
  }, [wait, locked]);

  const choose = async (files: File[]) => {
    if (!files.length || busy || checking) return;
    setChecking(true);
    setProblem(undefined);
    const good: LockedPhoto[] = [];
    const bad: File[] = [];
    // One at a time, because searching a picture takes a lot of memory.
    for (const file of files) {
      const found = await findLocked(file).catch(() => undefined);
      if (found) good.push({ id: createId(), name: file.name, ...found });
      else bad.push(file);
    }
    setChecking(false);
    // With nothing left to unlock, new photos start a new round.
    if (good.length && !locked.length) setOpened([]);
    setLocked((current) => [...current, ...good]);
    setWait(shortestWait([...locked, ...good]));
    if (!bad.length) setProblem(undefined);
    else if (files.length === 1) setProblem(explainProblem("NOT_LOCKED"));
    else {
      const names = bad.map(({ name }) => name).join(", ");
      setProblem(`These files have no locked photo inside, so they were left out: ${names}`);
    }
  };
  const chooseFromPage = useEffectEvent(choose);

  useEffect(() => {
    const onDrag = (event: DragEvent) => event.preventDefault();
    const onDrop = (event: DragEvent) => {
      event.preventDefault();
      void chooseFromPage([...(event.dataTransfer?.files ?? [])]);
    };
    addEventListener("dragover", onDrag);
    addEventListener("drop", onDrop);
    return () => {
      removeEventListener("dragover", onDrag);
      removeEventListener("drop", onDrop);
    };
  }, []);

  const open = async () => {
    setBusy(true);
    setProblem(undefined);
    const ready = locked.filter(({ photo }) => !photo || !waitFor(photo));
    const result = await unlockPhotos(ready, password, (photo) =>
      setOpened((current) => [...current, photo]),
    );
    const left = locked.filter((photo) => !ready.includes(photo) || result.left.includes(photo));
    // A password that opens some of the photos is no guess, so the others don't count it.
    const isWrong = result.problem === "WRONG_PASSWORD" && result.left.length === ready.length;
    for (const one of ready) {
      if (!one.photo) continue;
      if (!result.left.includes(one)) forgetWrong(one.photo);
      else if (isWrong) countWrong(one.photo);
    }
    setLocked(left);
    setWait(shortestWait(left));
    setPassword("");
    if (!left.length) setVisible(false);
    setBusy(false);
    if (result.problem === "WRONG_PASSWORD" && locked.length > 1) {
      setProblem(
        `That password doesn't open ${count(result.left.length)}. Try another password for ${result.left.length === 1 ? "it" : "them"}.`,
      );
    } else if (result.problem) setProblem(explainProblem(result.problem));
  };

  return (
    <div className={styles.page}>
      {opened.length > 0 ? (
        <ul className={styles.photos}>
          {opened.map((photo) => (
            <Opened key={photo.id} photo={photo} single={opened.length === 1} />
          ))}
        </ul>
      ) : (
        <Logo size={88} />
      )}
      <h1>
        {opened.length === 0
          ? "Unlock your photos"
          : opened.length === 1
            ? "Photo unlocked"
            : `${opened.length} photos unlocked`}
      </h1>
      <input
        ref={picker}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          void choose([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      {opened.length > 0 && (
        <div className={styles.actions}>
          <GlassButton
            variant="filled"
            icon={<DownloadIcon />}
            onClick={() => downloadFiles(opened.map(({ file }) => file))}
          >
            {opened.length > 1
              ? "Download All"
              : opened[0].isCopy
                ? "Download Photo"
                : "Download Original"}
          </GlassButton>
          {locked.length === 0 && (
            <GlassButton onClick={() => picker.current?.click()}>Unlock Another</GlassButton>
          )}
        </div>
      )}
      {(locked.length > 0 || opened.length === 0) && (
        <div className={styles.card}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (locked.length && !busy && !wait) void open();
            }}
          >
            {locked.length > 0 && (
              <>
                <p className={styles.name}>
                  {locked.length === 1 ? locked[0].name : `${count(locked.length)} to unlock`}
                </p>
                <div className={styles.password}>
                  <TextField
                    type={visible ? "text" : "password"}
                    aria-label="Password"
                    placeholder="Enter the password"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    autoFocus
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <GlassButton type="button" variant="clear" onClick={() => setVisible(!visible)}>
                    {visible ? "Hide" : "Show"}
                  </GlassButton>
                </div>
              </>
            )}
            <div className={styles.actions}>
              <GlassButton
                type="button"
                variant={locked.length ? "clear" : "filled"}
                tint="var(--unlock)"
                icon={<PlusIcon />}
                disabled={busy || checking}
                onClick={() => picker.current?.click()}
              >
                {checking ? "Checking" : locked.length ? "Add More" : "Choose Locked Photos"}
              </GlassButton>
              {locked.length > 0 && (
                <GlassButton
                  type="submit"
                  variant="filled"
                  tint="var(--unlock)"
                  icon={<UnlockIcon />}
                  disabled={busy || wait > 0}
                >
                  {busy ? "Unlocking" : locked.length === 1 ? "Unlock" : "Unlock All"}
                </GlassButton>
              )}
            </div>
          </form>
        </div>
      )}
      {problem && (
        <p className={styles.problem} role="alert">
          {problem}
        </p>
      )}
      {wait > 0 && <p className={styles.problem}>Too many wrong tries. Try again in {clock(wait)}.</p>}
      {opened.length === 0 && (
        <p className={styles.about}>
          Unlocking happens in your browser. Your photos and password are never uploaded.
        </p>
      )}
    </div>
  );
}

function Opened({ photo: { file }, single }: { photo: OpenedPhoto; single: boolean }) {
  // Setting the address with the element keeps it valid for as long as it is shown.
  const showPhoto = useCallback(
    (image: HTMLImageElement) => {
      const url = URL.createObjectURL(file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  return (
    <li className={single ? styles.single : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- local file, nothing to optimize */}
      <img ref={showPhoto} alt={file.name} />
      {!single && (
        <GlassButton
          className={styles.download}
          icon={<DownloadIcon />}
          aria-label={`Download ${file.name}`}
          onClick={() => downloadFiles([file])}
        >
          Download
        </GlassButton>
      )}
    </li>
  );
}
