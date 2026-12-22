import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import "@zakisheriff/liquid-glass/styles.css";
import "./globals.css";

const description =
  "Add noise that is hard to notice but misleads Stable Diffusion and similar AI editors. Free, and your photos never leave your device.";

export const metadata: Metadata = {
  title: { default: "Photocrypt", template: "%s | Photocrypt" },
  description,
  applicationName: "Photocrypt",
  appleWebApp: { capable: true, title: "Photocrypt" },
  openGraph: { title: "Photocrypt", description, type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#212121" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
