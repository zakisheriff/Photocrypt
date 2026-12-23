"use client";

import { GlassButton, GlassCard } from "@zakisheriff/liquid-glass";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { askToInstall, useInstallWay } from "@/lib/install";
import { SITE } from "@/lib/site";
import { openSession, removeSessions, useStore } from "@/lib/store";
import type { Session } from "@/lib/types";
import { DeleteAlert } from "./delete-alert";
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
import { InstallAlert } from "./install-alert";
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
  const installWay = useInstallWay();
  const [installing, setInstalling] = useState(false);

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
        // Pressing any empty part of the narrow menu opens it.
        onClick={(event) => {
          if (!open && !(event.target as Element).closest("a, button")) setOpen(true);
        }}
      >
        <div className={styles.top}>
          <IconButton
            label={open ? "Photocrypt" : "Open menu"}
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
            title="Unlock a Photo"
            onClick={closeOnPhone}
          >
            <UnlockIcon />
            <span>Unlock a Photo</span>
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
          {installWay && (
            <button
              type="button"
              className={styles.item}
              title="Install App"
              onClick={() => (installWay === "prompt" ? askToInstall() : setInstalling(true))}
            >
              <InstallIcon />
              <span>Install App</span>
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
      <InstallAlert way={installWay} open={installing} onClose={() => setInstalling(false)} />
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
