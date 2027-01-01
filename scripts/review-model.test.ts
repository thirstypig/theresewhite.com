import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

/**
 * The review copy's shared logic (review/site/model.js) and its password file
 * (review/site/passphrase.json). The model loads in the browser as a plain
 * script, so it is required here the same way Node loads a plain script.
 */
const require = createRequire(import.meta.url);
const m = require("../review/site/model.js");

describe("what a draft's banner says", () => {
  const item = { id: "services", kind: "draft", href: "/services/", status: "needs-review" };

  it("a draft says so, and never claims to be waiting: approvals are in Nodding", () => {
    expect(m.statusLabel(m.statusOf(item))).toBe("Draft — not published");
  });

  it("the registry can say who approved it and when, or the day it was posted, in Pacific time", () => {
    expect(m.statusLabel(m.statusOf({ ...item, status: "approved", approvedBy: "Therese", approvedAt: "2026-12-03T18:00:00.000Z" })))
      .toBe("Approved — OK to post (by Therese, Dec 3, 2026)");
    expect(m.statusLabel(m.statusOf({ ...item, status: "posted", postedAt: "2026-12-08T17:00:00.000Z" }))).toBe("Posted (Dec 8, 2026)");
  });

  it("an unknown status never makes a draft look approved", () => {
    expect(m.statusOf({ ...item, status: "published" }).status).toBe("needs-review");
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

describe("questions", () => {
  it("lists each question a page's highlights point at once, in order", () => {
    expect(m.questionNumbers(["/questions/#q3", "/questions/#q12", "/questions/#q3", "/other/", null])).toEqual([3, 12]);
  });

  it("reads an answer the old form kept and never sent, in either of its shapes", () => {
    expect(m.unsentAnswer(JSON.stringify({ picks: ["Culver City", "All of California"], text: " mostly " }))).toBe("Culver City\nAll of California\nmostly");
    expect(m.unsentAnswer("Before the choices existed")).toBe("Before the choices existed");
    expect(m.unsentAnswer("2019")).toBe("2019");
    for (const none of [null, "", JSON.stringify({ picks: [], text: " " })]) expect(m.unsentAnswer(none)).toBe("");
  });
});

describe("when the page is ready to be added to", () => {
  // The shape React keeps on the document: a root, and the parts of the page under it.
  const page = (isDehydrated: unknown, child: unknown = null) => ({ __reactContainer$x: { stateNode: { current: { memoizedState: { isDehydrated }, child } } } });
  const late = { memoizedState: { dehydrated: {} }, child: null, sibling: null };

  it("waits for the whole page, not only the first part of it", () => {
    expect(m.pageReady(page(true))).toBe(false);
    expect(m.pageReady(page(false, { memoizedState: null, child: { memoizedState: null, child: null, sibling: late }, sibling: null }))).toBe(false);
    expect(m.pageReady(page(false, { memoizedState: null, child: { memoizedState: { dehydrated: null }, child: null, sibling: null }, sibling: null }))).toBe(true);
  });

  it("says it can't tell, rather than ready, when there is no React or it has changed", () => {
    expect(m.pageReady({})).toBeNull();
    expect(m.pageReady({ __reactContainer$x: {} })).toBeNull();
    expect(m.pageReady(page(undefined))).toBeNull();
  });

  it("waits as long as it takes for a slow page, but only five seconds after loading when it can't tell", () => {
    vi.useFakeTimers();
    const slow = page(true), ran: string[] = [];
    m.whenReady(slow, () => ran.push("slow"));
    const none = { readyState: "interactive" };
    m.whenReady(none, () => ran.push("no React"));
    vi.advanceTimersByTime(20_000); // a slow connection
    none.readyState = "complete";
    vi.advanceTimersByTime(4900);
    expect(ran).toEqual([]);
    vi.advanceTimersByTime(55_000);
    expect(ran).toEqual(["no React"]);
    slow.__reactContainer$x.stateNode.current.memoizedState.isDehydrated = false;
    vi.advanceTimersByTime(50);
    expect(ran).toEqual(["no React", "slow"]);
    vi.useRealTimers();
  });
});
