import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseFrontMatter } from "@/lib/markdown";
import { REVIEW } from "@/lib/site-mode";

/**
 * The blog posts, read from `content/posts/<address>.md` when the site is
 * built. One Markdown file per post, named after its web address, so
 * `content/posts/why-nobody-walks-through-her-open-door.md` becomes
 * /post/why-nobody-walks-through-her-open-door.
 *
 * Only posts Wix publishes belong in content/posts. The ten older "Triple
 * Take Tuesdays" posts that Wix unpublished in October are kept, unread by
 * the build, in content/posts-archive (moved there 2026-12-01).
 *
 * The files live at the top of the repository rather than under src/
 * because that is where TinaCMS, the planned editor for the blog, expects
 * content it edits. Adding a post is adding a file; nothing else needs to
 * change, because both the blog page and the post pages list whatever is in
 * the folder.
 *
 * This runs only during the build (the site is static), so it reads the
 * disk directly.
 */

export const POSTS_DIR = join(process.cwd(), "content", "posts");

/**
 * Draft posts waiting for Bill or Therese to approve them. Only the review
 * copy (white.pasadenaworks.com) reads this folder, so a draft can never
 * appear on the production blog, in its "Recent Posts" row, or in the
 * sitemap. Each draft's address is listed in review/registry.json
 * reviewOnlyRoutes, and scripts/draft-guard.mjs fails the production deploy
 * if one shows up anyway. Going live means moving the file to content/posts.
 */
export const DRAFTS_DIR = join(process.cwd(), "content", "posts-drafts");

export type Post = {
  /** The web address after /post/, taken from the file name. */
  slug: string;
  title: string;
  /**
   * First published, as an ISO date and time. Wix shows it as "Oct 22", or
   * "Sep 7, 2025" when it is not this year.
   */
  date: string;
  /**
   * Last edited, when Wix shows an "Updated:" line under the title. Wix
   * shows only the day ("Oct 28"), so the time of day in these files is
   * a stand-in (noon Pacific).
   */
  updated?: string;
  author: string;
  readTimeMinutes: number;
  /**
   * The text shown on the blog page under the title. Wix generates it from
   * the start of the post and cuts it at about 500 characters; it is copied
   * here as Wix had it. The page shows only the first three lines.
   */
  excerpt: string;
  /** The post's address on the Wix site, kept for the record. */
  wixUrl: string;
  /**
   * The cover picture, shown at the top of the post and on its card. All
   * three posts Wix publishes since October have one; the ten older posts
   * (now in content/posts-archive, unpublished on Wix) had none.
   */
  coverImage?: { src: string; width: number; height: number; alt: string };
  /** The post body, in Markdown. */
  body: string;
};

function required(data: Record<string, string | number>, key: string, file: string): string {
  const value = data[key];
  if (typeof value !== "string" || !value) throw new Error(`${file}: front matter is missing "${key}".`);
  return value;
}

/**
 * A post's cover picture: `coverImage` (its address under public/), with
 * `coverWidth`, `coverHeight` and `coverAlt`. A cover without its size or
 * description stops the build, so a picture never ships without them.
 */
function readCover(data: Record<string, string | number>, file: string): Post["coverImage"] {
  const src = data.coverImage;
  if (typeof src !== "string" || !src) return undefined;
  const { coverWidth: width, coverHeight: height, coverAlt: alt } = data;
  if (typeof width !== "number" || typeof height !== "number" || typeof alt !== "string" || !alt) {
    throw new Error(`${file}: a coverImage needs coverWidth, coverHeight and coverAlt.`);
  }
  return { src, width, height, alt };
}

function readPost(file: string, dir = POSTS_DIR): Post {
  const { data, body } = parseFrontMatter(readFileSync(join(dir, file), "utf8"));
  const readTime = data.readTimeMinutes;
  if (typeof readTime !== "number") throw new Error(`${file}: front matter is missing "readTimeMinutes".`);
  return {
    slug: file.replace(/\.md$/, ""),
    title: required(data, "title", file),
    date: required(data, "date", file),
    updated: typeof data.updated === "string" ? data.updated : undefined,
    author: required(data, "author", file),
    readTimeMinutes: readTime,
    excerpt: required(data, "excerpt", file),
    wixUrl: required(data, "wixUrl", file),
    coverImage: readCover(data, file),
    body,
  };
}

/** Every post, newest first, which is the order Wix lists them in. */
export function getAllPosts(review = REVIEW): Post[] {
  const published = readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => readPost(f));
  const drafts = review
    ? readdirSync(DRAFTS_DIR)
        .filter((f) => f.endsWith(".md"))
        .map((f) => readPost(f, DRAFTS_DIR))
    : [];
  return [...published, ...drafts].sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

/**
 * The three posts in the "Recent Posts" row under a post: the newest three
 * other than the one being read, as on Wix.
 */
export function getRecentPosts(slug: string, count = 3): Post[] {
  return getAllPosts()
    .filter((p) => p.slug !== slug)
    .slice(0, count);
}

/**
 * Dates as Wix writes them, in Pacific time, where Therese works:
 * "Sep 7, 2025". The "Updated:" line drops the year when it is the current
 * year ("Aug 26"), which is what Wix showed in 2026.
 */
export function formatPostDate(iso: string, { dropCurrentYear = false } = {}): string {
  const d = new Date(iso);
  const zone = "America/Los_Angeles";
  const year = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric" }).format(d);
  const thisYear = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric" }).format(new Date());
  const withYear = !(dropCurrentYear && year === thisYear);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
  }).format(d);
}
