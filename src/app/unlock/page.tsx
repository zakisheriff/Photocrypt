import type { Metadata } from "next";
import { Unlocker } from "@/components/unlocker";

export const metadata: Metadata = {
  title: "Unlock a photo",
  description: "Open a photo locked with Photocrypt using its password. Nothing is uploaded.",
};

export default function UnlockPage() {
  return <Unlocker />;
}
