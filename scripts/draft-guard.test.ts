import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { findLeaks, loadRegistry, routePatterns, textForms } from "./draft-guard.mjs";

/**
 * The production leak guard. Every sample below is copied from a real review
 * build (SITE_MODE=review, 2026-12-01), so a guard that stops recognising
 * what the review build actually writes fails here, not on the live site.
 */

const dirs: string[] = [];
afterEach(() => { while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true }); });

function site(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "guard-"));
  dirs.push(root);
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return root;
}

const none = { reviewOnlyRoutes: [] as string[], proposalStrings: [] as string[] };
const CLEAN_PAGE = '<!DOCTYPE html><html lang="en"><head><meta charSet="utf-8"/><meta name="robots" content="noindex, nofollow"/></head><body><a href="/about/">About</a></body></html>';

// Real review-build output.
const REVIEW_HEAD = '<script src="/_review/config.js"></script><script src="/_review/model.js"></script><script src="/_review/gate.js"></script><script src="/_review/banners.js" defer=""></script><script src="/_review/review-tab.js" defer=""></script>';
const REVIEW_RSC = '"}],["$","script",null,{"src":"/_review/model.js"}],["$","script",null,{"src":"/_review/gate.js"}],["$","script",null,{"src":"/_review/banners.js","defer":true}]';
const REVIEW_CONFIG = 'window.TW_REVIEW={"hash":"0000","api":"https://theresewhite-review.jimmyc316.workers.dev","site":"white","logUrl":"/_review/comments.html","registry":{"notes":[],"items":[]}};';
const REVIEW_META = '<link rel="canonical" href="https://white.pasadenaworks.com/about/"/>';

describe("draft-guard", () => {
  it("passes a clean production build", () => {
    expect(findLeaks(site({ "index.html": CLEAN_PAGE, "about/index.html": CLEAN_PAGE }), none)).toEqual([]);
  });

  it("catches the review copy's files", () => {
    const leaks = findLeaks(site({ "index.html": CLEAN_PAGE, "_review/gate.js": "x", "_review/comments.html": "<p>log</p>" }), none);
    expect(leaks).toEqual(expect.arrayContaining(["_review/gate.js: review-copy file", "_review/comments.html: review-copy file"]));
  });

  it("catches the review script tags in a page and in its data file", () => {
    const leaks = findLeaks(site({ "about/index.html": CLEAN_PAGE.replace("</head>", REVIEW_HEAD + "</head>"), "about/index.txt": REVIEW_RSC }), none);
    expect(leaks).toContain("about/index.html: review file reference (/_review/)");
    expect(leaks).toContain("about/index.txt: review file reference (/_review/)");
  });

  it("catches the review settings, the comment service and the review address wherever they appear", () => {
    const leaks = findLeaks(site({ "x.js": REVIEW_CONFIG, "about/index.html": CLEAN_PAGE.replace("</head>", REVIEW_META + "</head>") }), none);
    expect(leaks).toEqual(expect.arrayContaining([
      "x.js: review settings (TW_REVIEW)",
      "x.js: comment service address",
      "about/index.html: review copy address",
    ]));
  });

  it('catches the Review tab, "to confirm" highlights and raw question markers', () => {
    const leaks = findLeaks(site({
      "a.html": '<button id="rv-tab" data-review-tab="">Review (2)</button>',
      "b.html": '<mark data-review-gap="Q3"><a href="#q3">to confirm</a></mark>',
      "c.txt": "Fee: [CONFIRM: Q3]",
    }), none);
    expect(leaks).toEqual(expect.arrayContaining(["a.html: Review tab", 'b.html: "to confirm" highlight', "c.txt: open-question marker"]));
  });

  // Samples copied from the review build of 2026-12-01 (the content program).
  it("catches a draft page in place of a production page, in its HTML and its data file", () => {
    const leaks = findLeaks(site({
      "services/index.html": CLEAN_PAGE.replace("<body>", '<body><article class="rvd" data-review-draft="services">'),
      "services/index.txt": '{"className":"rvd","data-review-draft":"services","children":[["$",',
    }), none);
    expect(leaks).toEqual(expect.arrayContaining([
      "services/index.html: draft page marker (data-review-draft)",
      "services/index.txt: draft page marker (data-review-draft)",
    ]));
  });

  it('catches a draft post\'s "to confirm" highlight and a raw marker that was never drawn', () => {
    const leaks = findLeaks(site({
      "post/x/index.html": '<p>Writing a <a class="rvd-gap" data-review-gap="Q3" href="/questions/#q3" title="To confirm: question 3">$250,000</a> severance check</p>',
      "post/y/index.html": "<p>Writing a [[Q3: $250,000]] severance check</p>",
    }), none);
    expect(leaks).toEqual(expect.arrayContaining([
      'post/x/index.html: "to confirm" highlight style',
      'post/y/index.html: raw "to confirm" marker',
    ]));
  });

  it("catches Nodding, the review tool, however it is loaded", () => {
    const leaks = (html: string) => findLeaks(site({ "index.html": html }), none);
    expect(leaks('<script src="https://nodding.pasadenaworks.com/v1/nodding.js" data-site="therese-white" defer></script>')).toEqual(["index.html: Nodding (review tool)"]);
    expect(leaks("<p>He was nodding along.</p>")).toEqual([]);
  });

  it("catches the status banner, the proposed menus and links, the calendar and the approvals record", () => {
    const leaks = findLeaks(site({
      "a.html": '<div data-review-banner="" class="rva-needs"><strong>Not published — needs review</strong></div>',
      "b.html": '<ul data-proposed-menu="" aria-label="Proposed menu"></ul><a data-proposed-link="" href="/services/workplace-mediation/">mediation</a>',
      "c.js": 'window.TW_CALENDAR={"linkedin":[]};',
      "d.js": 'fetch(api+"/approvals?site="+s)',
    }), none);
    expect(leaks).toEqual(expect.arrayContaining([
      "a.html: status banner",
      "b.html: proposed menu",
      "c.js: content calendar",
      "d.js: approvals record",
    ]));
  });

  it("catches the new service pages and blog drafts by address, from the repository's registry", () => {
    const reg = loadRegistry();
    const leaks = findLeaks(site({
      "services/workplace-mediation/index.html": CLEAN_PAGE,
      "post/the-most-expensive-way-to-end-a-conflict/index.html": CLEAN_PAGE,
      "blog/index.html": '<a href="/post/why-hr-cant-be-the-mediator/">x</a>',
    }), reg);
    expect(leaks).toEqual(expect.arrayContaining([
      "services/workplace-mediation/index.html: review-only page",
      "post/the-most-expensive-way-to-end-a-conflict/index.html: review-only page",
      "blog/index.html: link to a review-only page",
    ]));
  });

  it("catches a review-only page, links to it and its sitemap entry, but not a lookalike", () => {
    const reg = { reviewOnlyRoutes: ["/questions/"], proposalStrings: [] };
    const leaks = findLeaks(site({
      "questions/index.html": CLEAN_PAGE,
      "questions/__next._full.txt": "x",
      "about/index.html": CLEAN_PAGE.replace("</body>", '<a href="/questions/#q3">Questions</a></body>'),
      "faq/index.html": CLEAN_PAGE.replace("</body>", '<a href="/questions-old/">Old</a></body>'),
      "sitemap.xml": "<urlset><url><loc>https://www.theresewhite.com/questions/</loc></url></urlset>",
    }), reg);
    expect(leaks).toEqual(expect.arrayContaining([
      "questions/index.html: review-only page",
      "questions/__next._full.txt: review-only page",
      "about/index.html: link to a review-only page",
      "sitemap.xml: review-only page in the sitemap",
    ]));
    expect(leaks.some((l) => l.startsWith("faq/"))).toBe(false);
  });

  it("catches proposed wording plain, HTML-escaped and JSON-escaped", () => {
    const s = `Conflict doesn't fix itself & "waiting" costs more`;
    const reg = { reviewOnlyRoutes: [], proposalStrings: [s] };
    const html = s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
    const leaks = findLeaks(site({ "a.html": `<h1>${html}</h1>`, "a.txt": JSON.stringify({ children: s }), "b.md": s }), reg);
    expect(leaks.filter((l) => l.includes("proposed wording"))).toHaveLength(3);
  });

  it("textForms covers every escape the build uses", () => {
    expect(textForms(`a'b"c&d`)).toEqual(expect.arrayContaining([`a'b"c&d`, "a&#x27;b&quot;c&amp;d", "a&#39;b&quot;c&amp;d", `a'b\\"c&d`]));
  });

  it("routePatterns is null when nothing is review-only", () => {
    expect(routePatterns([])).toBeNull();
  });

  it("the repository's registry loads", () => {
    const r = loadRegistry();
    expect(Array.isArray(r.reviewOnlyRoutes)).toBe(true);
    expect(Array.isArray(r.proposalStrings)).toBe(true);
  });
});
