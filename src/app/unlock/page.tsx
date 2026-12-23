import { Unlocker } from "@/components/unlocker";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/unlock",
  title: "Unlock a Photo",
  description:
    "Open photos locked with Photocrypt using their password. It works in your browser, and nothing is uploaded.",
});

export default function UnlockPage() {
  return <Unlocker />;
}
