import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import { formatPostDate, getAllPosts, getRecentPosts } from "@/lib/blog";
import { markdownToPlainText, renderInline, renderMarkdown } from "@/lib/markdown";

/**
 * The blog copies Wix word for word (James's ruling of 2026-10-18). These
 * checks catch the two ways that copy can quietly go wrong: a post's wording
 * drifting from what Wix shows, and a post missing or out of order.
 *
 * Checked against the capture of 2026-12-01 (docs/wix-capture/2026-12-01/),
 * when Wix published three posts. The ten older posts Wix unpublished in
 * October are kept in content/posts-archive and are not part of the site.
 */

const WIX_SLUGS = [
  "why-nobody-walks-through-her-open-door",
  "11-months-long-paper-trail-nothing-changed",
  "why-the-team-building-retreat-was-an-absolute-disaster",
];

const CAPTURE_DIR = join(process.cwd(), "docs", "wix-capture", "2026-12-01");
const capture = (name: string) =>
  JSON.parse(readFileSync(join(CAPTURE_DIR, `${name}.json`), "utf8")) as { text: string };

/** Spaces, non-breaking spaces and line breaks all count as one space. */
const squash = (s: string) => s.replace(/[\s\u00a0]+/g, " ").trim();

describe("blog posts", () => {
  it("has the three posts Wix publishes, newest first, as Wix lists them", () => {
    expect(getAllPosts().map((p) => p.slug)).toEqual(WIX_SLUGS);
  });

  it("matches the wording captured from Wix on 2026-12-01", () => {
    for (const post of getAllPosts()) {
      const { text } = capture(post.slug);
      // On Wix the post body sits between the star-rating line ("No ratings
      // yet") and the view count ("15 views").
      const start = text.indexOf("No ratings yet") + "No ratings yet".length;
      const end = text.search(/\n\d+ views\n/);
      expect(squash(markdownToPlainText(post.body)), post.slug).toBe(squash(text.slice(start, end)));
    }
  });

  it("titles and excerpts match the Wix blog page", () => {
    const { text } = capture("blog");
    for (const post of getAllPosts()) {
      expect(text, post.slug).toContain(`${post.title}\n${post.excerpt}\n`);
    }
  });

  it("every post has a cover picture with its size and description", () => {
    for (const post of getAllPosts()) {
      expect(post.coverImage, post.slug).toMatchObject({ width: expect.any(Number), height: expect.any(Number) });
      expect(post.coverImage?.alt, post.slug).toBeTruthy();
    }
  });

  it("shows dates as Wix does", () => {
    const post = getAllPosts()[0];
    expect(formatPostDate(post.date, { dropCurrentYear: false })).toBe("Oct 22, 2026");
    expect(formatPostDate("2025-09-07T07:08:41.000Z")).toBe("Sep 7, 2025");
  });

  it("recent posts are the newest others", () => {
    expect(getRecentPosts(WIX_SLUGS[0]).map((p) => p.slug)).toEqual(WIX_SLUGS.slice(1));
    expect(getRecentPosts(WIX_SLUGS[2]).map((p) => p.slug)).toEqual(WIX_SLUGS.slice(0, 2));
  });
});

describe("Markdown renderer", () => {
  it("handles bold, italic, bold italic and hashtags", () => {
    expect(renderInline("**TAKE #1 -- MYTH:** assume ***first*** and *why*")).toBe(
      '<strong>TAKE <span class="wix-hashtag">#1</span> -- MYTH:</strong> assume <strong><em>first</em></strong> and <em>why</em>',
    );
  });

  it("links real addresses but leaves bare brackets alone", () => {
    expect(renderInline("[Link: .XXX/Date] [site](http://ThereseWhite.com)")).toBe(
      '[Link: .XXX/Date] <a href="http://ThereseWhite.com" target="_blank" rel="noopener">site</a>',
    );
  });

  it("refuses script links and escapes markup", () => {
    expect(renderInline("[x](javascript:alert(1)) <b>")).toBe("[x](javascript:alert(1)) &lt;b&gt;");
  });

  it("builds paragraphs, line breaks and lists", () => {
    expect(renderMarkdown("One\\\nTwo\n\n- a\n- b")).toBe("<p>One<br>\nTwo</p>\n<ul><li>a</li><li>b</li></ul>");
  });
});
