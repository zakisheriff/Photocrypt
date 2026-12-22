"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { openSession, useStore } from "@/lib/store";
import styles from "./app-shell.module.css";
import { IconButton } from "./icon-button";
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
          <IconButton label="Open menu" onClick={() => setMenuOpen(true)}>
            <MenuIcon />
          </IconButton>
          <span className={styles.name}>
            <Logo size={24} />
            Photocrypt
          </span>
          <IconButton
            label="New photos"
            onClick={() => {
              openSession(null);
              router.push("/");
            }}
          >
            <NewIcon />
          </IconButton>
        </header>
        {cannotSave && (
          <p className={styles.notice} role="status">
            This browser can&apos;t save history right now. Download your photos before closing the page.
          </p>
        )}
        {children}
      </main>
      {searching && <SearchDialog onClose={() => setSearching(false)} />}
    </>
  );
}
