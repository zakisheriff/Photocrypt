import { StructuredData } from "@/components/structured-data";
import { Studio } from "@/components/studio";
import { pageMetadata, SITE } from "@/lib/site";
import { homeData } from "@/lib/structured-data";

export const metadata = pageMetadata({ path: "/", description: SITE.description });

export default function HomePage() {
  return (
    <>
      <StructuredData data={homeData()} />
      <Studio />
    </>
  );
}
