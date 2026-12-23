import assert from "node:assert/strict";
import { test } from "node:test";
import { getPosts } from "../src/lib/posts.ts";
import { pageMetadata, SITE, snippet } from "../src/lib/site.ts";
import { homeData, howItWorksData, postData } from "../src/lib/structured-data.ts";

test("snippets are short and end on a whole word", () => {
  assert.equal(snippet("Short."), "Short.");
  assert.equal(snippet("one two, three", 10), "one two…");
  for (const post of getPosts()) assert.ok(snippet(post.summary).length <= 156, post.slug);
});

test("each page names its own address", () => {
  const page = pageMetadata({ path: "/unlock", title: "Unlock", description: "Open photos." });
  assert.equal(page.alternates?.canonical, "/unlock");
  assert.equal(page.openGraph?.url, "/unlock");
});

test("structured data only uses full addresses on this site", () => {
  for (const data of [homeData(), howItWorksData(), ...getPosts().map(postData)]) {
    for (const [, url] of JSON.stringify(data).matchAll(/"(?:url|item|@id)":"([^"]+)"/g)) {
      assert.ok(url.startsWith(`${SITE.url}/`) || url.startsWith("https://github.com/"), url);
    }
  }
});
