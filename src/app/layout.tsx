import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { SITE } from "@/lib/site";
import "@zakisheriff/liquid-glass/styles.css";
import "./globals.css";

/** Runs before the page's own code, because the browser can offer installing very early. Used in lib/install.ts. */
const CATCH_INSTALL_EVENT =
  'addEventListener("beforeinstallprompt",function(e){window.installEvent=e;dispatchEvent(new Event("installchange"))})';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: "%s | Photocrypt" },
  description: SITE.description,
  applicationName: "Photocrypt",
  appleWebApp: { capable: true, title: "Photocrypt" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script dangerouslySetInnerHTML={{ __html: CATCH_INSTALL_EVENT }} />
        <AppShell>{children}</AppShell>
        <Analytics />
      </body>
    </html>
  );
}
