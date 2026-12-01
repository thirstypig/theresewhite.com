import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { assembleReviewSite, REVIEW_FILES, registryProblems, unguardedPages } from "./build-review-site.mjs";

/**
 * Finishing the review copy. Each test is a way it could publish a copy that
 * looks fine but has no password screen, loses its folders, or breaks the
 * Review tab.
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
  for (const f of REVIEW_FILES) {
    mkdirSync(dirname(join(reviewDir, f)), { recursive: true });
    writeFileSync(join(reviewDir, f), `// ${f}`);
  }
  writeFileSync(join(reviewDir, "site", "passphrase.json"), JSON.stringify({ hash: "a".repeat(64) }));
  writeFileSync(join(reviewDir, "registry.json"), JSON.stringify(registry));
  return { out, reviewDir };
}

describe("assembleReviewSite", () => {
  it("adds the review files, settings, domain and .nojekyll", () => {
    const { out, reviewDir } = fixture({ "index.html": REVIEW_PAGE, "about/index.html": REVIEW_PAGE });
    expect(assembleReviewSite(out, { reviewDir, api: "https://worker.example" })).toEqual([]);
    for (const f of ["gate.js", "overlay.js", "model.js", "review-tab.js", "comments.html", "comments-log.js", "config.js"]) {
      expect(existsSync(join(out, "_review", f)), f).toBe(true);
    }
    expect(readFileSync(join(out, "CNAME"), "utf8")).toBe("white.pasadenaworks.com\n");
    expect(existsSync(join(out, ".nojekyll"))).toBe(true);
    const config = readFileSync(join(out, "_review", "config.js"), "utf8");
    expect(config).toContain('"site":"white"');
    expect(config).toContain('"api":"https://worker.example"');
    expect(config).toContain('"logUrl":"/_review/comments.html"');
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

describe("registryProblems", () => {
  it("accepts the repository's own registry", () => {
    const reg = JSON.parse(readFileSync(new URL("../review/registry.json", import.meta.url), "utf8"));
    expect(registryProblems(reg)).toEqual([]);
  });

  it("accepts every kind of item the Review tab supports", () => {
    expect(registryProblems({
      ...emptyRegistry,
      items: [
        { kind: "questions", title: "Questions for Therese", href: "/questions/", total: 12 },
        { kind: "wording", title: "New homepage headline", href: "/" },
        { kind: "images", title: "Logo options", href: "/logo-options/" },
        { kind: "draft", title: "Contact page", href: "/contact/" },
        { kind: "plan", title: "SEO plan", href: "/_review/seo-plan.html" },
      ],
      reviewOnlyRoutes: ["/questions/", "/logo-options/"],
      proposalStrings: ["A headline long enough to search for"],
    })).toEqual([]);
  });

  it("rejects entries that would break the tab or slip past the leak guard", () => {
    const problems = registryProblems({
      notes: [""],
      items: [
        { kind: "blog", title: "x", href: "/x/" },
        { kind: "draft", title: "", href: "https://evil.example/" },
        { kind: "questions", title: "Q", href: "/q/" },
      ],
      reviewOnlyRoutes: ["questions", "/Questions/"],
      proposalStrings: ["too short"],
    });
    // Bad kind; empty title; outside address; questions without a total; two
    // badly written routes; a too-short proposal; an empty note.
    expect(problems).toHaveLength(8);
  });

  it("rejects a registry missing a list", () => {
    expect(registryProblems({ items: [] })[0]).toMatch(/"notes" must be a list/);
  });
});
