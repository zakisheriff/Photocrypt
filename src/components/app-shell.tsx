"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { openSession, useStore } from "@/lib/store";
import styles from "./app-shell.module.css";
import { MenuIcon, NewIcon } from "./icons";
import { Logo } from "./logo";
import { SearchDialog } from "./search-dialog";
import { Sidebar } from "./sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const { cannotSave } = useStore();
  const router = useRouter();

  return (
    <>
      <Sidebar open={menuOpen} setOpen={setMenuOpen} onSearch={() => setSearching(true)} />
      <main className={`${styles.main} ${menuOpen ? styles.shifted : ""}`}>
        <header className={styles.bar}>
          <GlassButton
            className={styles.menu}
            icon={<MenuIcon />}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          />
          <span className={styles.name}>
            <Logo size={24} />
            Photocrypt
          </span>
          <GlassButton
            icon={<NewIcon />}
            aria-label="New Photos"
            onClick={() => {
              openSession(null);
              router.push("/");
            }}
          />
        </header>
        {cannotSave && (
          <p className={styles.notice} role="status">
            This browser can&apos;t save history right now. Download your photos before closing the page.
          </p>
        )}
        {children}
        {menuOpen && (
          <button
            type="button"
            className={styles.backdrop}
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setMenuOpen(false)}
          />
        )}
      </main>
      {searching && <SearchDialog onClose={() => setSearching(false)} />}
    </>
  );
}
