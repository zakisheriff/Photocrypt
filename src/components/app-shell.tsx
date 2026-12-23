"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { workOffline } from "@/lib/install";
import { openSession, useStore } from "@/lib/store";
import styles from "./app-shell.module.css";
import { MenuIcon, NewIcon } from "./icons";
import { Logo } from "./logo";
import { Sidebar } from "./sidebar";
import { TabBar } from "./tab-bar";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cannotSave } = useStore();
  const router = useRouter();
  useEffect(() => {
    workOffline();
  }, []);
  const startOver = () => {
    openSession(null);
    router.push("/");
    setMenuOpen(false);
  };

  return (
    <>
      <Sidebar open={menuOpen} setOpen={setMenuOpen} />
      <main className={`${styles.main} ${menuOpen ? styles.beside : ""}`}>
        <header className={styles.bar}>
          <GlassButton
            icon={<MenuIcon />}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          />
          <button type="button" className={styles.name} aria-label="Photocrypt home" onClick={startOver}>
            <Logo size={24} />
            Photocrypt
          </button>
          <GlassButton
            icon={<NewIcon />}
            aria-label="New Photos"
            onClick={startOver}
          />
        </header>
        {cannotSave && (
          <p className={styles.notice} role="status">
            This browser can&apos;t save history right now. Download your photos before closing the page.
          </p>
        )}
        {children}
        <TabBar onHome={startOver} />
      </main>
    </>
  );
}
