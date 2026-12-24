import { Unlocker } from "@/components/unlocker";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/unlock",
  title: "Unlock Photos and Videos",
  description:
    "Got a locked photo or video from Instagram, WhatsApp or anywhere else? Open it here with its password. No uploads, no database.",
});

export default function UnlockPage() {
  return <Unlocker />;
}
