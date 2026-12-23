import type { Metadata } from "next";

export const SITE = {
  name: "Photocrypt",
  url: "https://photocrypt.theatom.lk",
  title: "Photocrypt: Share Private Photos Anywhere",
  description:
    "Lock a photo or video with a password, share it on Instagram, WhatsApp, Pinterest or anywhere, and only your people can open it. No database, no uploads.",
  source: "https://github.com/zakisheriff/Photocrypt",
};

export const absolute = (path: string) => new URL(path, SITE.url).href;

/** Shorten text to what search results show, without cutting a word. */
export function snippet(text: string, limit = 155): string {
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.—-]+$/, "")}…`;
}

type Page = {
  path: string;
  /** Left out on the home page, which uses the full site title. */
  title?: string;
  description: string;
  article?: { published: string; modified: string };
};

/** Everything search engines and link previews need to know about one page. */
export function pageMetadata({ path, title, description, article }: Page): Metadata {
  const image = {
    url: "/og.png",
    width: 1200,
    height: 630,
    alt: "The Photocrypt logo",
  };
  const shared = { title: title ?? SITE.title, description };
  return {
    title: title ?? { absolute: SITE.title },
    description,
    alternates: { canonical: path },
    openGraph: {
      ...shared,
      url: path,
      siteName: SITE.name,
      locale: "en_US",
      images: [image],
      ...(article
        ? { type: "article", publishedTime: article.published, modifiedTime: article.modified }
        : { type: "website" }),
    },
    twitter: { ...shared, card: "summary_large_image", images: [image] },
  };
}
