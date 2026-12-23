import Link from "next/link";
import { LockBar } from "@/components/lock-bar";
import { getPosts } from "@/lib/posts";
import { pageMetadata } from "@/lib/site";
import styles from "./page.module.css";

export const metadata = pageMetadata({
  path: "/blog",
  title: "Blog",
  description:
    "How to share private photos on any app, hide faces with a password, and what a locked photo can and cannot do.",
});

export default function BlogPage() {
  return (
    <div className={styles.page}>
      <h1>Blog</h1>
      <ul className={styles.posts}>
        {getPosts().reverse().map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className={styles.post}>
              <h2>{post.title}</h2>
              <p>{post.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
      <LockBar />
    </div>
  );
}
