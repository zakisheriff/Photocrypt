export type Post = {
  slug: string;
  title: string;
  date: string;
  /** The day it last changed, or the day it came out. */
  updated: string;
  /** The first paragraph, as plain text. */
  summary: string;
  /** Markdown without the title, which the page shows on its own. */
  body: string;
};

/** Read one blog file: details between `---` lines, then markdown. */
export function parsePost(file: string): Post {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(file);
  if (!match) throw new Error("A blog post is missing its details section");
  const details = new Map(
    match[1].split(/\r?\n/).map((line): [string, string] => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    }),
  );
  const text = (name: string) => {
    const value = details.get(name);
    if (!value) throw new Error(`A blog post is missing its ${name}`);
    return value.startsWith('"') ? (JSON.parse(value) as string) : value;
  };
  const body = match[2].trim().replace(/^# .*\r?\n+/, "");
  return {
    slug: text("slug"),
    title: text("title"),
    date: text("date"),
    updated: details.has("updated") ? text("updated") : text("date"),
    summary: summarize(body),
    body,
  };
}

function summarize(body: string): string {
  const paragraph = body.split(/\r?\n\r?\n/).find((block) => /^[\w*"“[`]/.test(block)) ?? "";
  return paragraph
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
