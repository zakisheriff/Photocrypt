import type { Metadata } from "next";
import { Unlocker } from "@/components/unlocker";

export const metadata: Metadata = {
  title: "Unlock your photos",
  description: "Open photos locked with Photocrypt using their password. Nothing is uploaded.",
};

export default function UnlockPage() {
  return <Unlocker />;
}
