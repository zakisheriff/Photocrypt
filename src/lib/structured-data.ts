import { FAQ } from "./faq.ts";
import type { Post } from "./post.ts";
import { absolute, SITE, snippet } from "./site.ts";

const ORGANIZATION = absolute("/#organization");
const WEBSITE = absolute("/#website");

const graph = (...items: object[]) => ({ "@context": "https://schema.org", "@graph": items });

const breadcrumbs = (...trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: absolute(path),
  })),
});

export const homeData = () =>
  graph(
    {
      "@type": "Organization",
      "@id": ORGANIZATION,
      name: SITE.name,
      url: absolute("/"),
      logo: absolute("/icons/icon-512.png"),
      founder: { "@type": "Person", name: "Zaki Sheriff", url: "https://github.com/zakisheriff" },
      sameAs: [SITE.source],
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE,
      name: SITE.name,
      url: absolute("/"),
      description: SITE.description,
      inLanguage: "en",
      publisher: { "@id": ORGANIZATION },
    },
    {
      "@type": "WebApplication",
      name: SITE.name,
      url: absolute("/"),
      description: SITE.description,
      image: absolute("/og.png"),
      applicationCategory: "SecurityApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "Share private photos on any app or social network",
        "Lock a whole photo with a password",
        "Lock only the faces in a photo",
        "Lock videos up to 1 minute long",
        "Unlock compressed copies and screenshots",
        "Unlock many photos at once",
        "AES-256 encryption in the browser",
        "No database, no uploads and no account",
      ],
      publisher: { "@id": ORGANIZATION },
    },
  );

export const howItWorksData = () =>
  graph(
    {
      "@type": "FAQPage",
      "@id": absolute("/how-it-works#questions"),
      url: absolute("/how-it-works"),
      isPartOf: { "@id": WEBSITE },
      mainEntity: FAQ.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
    breadcrumbs([SITE.name, "/"], ["How It Works", "/how-it-works"]),
  );

export const postData = (post: Post) =>
  graph(
    {
      "@type": "BlogPosting",
      headline: post.title,
      description: snippet(post.summary),
      url: absolute(`/blog/${post.slug}`),
      mainEntityOfPage: absolute(`/blog/${post.slug}`),
      image: absolute("/og.png"),
      datePublished: post.date,
      dateModified: post.updated,
      inLanguage: "en",
      author: { "@type": "Organization", name: SITE.name, url: absolute("/") },
      publisher: {
        "@type": "Organization",
        "@id": ORGANIZATION,
        name: SITE.name,
        logo: { "@type": "ImageObject", url: absolute("/icons/icon-512.png") },
      },
    },
    breadcrumbs([SITE.name, "/"], ["Blog", "/blog"], [post.title, `/blog/${post.slug}`]),
  );
