import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { buildId, compareBuilds } from "./compare-dist.mjs";

/**
 * The check that a review-copy change left the production site untouched.
 * It must ignore Next's random build number and nothing else.
 */

const dirs: string[] = [];
afterEach(() => { while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true }); });

function build(id: string, files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "dist-"));
  dirs.push(root);
  const all = {
    [`_next/static/${id}/_buildManifest.js`]: `self.__BUILD_MANIFEST={id:"${id}"}`,
    "_next/static/chunks/app.js": "app",
    [`_next/${id}/data.txt`]: "data",
    ...files,
  };
  for (const [rel, text] of Object.entries(all)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return root;
}

describe("compare-dist", () => {
  it("finds the build number", () => {
    expect(buildId(build("abc123", {}))).toBe("abc123");
  });

  it("calls two builds identical when only the build number differs", () => {
    const a = build("AAA111", { "index.html": `<script>b="AAA111"</script>` });
    const b = build("BBB222", { "index.html": `<script>b="BBB222"</script>` });
    const r = compareBuilds(a, b);
    expect(r).toMatchObject({ onlyInA: [], onlyInB: [], changed: [] });
    expect(r.total).toBe(4);
  });

  it("reports any other change, however small", () => {
    const a = build("AAA111", { "index.html": "<p>Hello</p>" });
    const b = build("BBB222", { "index.html": "<p>Hello.</p>" });
    expect(compareBuilds(a, b).changed).toEqual(["index.html"]);
  });

  it("reports pages added or removed", () => {
    const a = build("AAA111", { "index.html": "x", "old/index.html": "x" });
    const b = build("BBB222", { "index.html": "x", "_review/gate.js": "x" });
    const r = compareBuilds(a, b);
    expect(r.onlyInA).toEqual(["old/index.html"]);
    expect(r.onlyInB).toEqual(["_review/gate.js"]);
  });

  it("ignores the Finder's .DS_Store files", () => {
    const a = build("AAA111", { "index.html": "x", ".DS_Store": "junk" });
    const b = build("BBB222", { "index.html": "x" });
    expect(compareBuilds(a, b)).toMatchObject({ onlyInA: [], onlyInB: [], changed: [] });
  });
});
