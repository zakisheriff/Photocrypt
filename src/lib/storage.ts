import type { Session, Version } from "./types.ts";

/**
 * History lives in this browser's own storage (IndexedDB), never on a server.
 * Sessions and photo files are kept apart so progress updates stay quick.
 */
const NAME = "photocrypt";
const SESSIONS = "sessions";
const FILES = "files";

let database: Promise<IDBDatabase> | undefined;

function open(): Promise<IDBDatabase> {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(SESSIONS, { keyPath: "id" });
      request.result.createObjectStore(FILES);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}

async function change(action: (transaction: IDBTransaction) => void): Promise<void> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([SESSIONS, FILES], "readwrite");
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
    action(transaction);
  });
}

async function read<T>(store: string, find: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const request = find(db.transaction(store).objectStore(store));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

const fileKey = (photoId: string, version: Version) => `${photoId}/${version}`;

export function loadSessions(): Promise<Session[]> {
  return read<Session[]>(SESSIONS, (store) => store.getAll());
}

export function saveSession(session: Session): Promise<void> {
  return change((transaction) => transaction.objectStore(SESSIONS).put(session));
}

export function saveFile(photoId: string, version: Version, file: Blob): Promise<void> {
  return change((transaction) =>
    transaction.objectStore(FILES).put(file, fileKey(photoId, version)),
  );
}

export function loadFile(photoId: string, version: Version): Promise<Blob | undefined> {
  return read<Blob | undefined>(FILES, (store) => store.get(fileKey(photoId, version)));
}

export function deleteSessions(sessions: Session[]): Promise<void> {
  return change((transaction) => {
    for (const session of sessions) {
      transaction.objectStore(SESSIONS).delete(session.id);
      for (const photo of session.batches.flatMap((batch) => batch.photos)) {
        transaction.objectStore(FILES).delete(fileKey(photo.id, "original"));
        transaction.objectStore(FILES).delete(fileKey(photo.id, "protected"));
      }
    }
  });
}
