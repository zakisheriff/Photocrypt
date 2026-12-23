"use client";

import { GlassNav } from "@zakisheriff/liquid-glass";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BlogFilledIcon,
  BlogIcon,
  HelpFilledIcon,
  HelpIcon,
  HomeFilledIcon,
  HomeIcon,
  UnlockFilledIcon,
  UnlockIcon,
} from "./icons";
import styles from "./tab-bar.module.css";

const TABS = [
  { href: "/", label: "Home", icon: <HomeIcon />, activeIcon: <HomeFilledIcon /> },
  { href: "/unlock", label: "Unlock a Photo", icon: <UnlockIcon />, activeIcon: <UnlockFilledIcon /> },
  { href: "/how-it-works", label: "How It Works", icon: <HelpIcon />, activeIcon: <HelpFilledIcon /> },
  { href: "/blog", label: "Blog", icon: <BlogIcon />, activeIcon: <BlogFilledIcon /> },
];

/** How long the pill slides before the next page starts loading, in ms. */
const SLIDE = 220;

/** The bar at the bottom of phones. */
export function TabBar({ onHome }: { onHome: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const opening = useRef(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setChosen(null);
  }
  const current = TABS.findIndex(({ href }) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href),
  );

  useEffect(() => {
    for (const { href } of TABS) router.prefetch(href);
  }, [router]);

  useEffect(() => () => clearTimeout(opening.current), []);

  // Loading a page takes up the browser, so the pill moves first.
  function open(index: number) {
    setChosen(index);
    clearTimeout(opening.current);
    opening.current = window.setTimeout(() => {
      if (index) router.push(TABS[index].href);
      else onHome();
    }, SLIDE);
  }

  return (
    <div className={styles.tabs}>
      <GlassNav
        className={styles.bar}
        aria-label="Pages"
        showLabels={false}
        items={TABS}
        activeIndex={chosen ?? current}
        onChange={open}
      />
    </div>
  );
}
