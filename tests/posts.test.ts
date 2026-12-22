import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { parsePost } from "../src/lib/post.ts";
import { getPosts } from "../src/lib/posts.ts";

test("reads details, summary and body", () => {
  const post = parsePost(
    '---\ntitle: "How AI \\"sees\\": part 1"\nslug: "how"\ndate: "2026-12-22"\n---\n\n# Title\n\n> Quote\n\nA **bold** [link](https://a.b).\n\n## Next\n',
  );
  assert.equal(post.title, 'How AI "sees": part 1');
  assert.equal(post.summary, "A bold link.");
  assert.ok(post.body.startsWith("> Quote"));
});

test("rejects a post without details", () => {
  assert.throws(() => parsePost("# Only a title"));
});

test("every post has its own address and working links to other posts", () => {
  const posts = getPosts();
  assert.ok(posts.length > 0);
  assert.equal(new Set(posts.map((post) => post.slug)).size, posts.length);
  for (const post of posts) {
    assert.ok(post.summary, `${post.file} has a summary`);
    for (const [, file] of post.body.matchAll(/\]\(\.\/([^)]+)\)/g)) {
      assert.ok(existsSync(`blogs/${file}`), `${post.file} links to ${file}`);
    }
  }
});
