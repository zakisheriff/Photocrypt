"use client";

import { GlassAgentTabBar } from "@zakisheriff/liquid-glass";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
  { href: "/unlock", label: "Unlock Photos and Videos", icon: <UnlockIcon />, activeIcon: <UnlockFilledIcon /> },
  { href: "/how-it-works", label: "How It Works", icon: <HelpIcon />, activeIcon: <HelpFilledIcon /> },
  { href: "/blog", label: "Blog", icon: <BlogIcon />, activeIcon: <BlogFilledIcon /> },
];

/** The bar at the bottom of phones. */
export function TabBar({ onHome }: { onHome: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  // Keeps the pill on the tapped tab until its page is ready.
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

  function open(index: number) {
    setChosen(index);
    if (index) router.push(TABS[index].href);
    else onHome();
  }

  return (
    <>
      <div className={styles.space} />
      {/* Not inside the space above: the lens only pictures what is in a parent on the screen. */}
      <GlassAgentTabBar
        className={styles.bar}
        aria-label="Pages"
        items={TABS}
        activeIndex={chosen ?? current}
        onChange={open}
      />
    </>
  );
}
