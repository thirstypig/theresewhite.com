import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

/**
 * The review copy's shared logic (review/site/model.js) and its password file
 * (review/site/passphrase.json). The model loads in the browser as a plain
 * script, so it is required here the same way Node loads a plain script.
 */
const require = createRequire(import.meta.url);
const m = require("../review/site/model.js");

describe("threadFromPath: one comment thread per page address", () => {
  it.each([
    ["/", "white:en:home"],
    ["/index.html", "white:en:home"],
    ["/about/", "white:en:about"],
    ["/about", "white:en:about"],
    ["/blog/my-post/", "white:en:blog_my-post"],
    ["/stylebible/home/", "white:en:stylebible_home"],
  ])("%s -> %s", (path, thread) => {
    expect(m.threadFromPath("white", path)).toBe(thread);
  });

  it("refuses addresses the comment service would reject", () => {
    for (const bad of ["/About/", "/a.b/", "/a b/", "/a--b/", "/_review/x/"]) expect(m.threadFromPath("white", bad)).toBeNull();
  });

  it("round-trips back to the page address", () => {
    for (const p of ["/", "/about/", "/blog/my-post/"]) expect(m.pathFromThread(m.threadFromPath("white", p))).toBe(p);
  });
});

describe("addressed comments", () => {
  const list = [
    { id: "1", text: "open", createdAt: "2026-12-01T10:00:00Z" },
    { id: "2", text: "done", createdAt: "2026-12-01T11:00:00Z", resolvedAt: "2026-12-03T18:00:00Z", resolvedNote: "Changed it" },
    { id: "3", text: "pinned", createdAt: "2026-12-01T12:00:00Z", xPercent: 4, yPercent: 9 },
  ];

  it("vanish from the page", () => {
    expect(m.openComments(list).map((c: { id: string }) => c.id)).toEqual(["1", "3"]);
  });

  it("stay in the log, after the open ones, marked with the day they were addressed", () => {
    const rows = m.logRows(list.map((c) => ({ ...c, thread: "white:en:about" })), "white");
    expect(rows.map((r: { text: string }) => r.text)).toEqual(["pinned", "open", "done"]);
    expect(rows[2]).toMatchObject({ addressed: true, addressedOn: "Dec 3, 2026", note: "Changed it", href: "/about/" });
    expect(rows[0]).toMatchObject({ addressed: false, pinned: true, made: "Dec 1, 2026" });
    expect(m.summary(rows)).toEqual({ total: 3, open: 2, addressed: 1 });
  });

  it("the log leaves out answers to the questions page", () => {
    const rows = m.logRows([{ id: "q", text: "[Q1] yes", createdAt: "t", thread: "white:en:questions-answers" }], "white");
    expect(rows).toEqual([]);
  });
});

describe("Review tab", () => {
  it("counts each answered question once", () => {
    const answers = [{ text: "[Q1] yes" }, { text: " [q1] actually no" }, { text: "[Q3] $500" }, { text: "no number" }];
    expect(m.answeredCount(answers)).toBe(2);
  });

  it("groups items in a fixed order and never drops an unknown kind", () => {
    const groups = m.reviewGroups([
      { kind: "plan", title: "SEO plan" },
      { kind: "questions", title: "Questions" },
      { kind: "typo", title: "Still shown" },
    ]);
    expect(groups.map((g: { label: string }) => g.label)).toEqual(["Questions to answer", "Plans", "Other"]);
  });

  it("supports every kind the registry may use", () => {
    expect(m.KINDS.map((k: string[]) => k[0])).toEqual(["questions", "wording", "images", "draft", "plan"]);
  });
});

describe("review password file", () => {
  const { hash } = JSON.parse(readFileSync(new URL("../review/site/passphrase.json", import.meta.url), "utf8"));
  // Mirrors review/gate.js: SHA-256 of the salt plus the trimmed, lowercased entry.
  const scramble = (entry: string) => createHash("sha256").update("theresewhite-review:" + entry.trim().toLowerCase()).digest("hex");

  it("stores only a SHA-256 hash", () => {
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("capitals and stray spaces don't matter, the same way the password screen compares", () => {
    expect(scramble("  Blue Heron ")).toBe(scramble("blue heron"));
    expect(scramble("BLUE HERON")).toBe(scramble("blue heron"));
    expect(scramble("blue heron")).not.toBe(scramble("blue herons"));
  });

  // The password itself is never written in this repository. Run with
  // REVIEW_PASSPHRASE=<the password> to check the stored hash matches it.
  it.skipIf(!process.env.REVIEW_PASSPHRASE)("matches the password given in REVIEW_PASSPHRASE, in any capitals", () => {
    const p = process.env.REVIEW_PASSPHRASE!;
    expect(scramble(p)).toBe(hash);
    expect(scramble(p.toUpperCase())).toBe(hash);
  });
});
