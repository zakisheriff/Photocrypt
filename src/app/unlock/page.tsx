import { Unlocker } from "@/components/unlocker";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/unlock",
  title: "Unlock a Photo",
  description:
    "Got a locked photo on Instagram, WhatsApp or anywhere else? Open it here with its password. Nothing is uploaded.",
});

export default function UnlockPage() {
  return <Unlocker />;
}
