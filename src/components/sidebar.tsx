"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { openSession, removeSessions, useStore } from "@/lib/store";
import type { Session } from "@/lib/types";
import { DeleteSheet } from "./delete-sheet";
import { IconButton } from "./icon-button";
import {
  BlogIcon,
  HelpIcon,
  HistoryIcon,
  NewIcon,
  SearchIcon,
  SidebarIcon,
  TrashIcon,
} from "./icons";
import { Logo } from "./logo";
import styles from "./sidebar.module.css";

type Props = { open: boolean; setOpen: (open: boolean) => void; onSearch: () => void };

export function Sidebar({ open, setOpen, onSearch }: Props) {
  const { sessions, activeId } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [deleting, setDeleting] = useState<Session[]>([]);
  const [confirming, setConfirming] = useState(false);

  const askToDelete = (chosen: Session[]) => {
    setDeleting(chosen);
    setConfirming(true);
  };

  const closeOnPhone = () => {
    if (matchMedia("(max-width: 700px)").matches) setOpen(false);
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
            onClick={() => (open ? show(null) : setOpen(true))}
          >
            <Logo size={26} />
          </IconButton>
          {open && (
            <IconButton label="Close menu" className={styles.close} onClick={() => setOpen(false)}>
              <SidebarIcon />
            </IconButton>
          )}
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
          {!open && (
            <button
              type="button"
              className={styles.item}
              title="History"
              onClick={() => setOpen(true)}
            >
              <HistoryIcon />
              <span>History</span>
            </button>
          )}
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
        {open && (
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
        )}
        {open && sessions.length > 0 && (
          <button type="button" className={styles.item} onClick={() => askToDelete(sessions)}>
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
