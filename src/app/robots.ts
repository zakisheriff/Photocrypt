import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";

/** Everyone may read the site, including the crawlers of AI assistants. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: absolute("/sitemap.xml") };
}
