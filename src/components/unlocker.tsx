"use client";

import { GlassButton, GlassCard } from "@zakisheriff/liquid-glass";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { saveAs } from "@/lib/download";
import { explainProblem } from "@/lib/errors";
import { isLocked, unlock } from "@/lib/locked-file";
import { DownloadIcon, PlusIcon, UnlockIcon } from "./icons";
import { Logo } from "./logo";
import styles from "./unlocker.module.css";
import { TextField } from "./text-field";

type Opened = { name: string; file: Blob; url: string };

export function Unlocker() {
  const picker = useRef<HTMLInputElement>(null);
  const [locked, setLocked] = useState<{ name: string; bytes: Uint8Array }>();
  const [password, setPassword] = useState("");
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [opened, setOpened] = useState<Opened>();

  useEffect(() => {
    if (opened) return () => URL.revokeObjectURL(opened.url);
  }, [opened]);

  const choose = async (file?: File) => {
    if (!file) return;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const good = isLocked(bytes);
    setOpened(undefined);
    setPassword("");
    setLocked(good ? { name: file.name, bytes } : undefined);
    setProblem(good ? undefined : "NOT_LOCKED");
  };
  const chooseFromPage = useEffectEvent(choose);

  useEffect(() => {
    const onDrag = (event: DragEvent) => event.preventDefault();
    const onDrop = (event: DragEvent) => {
      event.preventDefault();
      void chooseFromPage(event.dataTransfer?.files[0]);
    };
    addEventListener("dragover", onDrag);
    addEventListener("drop", onDrop);
    return () => {
      removeEventListener("dragover", onDrag);
      removeEventListener("drop", onDrop);
    };
  }, []);

  const open = async () => {
    if (!locked || busy) return;
    setBusy(true);
    setProblem(undefined);
    try {
      const { name, type, bytes } = await unlock(locked.bytes, password);
      // Only ever treat the contents as a picture, whatever the file claims to be.
      const file = new Blob([bytes], { type: /^image\/(?!svg)/.test(type) ? type : "" });
      setOpened({ name, file, url: URL.createObjectURL(file) });
      setPassword("");
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "UNKNOWN");
    }
    setBusy(false);
  };

  return (
    <div className={styles.page}>
      {opened ? (
        // eslint-disable-next-line @next/next/no-img-element -- local file, nothing to optimize
        <img className={styles.photo} src={opened.url} alt={opened.name} />
      ) : (
        <Logo size={88} />
      )}
      <h1>{opened ? "Photo unlocked" : "Unlock a photo"}</h1>
      <input
        ref={picker}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          void choose(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {opened && (
        <div className={styles.actions}>
          <GlassButton
            variant="filled"
            icon={<DownloadIcon />}
            onClick={() => saveAs(opened.file, opened.name)}
          >
            Download original
          </GlassButton>
          <GlassButton onClick={() => picker.current?.click()}>Unlock another</GlassButton>
        </div>
      )}
      {!opened && (
        <div className={styles.card}>
          <GlassCard padding="10px" radius="32px">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void open();
              }}
            >
              {locked && (
                <>
                  <p className={styles.name}>{locked.name}</p>
                  <TextField
                    key={locked.name}
                    type="password"
                    aria-label="Password"
                    placeholder="Enter the password"
                    autoComplete="off"
                    autoFocus
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </>
              )}
              <div className={styles.actions}>
                <GlassButton
                  type="button"
                  variant={locked ? "clear" : "filled"}
                  icon={<PlusIcon />}
                  onClick={() => picker.current?.click()}
                >
                  {locked ? "Choose another" : "Choose a locked photo"}
                </GlassButton>
                {locked && (
                  <GlassButton type="submit" variant="filled" icon={<UnlockIcon />} disabled={busy}>
                    {busy ? "Unlocking" : "Unlock"}
                  </GlassButton>
                )}
              </div>
            </form>
          </GlassCard>
        </div>
      )}
      {problem && (
        <p className={styles.problem} role="alert">
          {explainProblem(problem)}
        </p>
      )}
      <p className={styles.about}>
        {opened
          ? "This is the exact original. Anyone who can see it can also screenshot it, so only share the password with people you trust."
          : "Unlocking happens in your browser. The photo and password are never uploaded."}
      </p>
    </div>
  );
}
