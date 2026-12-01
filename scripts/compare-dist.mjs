/**
 * Proves a change left the production site untouched: compares two builds
 * byte for byte and lists every file that differs.
 *
 * Next.js stamps a random build number on every build (a folder name under
 * out/_next/ that also appears inside many files), so two builds of the very
 * same code differ in about two thirds of their files. On 2026-12-01 two
 * builds of main differed in 231 of 358 files, and in none once that number
 * was set aside. So this replaces each build's number with BUILD_ID, in file
 * names and in file contents, before comparing. Nothing else is ignored: any
 * other difference is a real change to what would be published.
 *
 * Usage: node scripts/compare-dist.mjs <mainOut> <branchOut>
 * Prints "identical" and exits 0, or lists the differences and exits 1.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const NOT_BUILD_IDS = new Set(["chunks", "media", "css"]);

/**
 * The build number Next.js gave this build: the one folder under
 * _next/static/ that isn't chunks, media or css. Null if there is none.
 *
 * @param {string} outDir
 * @returns {string | null}
 */
export function buildId(outDir) {
  let names;
  try { names = readdirSync(join(outDir, "_next", "static")); } catch { return null; }
  const ids = names.filter(n => !NOT_BUILD_IDS.has(n));
  return ids.length === 1 ? ids[0] : null;
}

function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

/**
 * Every file in a build, keyed by its path with the build number replaced,
 * valued by its bytes with the build number replaced.
 *
 * @param {string} outDir
 * @returns {Map<string, Buffer>}
 */
export function normalizedFiles(outDir) {
  const id = buildId(outDir);
  const swap = (/** @type {Buffer} */ buf) => {
    if (!id) return buf;
    const needle = Buffer.from(id);
    const parts = [];
    let from = 0;
    let at;
    while ((at = buf.indexOf(needle, from)) !== -1) {
      parts.push(buf.subarray(from, at), Buffer.from("BUILD_ID"));
      from = at + needle.length;
    }
    parts.push(buf.subarray(from));
    return Buffer.concat(parts);
  };
  const files = new Map();
  for (const file of walk(outDir)) {
    const rel = relative(outDir, file).split(sep).join("/");
    // Finder drops these into any folder you open on a Mac. The build never
    // makes them and the deploy runs on a fresh machine, so they never publish.
    if (rel.split("/").pop() === ".DS_Store") continue;
    files.set(id ? rel.split(id).join("BUILD_ID") : rel, swap(readFileSync(file)));
  }
  return files;
}

/**
 * Differences between two builds, ignoring only the build number.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ total: number, onlyInA: string[], onlyInB: string[], changed: string[] }}
 */
export function compareBuilds(a, b) {
  const fa = normalizedFiles(a);
  const fb = normalizedFiles(b);
  const onlyInA = [...fa.keys()].filter(k => !fb.has(k)).sort();
  const onlyInB = [...fb.keys()].filter(k => !fa.has(k)).sort();
  const changed = [...fa.keys()].filter(k => fb.has(k) && !fa.get(k).equals(fb.get(k))).sort();
  return { total: fa.size, onlyInA, onlyInB, changed };
}

function main() {
  const [a, b] = process.argv.slice(2);
  if (!a || !b) {
    console.error("Usage: node scripts/compare-dist.mjs <mainOut> <branchOut>");
    process.exit(64);
  }
  const { total, onlyInA, onlyInB, changed } = compareBuilds(a, b);
  if (!onlyInA.length && !onlyInB.length && !changed.length) {
    console.log(`identical: all ${total} files match byte for byte (build number ignored: ${buildId(a)} vs ${buildId(b)})`);
    return;
  }
  console.error(`DIFFERENT: ${changed.length} changed, ${onlyInA.length} only in ${a}, ${onlyInB.length} only in ${b}`);
  for (const f of changed.slice(0, 40)) console.error(`  changed  ${f}`);
  for (const f of onlyInA.slice(0, 20)) console.error(`  missing  ${f}`);
  for (const f of onlyInB.slice(0, 20)) console.error(`  added    ${f}`);
  process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
