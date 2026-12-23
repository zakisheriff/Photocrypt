"use client";

import { GlassNav } from "@zakisheriff/liquid-glass";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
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

/** The bar at the bottom of phones. */
export function TabBar({ onHome }: { onHome: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const active = TABS.findIndex(({ href }) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href),
  );

  useEffect(() => {
    for (const { href } of TABS) router.prefetch(href);
  }, [router]);

  return (
    <div className={styles.tabs}>
      <GlassNav
        className={styles.bar}
        aria-label="Pages"
        showLabels={false}
        items={TABS}
        activeIndex={active}
        onChange={(index) => (index ? router.push(TABS[index].href) : onHome())}
      />
    </div>
  );
}
