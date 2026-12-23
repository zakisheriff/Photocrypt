"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { openSession, removeSessions, useStore } from "@/lib/store";
import type { Session } from "@/lib/types";
import { DeleteSheet } from "./delete-sheet";
import { IconButton } from "./icon-button";
import {
  BlogIcon,
  CloseIcon,
  HelpIcon,
  HistoryIcon,
  NewIcon,
  SearchIcon,
  SidebarIcon,
  TrashIcon,
  UnlockIcon,
} from "./icons";
import { Logo } from "./logo";
import styles from "./sidebar.module.css";

const isPhone = () => matchMedia("(max-width: 700px)").matches;

type Props = { open: boolean; setOpen: (open: boolean) => void; onSearch: () => void };

export function Sidebar({ open, setOpen, onSearch }: Props) {
  const { sessions, activeId } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [deleting, setDeleting] = useState<Session[]>([]);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isPhone()) setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const askToDelete = (chosen: Session[]) => {
    setDeleting(chosen);
    setConfirming(true);
  };

  const closeOnPhone = () => {
    if (isPhone()) setOpen(false);
  };
  const show = (id: string | null) => {
    openSession(id);
    if (pathname !== "/") router.push("/");
    closeOnPhone();
  };
  return (
    <>
      <aside className={`${styles.sidebar} ${open ? styles.open : ""}`} aria-label="Menu">
        <div className={styles.top}>
          <IconButton
            label={open ? "Photocrypt" : "Open menu"}
            className={styles.logo}
            onClick={() => (open ? show(null) : setOpen(true))}
          >
            <Logo size={26} />
          </IconButton>
          <IconButton label="Close menu" className={styles.close} onClick={() => setOpen(false)}>
            <span className={styles.onDesktop}>
              <SidebarIcon />
            </span>
            <span className={styles.onPhone}>
              <CloseIcon />
            </span>
          </IconButton>
        </div>
        <nav>
          <button
            type="button"
            className={styles.item}
            title="New photos"
            onClick={() => show(null)}
          >
            <NewIcon />
            <span>New photos</span>
          </button>
          <button
            type="button"
            className={styles.item}
            title="Search history"
            onClick={() => {
              closeOnPhone();
              onSearch();
            }}
          >
            <SearchIcon />
            <span>Search history</span>
          </button>
          <button
            type="button"
            className={`${styles.item} ${styles.openHistory}`}
            title="History"
            onClick={() => setOpen(true)}
          >
            <HistoryIcon />
            <span>History</span>
          </button>
          <Link
            href="/unlock"
            className={`${styles.item} ${pathname === "/unlock" ? styles.current : ""}`}
            title="Unlock a photo"
            onClick={closeOnPhone}
          >
            <UnlockIcon />
            <span>Unlock a photo</span>
          </Link>
          <Link
            href="/how-it-works"
            className={`${styles.item} ${pathname === "/how-it-works" ? styles.current : ""}`}
            title="How it works"
            onClick={closeOnPhone}
          >
            <HelpIcon />
            <span>How it works</span>
          </Link>
          <Link
            href="/blog"
            className={`${styles.item} ${pathname.startsWith("/blog") ? styles.current : ""}`}
            title="Blog"
            onClick={closeOnPhone}
          >
            <BlogIcon />
            <span>Blog</span>
          </Link>
        </nav>
        <section className={styles.history}>
          <h2>History</h2>
          {sessions.length === 0 && (
            <p className={styles.empty}>
              Photos you protect are listed here, saved only in this browser.
            </p>
          )}
          <ul>
            {sessions.map((session) => (
              <li key={session.id} className={styles.row}>
                <button
                  type="button"
                  className={`${styles.item} ${pathname === "/" && session.id === activeId ? styles.current : ""}`}
                  onClick={() => show(session.id)}
                >
                  <span>{session.title}</span>
                </button>
                <IconButton
                  label={`Delete ${session.title}`}
                  className={styles.delete}
                  onClick={() => askToDelete([session])}
                >
                  <TrashIcon />
                </IconButton>
              </li>
            ))}
          </ul>
        </section>
        {sessions.length > 0 && (
          <button
            type="button"
            className={`${styles.item} ${styles.clear}`}
            onClick={() => askToDelete(sessions)}
          >
            <TrashIcon />
            <span>Clear history</span>
          </button>
        )}
      </aside>
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Close menu"
        onClick={() => setOpen(false)}
      />
      <DeleteSheet
        sessions={deleting}
        open={confirming}
        onClose={() => setConfirming(false)}
        onDelete={() => {
          removeSessions(deleting);
          setConfirming(false);
        }}
      />
    </>
  );
}
