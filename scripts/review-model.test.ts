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
    expect(m.KINDS.map((k: string[]) => k[0])).toEqual(["questions", "plan", "wording", "images", "draft", "blog", "linkedin", "reference"]);
  });
});

describe("approval status", () => {
  const item = { id: "services", kind: "draft", href: "/services/", status: "needs-review" };

  it("a draft with no saved approval needs review", () => {
    expect(m.statusLabel(m.statusOf(item, {}))).toBe("Not published — needs review");
  });

  it("a saved approval wins over the registry and says who and when, in Pacific time", () => {
    const st = m.statusOf(item, { services: { status: "approved", by: "Therese", at: "2026-12-03T18:00:00.000Z" } });
    expect(m.statusLabel(st)).toBe("Approved — OK to post (by Therese, Dec 3, 2026)");
  });

  it("posted shows the day it went out", () => {
    const st = m.statusOf(item, { services: { status: "posted", by: "Bill", at: "x", postedAt: "2026-12-08T17:00:00.000Z" } });
    expect(m.statusLabel(st)).toBe("Posted (Dec 8, 2026)");
  });

  it("an unknown saved status never makes a draft look approved", () => {
    expect(m.statusOf(item, { services: { status: "maybe", by: "Bill" } }).status).toBe("needs-review");
    expect(m.statusOf({ ...item, status: "published" }, {}).status).toBe("needs-review");
  });

  it("finds the draft for the page being read, with or without the trailing slash", () => {
    const items = [item, { id: "li-1", kind: "linkedin", href: "/_review/calendar.html#li-1" }];
    expect(m.itemForPath(items, "/services/")).toBe(item);
    expect(m.itemForPath(items, "/services/index.html")).toBe(item);
    expect(m.itemForPath(items, "/services")).toBe(item);
    expect(m.itemForPath(items, "/about-therese/")).toBeNull();
  });

  it("planned dates read as a weekday in Pacific time", () => {
    expect(m.formatPlanned("2026-12-08")).toBe("Tue, Dec 8, 2026");
    expect(m.formatPlanned("Dec 8")).toBe("");
  });
});

describe('"to confirm" markers', () => {
  it("splits [[Q3: words]] into pieces drawn with textContent", () => {
    expect(m.gapPieces("It costs [[Q3: $40,000 a month]] or more.")).toEqual([
      { text: "It costs " }, { text: "$40,000 a month", q: 3 }, { text: " or more." },
    ]);
  });

  it("the posted text keeps the words and drops the markers", () => {
    expect(m.plainText("A [[Q1: big]] and [[Q12: small]] thing.")).toBe("A big and small thing.");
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

describe("answers, approval counts and the questions a page asks", () => {
  it("keeps the newest answer to each question and ignores empty ones", () => {
    const a = m.answersByQuestion([
      { text: "[Q3] first try", createdAt: "2026-12-01T10:00:00Z" },
      { text: "[q3]  the real answer ", createdAt: "2026-12-02T10:00:00Z" },
      { text: "[Q4]", createdAt: "2026-12-02T10:00:00Z" },
      { text: "No number here", createdAt: "2026-12-02T10:00:00Z" },
    ]);
    expect(a).toEqual({ 3: { text: "the real answer", at: "2026-12-02T10:00:00Z" } });
    expect(m.answeredCount([{ text: "[Q1] a" }, { text: "[Q1] b" }, { text: "[Q2] c" }])).toBe(2);
  });

  it("reads answers from the answer form's thread and from older comments on the questions page", () => {
    expect(m.answerThreads("white")).toEqual(["white:en:questions-answers", "white:en:questions"]);
  });

  it("counts pages and posts approved or posted, not questions or plans", () => {
    const items = [
      { kind: "draft", id: "a" }, { kind: "blog", id: "b" }, { kind: "linkedin", id: "c" },
      { kind: "questions", total: 3 }, { kind: "plan" },
    ];
    expect(m.approvedSummary(items, {})).toEqual({ approved: 0, total: 3 });
    expect(m.approvedSummary(items, { a: { status: "approved", by: "Bill" }, c: { status: "posted", by: "Therese" } }))
      .toEqual({ approved: 2, total: 3 });
  });

  it("lists each question a page's highlights point at once, in order", () => {
    expect(m.questionNumbers(["/questions/#q3", "/questions/#q12", "/questions/#q3", "/other/", null])).toEqual([3, 12]);
  });
});
