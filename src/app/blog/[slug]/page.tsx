import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { LockBar } from "@/components/lock-bar";
import { StructuredData } from "@/components/structured-data";
import { getPosts } from "@/lib/posts";
import { pageMetadata, snippet } from "@/lib/site";
import { postData } from "@/lib/structured-data";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

/** Posts are built ahead of time, so any other address is a missing page. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPosts().find((candidate) => candidate.slug === slug);
  if (!post) return {};
  return pageMetadata({
    path: `/blog/${post.slug}`,
    title: post.title,
    description: snippet(post.summary),
    article: { published: post.date, modified: post.updated },
  });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const posts = getPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) notFound();
  const post = posts[index];
  const next = posts[index + 1];

  /** Files link to each other by name, so turn those into page addresses. */
  const toPage = (href = "") => {
    const linked = posts.find(({ file }) => href === `./${file}`);
    return linked ? `/blog/${linked.slug}` : href;
  };

  return (
    <article className={styles.post}>
      <StructuredData data={postData(post)} />
      <Link href="/blog" className={styles.back}>
        All posts
      </Link>
      <h1>{post.title}</h1>
      <time className={styles.date} dateTime={post.date}>
        {new Date(post.date).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" })}
      </time>
      <div className={styles.body}>
        <Markdown
          remarkPlugins={[remarkGfm]}
          components={{
            a: ({ href, children }) => <Link href={toPage(href)}>{children}</Link>,
            table: ({ children }) => (
              <div className={styles.table} tabIndex={0} role="group" aria-label="Table">
                <table>{children}</table>
              </div>
            ),
          }}
        >
          {post.body}
        </Markdown>
      </div>
      {next && (
        <Link href={`/blog/${next.slug}`} className={styles.next}>
          <span>Next post</span>
          {next.title}
        </Link>
      )}
      <LockBar />
    </article>
  );
}
