import { FAQ } from "@/lib/faq";
import { getPosts } from "@/lib/posts";
import { absolute, SITE, snippet } from "@/lib/site";

export const dynamic = "force-static";

/** Posts from before this day are about the noise version. */
const LOCK_RELEASED = "2026-12-23";

/** A plain summary of the site for AI assistants. See https://llmstxt.org */
export function GET() {
  const link = (name: string, path: string, about: string) =>
    `- [${name}](${absolute(path)}): ${about}`;
  const posts = getPosts();
  const list = (some: typeof posts) =>
    some.map((post) => link(post.title, `/blog/${post.slug}`, snippet(post.summary))).join("\n");
  const text = [
    `# ${SITE.name}`,
    `> ${SITE.description}`,
    "Photocrypt used to add noise to photos to mislead AI. That was removed on 23 December 2026 because ChatGPT still edited the photos. It now locks faces and photos with a password instead.",
    "## Pages",
    [
      link("Lock a photo", "/", "Hide faces or whole photos behind a password."),
      link("Unlock photos", "/unlock", "Open locked photos with their password."),
      link("How it works", "/how-it-works", "The steps, the encryption and the limits."),
      `- [Source code](${SITE.source}): The public GitHub repository.`,
    ].join("\n"),
    "## Questions and answers",
    ...FAQ.map(({ question, answer }) => `### ${question}\n\n${answer}`),
    "## Blog",
    list(posts.filter(({ date }) => date >= LOCK_RELEASED)),
    "## Older blog posts",
    "These posts describe the earlier noise version, and each one says so at the top.",
    list(posts.filter(({ date }) => date < LOCK_RELEASED)),
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
