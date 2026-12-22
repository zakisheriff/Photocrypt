import { useSyncExternalStore } from "react";
import { forgetFiles, getFile, keepFile } from "./files.ts";
import { createId, sessionTitle } from "./names.ts";
import { protectPhoto } from "./protect-photo.ts";
import { deleteSessions, loadSessions, saveSession } from "./storage.ts";
import { STRENGTHS, type Strength } from "./strength.ts";
import type { Batch, Photo, Session } from "./types.ts";

type State = {
  sessions: Session[];
  activeId: string | null;
  /** The browser refused to save, so history will be lost on closing the page. */
  cannotSave: boolean;
};

const empty: State = { sessions: [], activeId: null, cannotSave: false };
let state = empty;
let loading: Promise<void> | undefined;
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

/** Photos that were still in progress when the page closed can be retried. */
function markInterrupted(session: Session): Session {
  return mapPhotos(session, (photo) =>
    photo.status === "waiting" || photo.status === "working"
      ? { ...photo, status: "failed", problem: "INTERRUPTED" }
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

export function openSession(id: string | null) {
  update({ activeId: id });
}

/** Add photos to the open session, or start a new one, and protect them. */
export function addPhotos(files: File[], strength: Strength) {
  const photos = files.map(
    (file): Photo => ({
      id: createId(),
      name: file.name || "photo",
      type: file.type,
      status: "waiting",
      progress: 0,
    }),
  );
  const batch: Batch = { id: createId(), strength, photos };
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
    save(keepFile(photo.id, "original", files[index]));
    void run(session.id, photo.id, strength);
  });
}

export function retryPhoto(sessionId: string, photoId: string, strength: Strength) {
  updatePhoto(sessionId, photoId, { status: "waiting", progress: 0, problem: undefined });
  void run(sessionId, photoId, strength);
}

async function run(sessionId: string, photoId: string, strength: Strength) {
  try {
    const original = await getFile(photoId, "original").catch(() => undefined);
    if (!original) throw new Error("MISSING");
    const result = await protectPhoto(original, STRENGTHS[strength].limit, (progress) =>
      updatePhoto(sessionId, photoId, { status: "working", progress }),
    );
    if (!hasSession(sessionId)) return;
    await keepFile(photoId, "protected", result.file).catch(() => update({ cannotSave: true }));
    updatePhoto(sessionId, photoId, {
      status: "done",
      progress: 1,
      type: result.file.type,
      width: result.width,
      height: result.height,
    });
  } catch (error) {
    const problem = error instanceof Error ? error.message : "UNKNOWN";
    updatePhoto(sessionId, photoId, { status: "failed", problem });
  }
  const session = state.sessions.find(({ id }) => id === sessionId);
  if (session) save(saveSession(session));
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
