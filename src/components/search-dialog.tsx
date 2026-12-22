"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { openSession, useStore } from "@/lib/store";
import type { Session } from "@/lib/types";
import { IconButton } from "./icon-button";
import { CloseIcon, SearchIcon } from "./icons";
import styles from "./search-dialog.module.css";

const photosIn = (session: Session) => session.batches.flatMap((batch) => batch.photos);

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const { sessions } = useStore();
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  useEffect(() => dialog.current?.showModal(), []);

  const words = query.trim().toLowerCase();
  const results = sessions.filter((session) =>
    [session.title, ...photosIn(session).map((photo) => photo.name)].some((text) =>
      text.toLowerCase().includes(words),
    ),
  );

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label="Search history"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className={styles.field}>
        <SearchIcon />
        <input
          type="search"
          aria-label="Search by file name"
          placeholder="Search by file name"
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <IconButton label="Close search" onClick={() => dialog.current?.close()}>
          <CloseIcon />
        </IconButton>
      </div>
      {results.length ? (
        <ul className={styles.results}>
          {results.map((session) => (
            <li key={session.id}>
              <button
                type="button"
                onClick={() => {
                  openSession(session.id);
                  router.push("/");
                  dialog.current?.close();
                }}
              >
                {session.title}
                <small>
                  {photosIn(session).length === 1 ? "1 photo" : `${photosIn(session).length} photos`},{" "}
                  {new Date(session.updatedAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
                </small>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.none}>
          {sessions.length ? "No photos match that name." : "Protect a photo first, then find it here."}
        </p>
      )}
    </dialog>
  );
}
