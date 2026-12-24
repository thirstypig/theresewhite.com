import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  assembleReviewSite, stampReviewScripts, REVIEW_FILES, registryProblems, unguardedPages,
  readLinkedInPosts, linkedInProblems, plainPostText, LINKEDIN_MAX,
} from "./build-review-site.mjs";

/**
 * Finishing the review copy. Each test is a way it could publish a copy that
 * looks fine but has no password screen, loses its folders, or breaks the
 * draft banners.
 */

const dirs: string[] = [];
afterEach(() => { while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true }); });

const REVIEW_PAGE = '<html><head><meta name="robots" content="noindex, nofollow"/><script src="/_review/gate.js"></script></head><body></body></html>';
const PRODUCTION_PAGE = '<html><head><meta name="robots" content="index, follow"/></head><body></body></html>';
const emptyRegistry = { notes: [], items: [], reviewOnlyRoutes: [], proposalStrings: [] };

function fixture(pages: Record<string, string>, registry: object = emptyRegistry) {
  const root = mkdtempSync(join(tmpdir(), "review-site-"));
  dirs.push(root);
  const out = join(root, "out");
  for (const [rel, html] of Object.entries(pages)) {
    mkdirSync(dirname(join(out, rel)), { recursive: true });
    writeFileSync(join(out, rel), html);
  }
  const reviewDir = join(root, "review");
  for (const entry of REVIEW_FILES) {
    const f = Array.isArray(entry) ? entry[0] : entry;
    mkdirSync(dirname(join(reviewDir, f)), { recursive: true });
    writeFileSync(join(reviewDir, f), `// ${f}`);
  }
  writeFileSync(join(reviewDir, "registry.json"), JSON.stringify(registry));
  return { out, reviewDir };
}

describe("assembleReviewSite", () => {
  it("adds the review files, settings, domain and .nojekyll", () => {
    const { out, reviewDir } = fixture({ "index.html": REVIEW_PAGE, "about/index.html": REVIEW_PAGE });
    expect(assembleReviewSite(out, { reviewDir })).toEqual([]);
    for (const f of ["gate.js", "model.js", "banners.js", "calendar.html", "config.js"]) {
      expect(existsSync(join(out, "_review", f)), f).toBe(true);
    }
    expect(readFileSync(join(out, "CNAME"), "utf8")).toBe("white.pasadenaworks.com\n");
    expect(existsSync(join(out, ".nojekyll"))).toBe(true);
    const config = readFileSync(join(out, "_review", "config.js"), "utf8");
    expect(config).toContain('"site":"white"');
    // The old comment service is retired: nothing on the copy may call it.
    expect(config).not.toContain("workers.dev");
  });

  it("serves Nodding's sign-in gate as gate.js, with no password left in the settings", () => {
    const { out, reviewDir } = fixture({ "index.html": REVIEW_PAGE });
    expect(assembleReviewSite(out, { reviewDir })).toEqual([]);
    expect(readFileSync(join(out, "_review", "gate.js"), "utf8")).toBe("// site/signin-gate.js");
    expect(readFileSync(join(out, "_review", "config.js"), "utf8")).not.toContain('"hash"');
  });

  it("refuses a production build: pages without the password screen or noindex", () => {
    const { out, reviewDir } = fixture({ "index.html": PRODUCTION_PAGE });
    const problems = assembleReviewSite(out, { reviewDir });
    expect(problems).toEqual(["index.html: no password screen", "index.html: no noindex tag"]);
    expect(existsSync(join(out, "_review"))).toBe(false);
  });

  it("escapes < in the settings so registry text can't close the script", () => {
    const reg = { ...emptyRegistry, notes: ["</script><script>alert(1)</script>"] };
    const { out, reviewDir } = fixture({ "index.html": REVIEW_PAGE }, reg);
    expect(assembleReviewSite(out, { reviewDir })).toEqual([]);
    expect(readFileSync(join(out, "_review", "config.js"), "utf8")).not.toContain("</script>");
  });

  it("checks every page, not just the home page", () => {
    const { out } = fixture({ "index.html": REVIEW_PAGE, "blog/x/index.html": PRODUCTION_PAGE });
    expect(unguardedPages(out)).toEqual(["blog/x/index.html: no password screen", "blog/x/index.html: no noindex tag"]);
  });
});

describe("script versions", () => {
  it("gives every review script address the build's version, on site pages and review pages alike", () => {
    const { out, reviewDir } = fixture({ "index.html": REVIEW_PAGE, "about/index.html": REVIEW_PAGE });
    expect(assembleReviewSite(out, { reviewDir, stamp: "abc123" })).toEqual([]);
    expect(readFileSync(join(out, "index.html"), "utf8")).toContain('src="/_review/gate.js?v=abc123"');
    expect(readFileSync(join(out, "about", "index.html"), "utf8")).not.toContain('src="/_review/gate.js"');
  });

  it("touches only /_review/ scripts, and refuses a version that could break the address", () => {
    const { out } = fixture({ "index.html": '<script src="/_next/static/x.js"></script><script src="/_review/gate.js"></script>' });
    expect(stampReviewScripts(out, "v2")).toBe(1);
    const html = readFileSync(join(out, "index.html"), "utf8");
    expect(html).toContain('src="/_next/static/x.js"');
    expect(html).toContain('src="/_review/gate.js?v=v2"');
    expect(() => stampReviewScripts(out, 'x" onload="')).toThrow();
  });
});

describe("registryProblems", () => {
  it("accepts the repository's own registry", () => {
    const reg = JSON.parse(readFileSync(new URL("../review/registry.json", import.meta.url), "utf8"));
    expect(registryProblems(reg)).toEqual([]);
  });

  it("accepts every kind of item the registry supports", () => {
    expect(registryProblems({
      ...emptyRegistry,
      items: [
        { kind: "questions", title: "Questions for Therese", href: "/questions/", total: 12 },
        { kind: "wording", title: "New homepage headline", href: "/" },
        { kind: "images", title: "Logo options", href: "/logo-options/" },
        { kind: "draft", id: "contact-draft", title: "Contact page", href: "/contact-new/", status: "needs-review" },
        { kind: "plan", title: "SEO plan", href: "/_review/seo-plan.html" },
        { kind: "blog", id: "blog-one", title: "A post", href: "/post/a-post/", plannedDate: "2026-12-15", status: "approved" },
        { kind: "linkedin", id: "li-one", title: "A LinkedIn post", href: "/_review/calendar.html#li-one", plannedDate: "2026-12-08", status: "posted" },
      ],
      reviewOnlyRoutes: ["/questions/", "/logo-options/", "/contact-new/", "/post/a-post/"],
      proposalStrings: ["A headline long enough to search for"],
    })).toEqual([]);
  });

  it("rejects entries that would break a banner or slip past the leak guard", () => {
    const problems = registryProblems({
      notes: [""],
      items: [
        { kind: "bogus", title: "x", href: "/x/" },
        { kind: "draft", title: "", href: "https://evil.example/" },
        { kind: "questions", title: "Q", href: "/q/" },
      ],
      reviewOnlyRoutes: ["questions", "/Questions/"],
      proposalStrings: ["too short"],
    });
    // Bad kind; the draft's empty title, outside address, missing id, missing
    // status, and page not listed as review-only; questions without a total;
    // two badly written routes; a too-short proposal; an empty note.
    expect(problems).toHaveLength(11);
  });

  it("lets a reference item link to the staging site and subdomains, and nowhere else", () => {
    const base = { notes: [], reviewOnlyRoutes: [], proposalStrings: [] };
    expect(registryProblems({ ...base, items: [
      { kind: "reference", title: "Compare", href: "https://theresewhite.bahtzang.com/stylebible/compare/" },
      { kind: "reference", title: "Guide", href: "https://book.theresewhite.com/" },
      { kind: "reference", title: "Local", href: "/questions/" },
    ] })).toEqual([]);
    expect(registryProblems({ ...base, items: [
      { kind: "reference", title: "Elsewhere", href: "https://evil.example/" },
      { kind: "reference", title: "Not https", href: "http://book.theresewhite.com/" },
      { kind: "plan", title: "Only references may leave", href: "https://book.theresewhite.com/" },
    ] })).toHaveLength(3);
  });

  it("refuses a post with no planned date, a repeated id, or a draft the leak guard wouldn't check", () => {
    const problems = registryProblems({
      ...emptyRegistry,
      items: [
        { kind: "linkedin", id: "same", title: "a", href: "/_review/calendar.html#a", status: "needs-review" },
        { kind: "blog", id: "same", title: "b", href: "/post/b/", plannedDate: "2026-12-15", status: "needs-review" },
      ],
    });
    expect(problems.some((p) => /needs plannedDate/.test(p))).toBe(true);
    expect(problems.some((p) => /\/post\/b\/ must be listed in reviewOnlyRoutes/.test(p))).toBe(true);
    expect(problems.some((p) => /"same" is used twice/.test(p))).toBe(true);
  });
});

describe("LinkedIn drafts", () => {
  const reg = JSON.parse(readFileSync(new URL("../review/registry.json", import.meta.url), "utf8"));
  const posts = readLinkedInPosts(fileURLToPath(new URL("../review/program/linkedin", import.meta.url)));

  it("every LinkedIn item has its post, on the same planned date, within LinkedIn's limit", () => {
    expect(posts.length).toBeGreaterThan(0);
    expect(linkedInProblems(reg.items, posts)).toEqual([]);
  });

  it("are planned on Tuesdays and Thursdays", () => {
    for (const p of posts) {
      const day = new Date(`${p.plannedDate}T12:00:00Z`).getUTCDay();
      expect([2, 4], `${p.file} on ${p.plannedDate}`).toContain(day);
    }
  });

  it("counts characters as posted, with markers replaced by their words", () => {
    expect(plainPostText("Costs [[Q1: $40,000 a month]].")).toBe("Costs $40,000 a month.");
    const long = { file: "x.md", id: "x", plannedDate: "2026-12-08", text: "a".repeat(LINKEDIN_MAX + 1), title: "x", angle: 1 };
    expect(linkedInProblems([{ kind: "linkedin", id: "x", plannedDate: "2026-12-08" }], [long])[0]).toMatch(/over LinkedIn's 3000/);
  });

  it("flags a post file nobody listed, and a listed post with no file", () => {
    const problems = linkedInProblems([{ kind: "linkedin", id: "missing", plannedDate: "2026-12-08" }], [
      { file: "extra.md", id: "extra", plannedDate: "2026-12-10", text: "hi", title: "x", angle: 1 },
    ]);
    expect(problems).toHaveLength(2);
  });
});

describe("questions", () => {
  it("the registry's question count matches the questions page", async () => {
    const reg = JSON.parse(readFileSync(new URL("../review/registry.json", import.meta.url), "utf8"));
    const { QUESTIONS_TOTAL, questions } = await import("../src/review/questions");
    expect(reg.items.find((i: { kind: string }) => i.kind === "questions").total).toBe(QUESTIONS_TOTAL);
    expect(questions.map((q) => q.n)).toEqual(questions.map((_, i) => i + 1));
  });

  it("every highlight in the drafts points at a question that exists", async () => {
    const { QUESTIONS_TOTAL } = await import("../src/review/questions");
    const texts = [
      ...readdirSync(fileURLToPath(new URL("../review/program/linkedin", import.meta.url))).map((f) =>
        readFileSync(fileURLToPath(new URL(`../review/program/linkedin/${f}`, import.meta.url)), "utf8")),
      ...readdirSync(fileURLToPath(new URL("../content/posts-drafts", import.meta.url))).map((f) =>
        readFileSync(fileURLToPath(new URL(`../content/posts-drafts/${f}`, import.meta.url)), "utf8")),
      readFileSync(fileURLToPath(new URL("../src/review/services.tsx", import.meta.url)), "utf8"),
      readFileSync(fileURLToPath(new URL("../src/review/pages.tsx", import.meta.url)), "utf8"),
    ].join("\n");
    const used = [...texts.matchAll(/\[\[Q(\d+):|<Gap q=\{(\d+)\}/g)].map((m) => Number(m[1] ?? m[2]));
    expect(used.length).toBeGreaterThan(0);
    for (const n of used) {
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(QUESTIONS_TOTAL);
    }
  });
});

describe("registry problems, continued", () => {

  it("rejects a registry missing a list", () => {
    expect(registryProblems({ items: [] })[0]).toMatch(/"notes" must be a list/);
  });
});
