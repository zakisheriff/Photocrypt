"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useEffect, useRef, useState } from "react";
import { countWrong, forgetWrong, waitFor } from "@/lib/attempts";
import { downloadFiles } from "@/lib/download";
import { explainProblem } from "@/lib/errors";
import { findLocked } from "@/lib/locked-picture";
import { findLockedVideo } from "@/lib/locked-video";
import { countFiles, createId, isVideo } from "@/lib/names";
import { unlockPhotos, type LockedPhoto, type OpenedPhoto } from "@/lib/unlock-photos";
import { BitsWave } from "./bits-wave";
import { DropScreen } from "./drop-screen";
import { EyeButton } from "./eye-button";
import { DownloadIcon, PlusIcon, UnlockIcon } from "./icons";
import { Logo } from "./logo";
import { Preview } from "./preview";
import { TextField } from "./text-field";
import styles from "./unlocker.module.css";

const shortestWait = (photos: LockedPhoto[]) =>
  photos.length ? Math.min(...photos.map(({ photo }) => (photo ? waitFor(photo) : 0))) : 0;
/** "2 photos and videos" as "2 Photos and Videos", for headings. */
const titled = (text: string) => text.replace(/photo|video/g, (word) => word[0].toUpperCase() + word.slice(1));
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const count = (files: { type: string }[]) => countFiles(files.map(({ type }) => type));

export function Unlocker() {
  const picker = useRef<HTMLInputElement>(null);
  const [locked, setLocked] = useState<LockedPhoto[]>([]);
  const [opened, setOpened] = useState<OpenedPhoto[]>([]);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  /** How much of a video has been read, from 0 to 1. */
  const [progress, setProgress] = useState(0);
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
      setProgress(0);
      const search = isVideo(file.type) ? findLockedVideo(file, setProgress) : findLocked(file);
      const found = await search.catch(() => undefined);
      if (found) good.push({ id: createId(), name: file.name, type: file.type, ...found });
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
      setProblem(`These files have nothing locked inside, so they were left out: ${names}`);
    }
  };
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
        `That password doesn't open ${count(result.left)}. Try another password for ${result.left.length === 1 ? "it" : "them"}.`,
      );
    } else if (result.problem) setProblem(explainProblem(result.problem));
  };

  return (
    <div className={styles.page}>
      <DropScreen label="Drop your locked files here" onFiles={choose} />
      {opened.length > 0 ? (
        <ul className={styles.photos}>
          {opened.map((photo) => (
            <Opened key={photo.id} photo={photo} single={opened.length === 1} />
          ))}
        </ul>
      ) : busy || checking ? (
        <div className={styles.reading}>
          <BitsWave />
        </div>
      ) : (
        <Logo size={88} />
      )}
      <h1>
        {opened.length === 0
          ? "Unlock Photos and Videos"
          : opened.length === 1
            ? `${isVideo(opened[0].file.type) ? "Video" : "Photo"} Unlocked`
            : `${titled(count(opened.map(({ file }) => file)))} Unlocked`}
      </h1>
      <input
        ref={picker}
        type="file"
        accept="image/*,video/*"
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
                ? `Download ${isVideo(opened[0].file.type) ? "Video" : "Photo"}`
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
                  {locked.length === 1 ? locked[0].name : `${count(locked)} to unlock`}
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
                  <EyeButton visible={visible} onChange={setVisible} />
                </div>
              </>
            )}
            <div className={styles.actions}>
              <GlassButton
                type="button"
                variant={locked.length ? "clear" : "filled"}
                tint="var(--unlock)"
                icon={checking ? <span className={styles.spinner} /> : <PlusIcon />}
                disabled={busy || checking}
                onClick={() => picker.current?.click()}
              >
                {checking ? `Checking${progress ? ` ${Math.round(progress * 100)}%` : ""}` : locked.length ? "Add More" : "Choose Locked Files"}
              </GlassButton>
              {locked.length > 0 && (
                <GlassButton
                  type="submit"
                  variant="filled"
                  tint="var(--unlock)"
                  className={wait ? styles.waiting : undefined}
                  icon={busy ? <span className={styles.spinner} /> : <UnlockIcon />}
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
          Everything happens in your browser. We have no database, and never get your files or password.
        </p>
      )}
    </div>
  );
}

function Opened({ photo: { file }, single }: { photo: OpenedPhoto; single: boolean }) {
  const [waving, setWaving] = useState(true);
  return (
    <li className={single ? styles.single : undefined}>
      <Preview file={file} alt={file.name} controls />
      {waving && <BitsWave covered finish onEnd={() => setWaving(false)} />}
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
