import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/posts";
import { absolute } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/how-it-works", "/unlock", "/blog"].map((path) => ({ url: absolute(path) }));
  const posts = getPosts().map((post) => ({
    url: absolute(`/blog/${post.slug}`),
    lastModified: post.updated,
  }));
  return [...pages, ...posts];
}
