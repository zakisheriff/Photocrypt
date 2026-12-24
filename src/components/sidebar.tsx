"use client";

import { GlassButton, GlassCard } from "@zakisheriff/liquid-glass";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { openSession, removeSessions, renameSession, useStore } from "@/lib/store";
import { watchSwipes } from "@/lib/swipe";
import type { Session } from "@/lib/types";
import { DeleteAlert } from "./delete-alert";
import { useDownloadApp } from "./download-app";
import { HistoryRow } from "./history-row";
import { IconButton } from "./icon-button";
import {
  BlogIcon,
  GitHubIcon,
  HelpIcon,
  HomeIcon,
  InstallIcon,
  NewIcon,
  SidebarIcon,
  TrashIcon,
  UnlockIcon,
} from "./icons";
import { Logo } from "./logo";
import styles from "./sidebar.module.css";

const isPhone = () => matchMedia("(max-width: 700px)").matches;

type Props = { open: boolean; setOpen: (open: boolean) => void };

export function Sidebar({ open, setOpen }: Props) {
  const { sessions, activeId } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [deleting, setDeleting] = useState<Session[]>([]);
  const [confirming, setConfirming] = useState(false);
  const app = useDownloadApp();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isPhone()) setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  // On phones, swiping right opens the menu and swiping left closes it.
  useEffect(
    () =>
      watchSwipes((to) => {
        if (isPhone()) setOpen(to === "right");
      }),
    [setOpen],
  );

  const askToDelete = (chosen: Session[]) => {
    setDeleting(chosen);
    setConfirming(true);
  };

  const close = () => setOpen(false);
  const closeOnPhone = () => {
    if (isPhone()) close();
  };
  const show = (id: string | null) => {
    openSession(id);
    if (pathname !== "/") router.push("/");
    closeOnPhone();
  };
  return (
    <>
      <button
        type="button"
        className={`${styles.veil} ${open ? styles.shown : ""}`}
        aria-label="Close menu"
        onClick={close}
      />
      <aside
        className={`${styles.sidebar} ${open ? styles.open : ""}`}
        aria-label="Menu"
        // Pressing any empty part opens the narrow menu, and closes the open one on phones.
        onClick={(event) => {
          if ((event.target as Element).closest("a, button, input")) return;
          if (!open) setOpen(true);
          else closeOnPhone();
        }}
      >
        <div className={styles.top}>
          <IconButton
            label={open ? "Photocrypt" : "Open menu"}
            title={open ? undefined : "Open menu"}
            className={styles.logo}
            onClick={() => (open ? show(null) : setOpen(true))}
          >
            <Logo size={26} />
            <span className={styles.reveal}>
              <SidebarIcon />
            </span>
          </IconButton>
          <button type="button" className={styles.name} onClick={() => show(null)}>
            Photocrypt
          </button>
          <IconButton label="Close menu" className={styles.close} onClick={close}>
            <SidebarIcon />
          </IconButton>
        </div>
        <nav>
          <button
            type="button"
            className={`${styles.item} ${pathname === "/" && !activeId ? styles.current : ""}`}
            title="Home"
            onClick={() => show(null)}
          >
            <HomeIcon />
            <span>Home</span>
          </button>
          <Link
            href="/unlock"
            className={`${styles.item} ${pathname === "/unlock" ? styles.current : ""}`}
            title="Unlock Photos and Videos"
            onClick={closeOnPhone}
          >
            <UnlockIcon />
            <span>Unlock Photos and Videos</span>
          </Link>
          <Link
            href="/how-it-works"
            className={`${styles.item} ${pathname === "/how-it-works" ? styles.current : ""}`}
            title="How It Works"
            onClick={closeOnPhone}
          >
            <HelpIcon />
            <span>How It Works</span>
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
          {app.download && (
            <button
              type="button"
              className={styles.item}
              title="Download App"
              onClick={app.download}
            >
              <InstallIcon />
              <span>Download App</span>
            </button>
          )}
        </nav>
        <section className={styles.history}>
          <h2>History</h2>
          {sessions.length === 0 && (
            <p className={styles.empty}>
              Photos you lock are listed here, saved only in this browser.
            </p>
          )}
          <ul>
            {sessions.map((session) => (
              <HistoryRow
                key={session.id}
                session={session}
                current={pathname === "/" && session.id === activeId}
                onOpen={() => show(session.id)}
                onRename={(title) => renameSession(session.id, title)}
                onDelete={() => askToDelete([session])}
              />
            ))}
          </ul>
        </section>
        <div className={styles.bottom}>
          <GlassButton variant="filled" icon={<NewIcon />} onClick={() => show(null)}>
            New Photos
          </GlassButton>
          <GlassCard className={styles.tools} padding="0" radius="22px">
            {sessions.length > 0 && (
              <IconButton label="Clear History" onClick={() => askToDelete(sessions)}>
                <TrashIcon />
              </IconButton>
            )}
            <a href={SITE.source} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
              <GitHubIcon />
            </a>
          </GlassCard>
        </div>
      </aside>
      {/* Outside the menu, which would cut off New Photos when it is dragged. */}
      <div className={styles.shortcuts}>
        <a
          href={SITE.source}
          target="_blank"
          rel="noreferrer"
          className={styles.item}
          aria-label="GitHub"
          title="GitHub"
        >
          <GitHubIcon />
        </a>
        <GlassButton
          variant="filled"
          icon={<NewIcon />}
          aria-label="New Photos"
          title="New Photos"
          onClick={() => show(null)}
        />
      </div>
      {app.alert}
      <DeleteAlert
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
