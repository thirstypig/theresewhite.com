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
  // The content program (2026-12-01): status banners and Approve buttons,
  // the proposed menus and service links, and the content calendar.
  "program/approvals.js",
  "program/proposals.js",
  "program/calendar.html",
  "program/calendar.js",
];

const KINDS = ["questions", "plan", "wording", "images", "draft", "blog", "linkedin", "reference"];
/**
 * Sites a "reference" item (something reviewed earlier, kept for later) may
 * link to besides the review copy itself. Any other outside address is refused,
 * so a typo or a pasted link can't send reviewers somewhere unexpected.
 */
export const REFERENCE_HOSTS = ["theresewhite.bahtzang.com", "book.theresewhite.com", "calculator.theresewhite.com"];

function isReferenceUrl(href) {
  try {
    const u = new URL(href);
    return u.protocol === "https:" && REFERENCE_HOSTS.includes(u.hostname);
  } catch {
    return false;
  }
}
/** Kinds that will be published, so they carry an id and an approval status. */
export const CONTENT_KINDS = ["draft", "blog", "linkedin"];
const STATUSES = ["needs-review", "approved", "posted"];
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** LinkedIn's limit for a post. */
export const LINKEDIN_MAX = 3000;
/** The one draft page that replaces an existing production page instead of adding a new one. */
const REPLACES_PRODUCTION_PAGE = ["/services/"];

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
    const local = typeof item?.href === "string" && item.href.startsWith("/") && !item.href.startsWith("//");
    if (item?.kind === "reference") {
      if (!local && !isReferenceUrl(item?.href)) {
        problems.push(`${where}: a reference href must start with a single "/" or be an https address on ${REFERENCE_HOSTS.join(", ")}.`);
      }
    } else if (!local) {
      problems.push(`${where}: href must be an address on the review copy, starting with a single "/".`);
    }
    if (item?.kind === "questions" && !(Number.isInteger(item.total) && item.total > 0)) {
      problems.push(`${where}: a questions item needs total, the number of questions.`);
    }
    if (CONTENT_KINDS.includes(item?.kind)) {
      if (typeof item.id !== "string" || item.id.length > 60 || !ID_RE.test(item.id)) {
        problems.push(`${where}: needs an id of lowercase words joined by hyphens (up to 60 characters).`);
      }
      if (!STATUSES.includes(item.status)) problems.push(`${where}: status must be one of ${STATUSES.join(", ")}.`);
      if (item.kind !== "draft" && !/^\d{4}-\d{2}-\d{2}$/.test(item.plannedDate ?? "")) {
        problems.push(`${where}: a ${item.kind} post needs plannedDate, written YYYY-MM-DD.`);
      }
      // A draft page or blog post that isn't listed as review-only could
      // reach production without the leak guard noticing.
      if ((item.kind === "draft" || item.kind === "blog") && !REPLACES_PRODUCTION_PAGE.includes(item.href)
          && !(registry.reviewOnlyRoutes ?? []).includes(item.href)) {
        problems.push(`${where}: ${item.href} must be listed in reviewOnlyRoutes, so the production leak guard checks for it.`);
      }
    }
  });
  const ids = registry.items.filter(i => CONTENT_KINDS.includes(i?.kind)).map(i => i.id);
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) {
    problems.push(`review/registry.json: the id "${id}" is used twice, so approving one would approve both.`);
  }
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

/** Front matter "key: value" lines (values may be quoted) and the body after it. */
function parseFrontMatter(text) {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text.replace(/\r\n/g, "\n"));
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split("\n")) {
    const kv = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith('"') && v.endsWith('"')) v = JSON.parse(v);
    else if (/^\d+$/.test(v)) v = Number(v);
    data[kv[1]] = v;
  }
  return { data, body: m[2].trim() };
}

/** The text as it would be posted: "to confirm" markers [[Q3: words]] become their words. */
export function plainPostText(text) {
  return String(text).replace(/\[\[Q\d+:\s*([^\]]+?)\]\]/g, "$1");
}

/**
 * The LinkedIn drafts in review/program/linkedin/*.md, oldest planned first.
 * Each file has front matter (id, angle, title, plannedDate) and the post
 * text, which may hold "to confirm" markers.
 *
 * @param {string} dir
 */
export function readLinkedInPosts(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter(f => f.endsWith(".md"))
    .map(f => {
      const { data, body } = parseFrontMatter(readFileSync(join(dir, f), "utf8"));
      return { file: f, id: data.id, angle: data.angle, title: data.title, plannedDate: data.plannedDate, text: body };
    })
    .sort((a, b) => String(a.plannedDate).localeCompare(String(b.plannedDate)));
}

/** The blog drafts' front matter in content/posts-drafts, for the calendar. */
function readBlogDrafts(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter(f => f.endsWith(".md"))
    .map(f => {
      const { data } = parseFrontMatter(readFileSync(join(dir, f), "utf8"));
      return { slug: f.replace(/\.md$/, ""), id: data.reviewId, title: data.title, excerpt: data.excerpt };
    });
}

/**
 * Problems with the LinkedIn drafts against the registry: every linkedin item
 * needs a matching file (same id, same planned date) and every file a
 * registry item, and no post may run past LinkedIn's limit once its markers
 * are replaced by their words.
 *
 * @param {any[]} items
 * @param {ReturnType<typeof readLinkedInPosts>} posts
 * @returns {string[]}
 */
export function linkedInProblems(items, posts) {
  const problems = [];
  const listed = items.filter(i => i?.kind === "linkedin");
  for (const item of listed) {
    const post = posts.find(p => p.id === item.id);
    if (!post) problems.push(`review/registry.json: LinkedIn item "${item.id}" has no file in review/program/linkedin/.`);
    else if (post.plannedDate !== item.plannedDate) {
      problems.push(`review/program/linkedin/${post.file}: plannedDate ${post.plannedDate} differs from the registry's ${item.plannedDate}.`);
    }
  }
  for (const post of posts) {
    if (!listed.some(i => i.id === post.id)) problems.push(`review/program/linkedin/${post.file}: not listed in review/registry.json items.`);
    const n = plainPostText(post.text).length;
    if (n > LINKEDIN_MAX) problems.push(`review/program/linkedin/${post.file}: ${n} characters, over LinkedIn's ${LINKEDIN_MAX}.`);
  }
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
 * Adds a version to every review script address in the built pages
 * ("/_review/gate.js" becomes "/_review/gate.js?v=<stamp>"). GitHub Pages
 * tells browsers to keep each file for 10 minutes, so without this a reviewer
 * who comes back right after a rebuild can get new pages with old scripts,
 * and the Approve buttons break until the old copies expire (seen
 * 2026-12-01). Returns how many pages it changed.
 *
 * @param {string} outDir
 * @param {string} stamp
 * @returns {number}
 */
export function stampReviewScripts(outDir, stamp) {
  if (!/^[0-9a-z]{1,40}$/.test(stamp)) throw new Error(`Bad script version "${stamp}": use letters and digits only.`);
  let changed = 0;
  for (const file of walk(outDir)) {
    if (!file.endsWith(".html")) continue;
    const html = readFileSync(file, "utf8");
    const next = html.replace(/(src="\/_review\/[a-z0-9-]+\.js)"/g, `$1?v=${stamp}"`);
    if (next !== html) { writeFileSync(file, next); changed++; }
  }
  return changed;
}

/**
 * Adds the review files to a finished review build. Returns a list of
 * problems; empty means out/ is ready to publish.
 *
 * @param {string} outDir
 * @param {{ reviewDir?: string, api?: string, draftsDir?: string, stamp?: string }} [options]
 * @returns {string[]}
 */
export function assembleReviewSite(outDir, { reviewDir = join(ROOT, "review"), api = REVIEW_API, draftsDir = join(ROOT, "content", "posts-drafts"), stamp = Date.now().toString(36) } = {}) {
  if (!existsSync(join(outDir, "index.html"))) return [`${outDir}/index.html is missing. Run the review build first.`];

  const { hash } = JSON.parse(readFileSync(join(reviewDir, "site", "passphrase.json"), "utf8"));
  if (!/^[0-9a-f]{64}$/.test(hash ?? "")) return ["review/site/passphrase.json: hash is not a SHA-256 hash."];
  const registry = JSON.parse(readFileSync(join(reviewDir, "registry.json"), "utf8"));
  const linkedIn = readLinkedInPosts(join(reviewDir, "program", "linkedin"));
  const problems = [...registryProblems(registry), ...unguardedPages(outDir)];
  if (!problems.length) problems.push(...linkedInProblems(registry.items, linkedIn));
  if (problems.length) return problems;

  const dest = join(outDir, "_review");
  mkdirSync(dest, { recursive: true });
  for (const file of REVIEW_FILES) cpSync(join(reviewDir, file), join(dest, file.split("/").pop()));

  const config = {
    hash,
    api,
    site: REVIEW_SITE,
    logUrl: LOG_URL,
    calendarUrl: "/_review/calendar.html",
    registry: { notes: registry.notes, items: registry.items },
  };
  // "<" escaped so nothing in the registry can close a script tag.
  writeFileSync(join(dest, "config.js"), `window.TW_REVIEW=${JSON.stringify(config).replace(/</g, "\\u003c")};\n`);

  // The content calendar's posts: LinkedIn drafts in full, blog drafts by title.
  const calendar = {
    linkedin: linkedIn.map(({ id, angle, title, plannedDate, text }) => ({ id, angle, title, plannedDate, text })),
    blog: readBlogDrafts(draftsDir),
    linkedinMax: LINKEDIN_MAX,
  };
  writeFileSync(join(dest, "calendar-data.js"), `window.TW_CALENDAR=${JSON.stringify(calendar).replace(/</g, "\\u003c")};\n`);
  stampReviewScripts(outDir, stamp);
  writeFileSync(join(outDir, "CNAME"), `${REVIEW_HOST}\n`);
  writeFileSync(join(outDir, ".nojekyll"), "");
  return [];
}

function main() {
  const outDir = process.argv[2] ?? "out";
  // The commit being published, so every rebuild gets fresh script addresses.
  const stamp = (process.env.GITHUB_SHA ?? "").slice(0, 12) || Date.now().toString(36);
  const problems = assembleReviewSite(outDir, { api: (process.env.REVIEW_API ?? "").trim() || REVIEW_API, stamp });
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
