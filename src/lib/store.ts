import { useSyncExternalStore } from "react";
import { forgetFiles, getFile, keepFile } from "./files.ts";
import { lockPhoto } from "./lock-photo.ts";
import { lockVideo } from "./locked-video.ts";
import { createId, isVideo, sessionTitle } from "./names.ts";
import { deleteSessions, loadSessions, saveSession } from "./storage.ts";
import type { Batch, Photo, Protection, Session, StagedPhoto } from "./types.ts";

type State = {
  sessions: Session[];
  activeId: string | null;
  /** Goes up each time someone starts over, so photos not locked yet are cleared. */
  fresh: number;
  /** The browser refused to save, so history will be lost on closing the page. */
  cannotSave: boolean;
};

const empty: State = { sessions: [], activeId: null, fresh: 0, cannotSave: false };
let state = empty;
let loading: Promise<void> | undefined;
/** Passwords by batch, kept only until the page closes and never saved. */
const passwords = new Map<string, string>();
/** The password for photos locked since the page opened. */
export const passwordOf = (batchId: string) => passwords.get(batchId);
const listeners = new Set<() => void>();

function update(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  loading ??= loadHistory();
  return () => {
    listeners.delete(listener);
  };
}

export function useStore(): State {
  return useSyncExternalStore(subscribe, () => state, () => empty);
}

async function loadHistory() {
  try {
    const saved = (await loadSessions()).map(markInterrupted);
    const known = new Set(state.sessions.map((session) => session.id));
    update({
      sessions: [...state.sessions, ...saved.filter((session) => !known.has(session.id))].sort(
        (a, b) => b.updatedAt - a.updatedAt,
      ),
    });
  } catch {
    update({ cannotSave: true });
  }
}

/** Photos that were still in progress when the page closed have lost their password. */
function markInterrupted(session: Session): Session {
  return mapPhotos(session, (photo) =>
    photo.status === "waiting" || photo.status === "working"
      ? { ...photo, status: "failed", problem: "NO_PASSWORD" }
      : photo,
  );
}

function mapPhotos(session: Session, map: (photo: Photo) => Photo): Session {
  return {
    ...session,
    batches: session.batches.map((batch) => ({ ...batch, photos: batch.photos.map(map) })),
  };
}

function save(work: Promise<void>) {
  work.catch(() => update({ cannotSave: true }));
}

/** Open past photos, or start over with none. */
export function openSession(id: string | null) {
  update({ activeId: id, fresh: id ? state.fresh : state.fresh + 1 });
}

/** Add photos to the open session, or start a new one, and protect them. */
export function addPhotos(staged: StagedPhoto[], protection: Protection) {
  const photos = staged.map(
    ({ file, faces }): Photo => ({
      id: createId(),
      name: file.name || "photo",
      type: file.type,
      status: "waiting",
      faces: protection.kind === "face" ? faces : undefined,
    }),
  );
  const batch: Batch = {
    id: createId(),
    kind: protection.kind,
    photos,
  };
  passwords.set(batch.id, protection.password);
  const existing = state.sessions.find((session) => session.id === state.activeId);
  const session: Session = {
    id: existing?.id ?? createId(),
    title: existing?.title ?? sessionTitle(photos.map((photo) => photo.name)),
    updatedAt: Date.now(),
    batches: [...(existing?.batches ?? []), batch],
  };
  update({
    activeId: session.id,
    sessions: [session, ...state.sessions.filter(({ id }) => id !== session.id)],
  });
  save(saveSession(session));
  // Ask the browser not to clear history when it runs low on space.
  navigator.storage?.persist?.().catch(() => {});

  photos.forEach((photo, index) => {
    save(keepFile(photo.id, "original", staged[index].file));
    void run(session.id, photo, batch);
  });
}

export function retryPhoto(sessionId: string, photo: Photo, batch: Batch) {
  updatePhoto(sessionId, photo.id, { status: "waiting", problem: undefined });
  void run(sessionId, photo, batch);
}

async function run(sessionId: string, photo: Photo, batch: Batch) {
  const photoId = photo.id;
  try {
    const result = await inTurn(() => {
      updatePhoto(sessionId, photoId, { status: "working" });
      return lock(photo, batch, (progress) => updatePhoto(sessionId, photoId, { progress }));
    });
    if (!hasSession(sessionId)) return;
    await keepFile(photoId, "protected", result.file).catch(() => update({ cannotSave: true }));
    updatePhoto(sessionId, photoId, {
      status: "done",
      progress: undefined,
      type: result.file.type,
      width: result.width,
      height: result.height,
    });
  } catch (error) {
    const problem = error instanceof Error ? error.message : "UNKNOWN";
    updatePhoto(sessionId, photoId, { status: "failed", progress: undefined, problem });
  }
  const session = state.sessions.find(({ id }) => id === sessionId);
  if (session) save(saveSession(session));
}

let queue: Promise<unknown> = Promise.resolve();

/** One photo at a time, so many large ones never compete for memory. */
function inTurn<T>(work: () => Promise<T>): Promise<T> {
  const result = queue.then(work);
  queue = result.catch(() => {});
  return result;
}

async function lock(photo: Photo, batch: Batch, onProgress: (share: number) => void) {
  const password = passwords.get(batch.id);
  if (!password) throw new Error("NO_PASSWORD");
  const original = await getFile(photo.id, "original").catch(() => undefined);
  if (!original) throw new Error("MISSING");
  if (isVideo(original.type)) return lockVideo(original, photo.name, password, onProgress);
  // Without a marked face, everything is hidden, so a face can never slip through.
  return lockPhoto(original, photo.name, password, photo.faces ?? []);
}

const hasSession = (id: string) => state.sessions.some((session) => session.id === id);

function updatePhoto(sessionId: string, photoId: string, changes: Partial<Photo>) {
  update({
    sessions: state.sessions.map((session) =>
      session.id === sessionId
        ? mapPhotos(session, (photo) => (photo.id === photoId ? { ...photo, ...changes } : photo))
        : session,
    ),
  });
}

/** Give past photos a new name in the history. An empty name keeps the old one. */
export function renameSession(id: string, name: string) {
  const title = name.trim();
  const session = state.sessions.find((session) => session.id === id);
  if (!session || !title || title === session.title) return;
  const renamed = { ...session, title };
  update({ sessions: state.sessions.map((session) => (session.id === id ? renamed : session)) });
  save(saveSession(renamed));
}

export function removeSessions(sessions: Session[]) {
  const ids = new Set(sessions.map((session) => session.id));
  for (const photo of sessions.flatMap((s) => s.batches.flatMap((batch) => batch.photos))) {
    forgetFiles(photo.id);
  }
  update({
    sessions: state.sessions.filter((session) => !ids.has(session.id)),
    activeId: state.activeId && ids.has(state.activeId) ? null : state.activeId,
  });
  save(deleteSessions(sessions));
}
