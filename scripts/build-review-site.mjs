/**
 * Finishes the review copy (white.pasadenaworks.com) after
 * `SITE_MODE=review npm run build`.
 *
 * The review build's pages already carry the script tags for the password
 * screen and the two tabs (src/app/layout.tsx adds them only when REVIEW is
 * on). This script adds the files those tags load, which live in review/ and
 * never in public/, so the production build cannot pick them up:
 *
 *  - out/_review/config.js: the password's scrambled copy
 *    (review/site/passphrase.json), the comment service's address, and what
 *    the Review tab lists (review/registry.json).
 *  - out/_review/gate.js, overlay.js: the password screen and the purple
 *    Feedback tab, shared with the book and calculator pages.
 *  - out/_review/model.js, review-tab.js: shared logic and the green Review tab.
 *  - out/_review/comments.html, comments-log.js: the feedback log.
 *  - out/CNAME: tells GitHub Pages this copy answers for white.pasadenaworks.com.
 *  - out/.nojekyll: the review repository publishes from a branch, and a
 *    branch publish runs Jekyll, which silently drops every folder starting
 *    with an underscore. Without this file _next and _review vanish and the
 *    copy loads as unstyled text with no password screen.
 *
 * It refuses to finish if any page lacks the password screen or the noindex
 * tag, which means the build was not run with SITE_MODE=review.
 *
 * Usage: node scripts/build-review-site.mjs [outDir]   (default: out)
 */

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { REVIEW_API } from "./build-calculator-site.mjs";

export const REVIEW_HOST = "white.pasadenaworks.com";
/** The first part of every comment thread on the review copy: "white:en:about". */
export const REVIEW_SITE = "white";
export const LOG_URL = "/_review/comments.html";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Copied from review/ into out/_review/, under the same file name. */
export const REVIEW_FILES = [
  "gate.js",
  "overlay.js",
  "site/model.js",
  "site/review-tab.js",
  "site/comments.html",
  "site/comments-log.js",
];

const KINDS = ["questions", "wording", "images", "draft", "plan"];

/**
 * Problems with review/registry.json, or an empty list. A bad entry would
 * either break the Review tab or slip past the production leak guard.
 *
 * @param {any} registry
 * @returns {string[]}
 */
export function registryProblems(registry) {
  const problems = [];
  if (!registry || typeof registry !== "object") return ["review/registry.json is not a JSON object."];
  for (const key of ["notes", "items", "reviewOnlyRoutes", "proposalStrings"]) {
    if (!Array.isArray(registry[key])) problems.push(`review/registry.json: "${key}" must be a list.`);
  }
  if (problems.length) return problems;
  registry.items.forEach((item, i) => {
    const where = `review/registry.json items[${i}]`;
    if (!KINDS.includes(item?.kind)) problems.push(`${where}: kind must be one of ${KINDS.join(", ")}.`);
    if (typeof item?.title !== "string" || !item.title.trim()) problems.push(`${where}: needs a title.`);
    if (typeof item?.href !== "string" || !item.href.startsWith("/") || item.href.startsWith("//")) {
      problems.push(`${where}: href must be an address on the review copy, starting with a single "/".`);
    }
    if (item?.kind === "questions" && !(Number.isInteger(item.total) && item.total > 0)) {
      problems.push(`${where}: a questions item needs total, the number of questions.`);
    }
  });
  registry.reviewOnlyRoutes.forEach((route, i) => {
    if (typeof route !== "string" || !/^\/[a-z0-9-]+(\/[a-z0-9-]+)*\/$/.test(route)) {
      problems.push(`review/registry.json reviewOnlyRoutes[${i}]: write it like "/questions/" (lowercase, slashes at both ends).`);
    }
  });
  registry.proposalStrings.forEach((s, i) => {
    if (typeof s !== "string" || s.trim().length < 16) {
      problems.push(`review/registry.json proposalStrings[${i}]: needs at least 16 characters, or the leak guard can't search for it safely.`);
    }
  });
  registry.notes.forEach((n, i) => {
    if (typeof n !== "string" || !n.trim()) problems.push(`review/registry.json notes[${i}]: must be a sentence.`);
  });
  return problems;
}

/** @param {string} dir */
function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

/**
 * Pages that would be published without the password screen or with search
 * indexing allowed: proof the build was not a review build.
 *
 * @param {string} outDir
 * @returns {string[]}
 */
export function unguardedPages(outDir) {
  const problems = [];
  for (const file of walk(outDir)) {
    const rel = relative(outDir, file).split(sep).join("/");
    if (!rel.endsWith(".html") || rel.startsWith("_review/")) continue;
    const html = readFileSync(file, "utf8");
    if (!html.includes('src="/_review/gate.js"')) problems.push(`${rel}: no password screen`);
    if (!/<meta name="robots" content="noindex/.test(html)) problems.push(`${rel}: no noindex tag`);
  }
  return problems;
}

/**
 * Adds the review files to a finished review build. Returns a list of
 * problems; empty means out/ is ready to publish.
 *
 * @param {string} outDir
 * @param {{ reviewDir?: string, api?: string }} [options]
 * @returns {string[]}
 */
export function assembleReviewSite(outDir, { reviewDir = join(ROOT, "review"), api = REVIEW_API } = {}) {
  if (!existsSync(join(outDir, "index.html"))) return [`${outDir}/index.html is missing. Run the review build first.`];

  const { hash } = JSON.parse(readFileSync(join(reviewDir, "site", "passphrase.json"), "utf8"));
  if (!/^[0-9a-f]{64}$/.test(hash ?? "")) return ["review/site/passphrase.json: hash is not a SHA-256 hash."];
  const registry = JSON.parse(readFileSync(join(reviewDir, "registry.json"), "utf8"));
  const problems = [...registryProblems(registry), ...unguardedPages(outDir)];
  if (problems.length) return problems;

  const dest = join(outDir, "_review");
  mkdirSync(dest, { recursive: true });
  for (const file of REVIEW_FILES) cpSync(join(reviewDir, file), join(dest, file.split("/").pop()));

  const config = {
    hash,
    api,
    site: REVIEW_SITE,
    logUrl: LOG_URL,
    registry: { notes: registry.notes, items: registry.items },
  };
  // "<" escaped so nothing in the registry can close a script tag.
  writeFileSync(join(dest, "config.js"), `window.TW_REVIEW=${JSON.stringify(config).replace(/</g, "\\u003c")};\n`);
  writeFileSync(join(outDir, "CNAME"), `${REVIEW_HOST}\n`);
  writeFileSync(join(outDir, ".nojekyll"), "");
  return [];
}

function main() {
  const outDir = process.argv[2] ?? "out";
  const problems = assembleReviewSite(outDir, { api: (process.env.REVIEW_API ?? "").trim() || REVIEW_API });
  if (problems.length) {
    console.error("::error::The review copy is not ready to publish:");
    for (const p of problems.slice(0, 40)) console.error(`  ${p}`);
    if (problems.length > 40) console.error(`  …and ${problems.length - 40} more`);
    process.exit(1);
  }
  console.log(`Review copy assembled in ${outDir} for https://${REVIEW_HOST}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
