import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parsePost, type Post } from "./post.ts";

const FOLDER = join(process.cwd(), "blogs");
const POST_FILE = /^\d+-.*\.md$/;

/** All posts in the order their file names are numbered. */
export function getPosts(): (Post & { file: string })[] {
  return readdirSync(FOLDER)
    .filter((file) => POST_FILE.test(file))
    .sort()
    .map((file) => ({ ...parsePost(readFileSync(join(FOLDER, file), "utf8")), file }));
}
