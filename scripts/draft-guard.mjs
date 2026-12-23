/**
 * Production leak guard: fails the production deploy if anything meant only
 * for the review copy (white.pasadenaworks.com) is in the production build.
 *
 * The review copy is built from the same code as the production site, with
 * SITE_MODE=review. Everything review-only is supposed to check that switch
 * and stay out of the production build. This is the check that it did,
 * because a mistake here would publish unapproved drafts, proposed wording,
 * or the reviewers' comment tools on the real site.
 *
 * It fails on any of these in the production build:
 *  - any file under _review/ (the password screen, the draft banners, the calendar);
 *  - any reference to those files or their settings (/_review/, TW_REVIEW,
 *    TWReviewModel), to the retired green To do tab (data-review-tab, still
 *    checked in case an old copy comes back), to Nodding, to the
 *    old comment service, or to the review copy's address;
 *  - a "to confirm" highlight (data-review-gap, rvd-gap) or a raw
 *    open-question marker ([CONFIRM: ...] or [[Q3: ...]]);
 *  - a draft page's marker (data-review-draft), a status banner, the proposed
 *    menus or service links, the content calendar, or the approvals record;
 *  - any page listed in review/registry.json reviewOnlyRoutes (draft pages,
 *    the questions page), a link to one, or a sitemap entry for one;
 *  - any sentence listed in review/registry.json proposalStrings, in any of
 *    the forms the build writes text in (plain, HTML-escaped, JSON-escaped).
 *
 * Usage: node scripts/draft-guard.mjs [outDir]   (default: out)
 * Prints each leak and exits 1, or prints one line and exits 0.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Text that only review-copy files and markup contain. Name -> pattern. */
export const REVIEW_MARKERS = [
  ["review file reference (/_review/)", /\/_review\//],
  ["review settings (TW_REVIEW)", /\bTW_REVIEW\b/],
  ["review logic (TWReviewModel)", /\bTWReviewModel\b/],
  ["Review tab", /data-review-tab|id="rv-tab"|id="rv-panel"/],
  ['"to confirm" highlight', /data-review-gap/],
  ["open-question marker", /\[CONFIRM:/],
  ["feedback log listing", /\/comments\/all/],
  ["comment service address", /theresewhite-review\.jimmyc316\.workers\.dev/],
  ["review copy address", /white\.pasadenaworks\.com/],
  ["questions page answers", /questions-answers/],
  // The content program (2026-12-01): draft pages, status banners and Approve
  // buttons, the proposed menus and service links, the content calendar, and
  // "to confirm" markers in draft posts.
  ["draft page marker (data-review-draft)", /data-review-draft/],
  ["status banner", /data-review-banner/],
  ["proposed menu", /data-proposed-(?:menu|footer|link|badge)/],
  ['"to confirm" highlight style', /\brvd-gap\b/],
  ['raw "to confirm" marker', /\[\[Q\d+:/],
  ["content calendar", /calendar-data\.js|TW_CALENDAR/],
  ["approvals record", /\/approvals\?site=|TWApprovals|TWBanners/],
  // Nodding, the review tool, since 2026-12-21.
  ["Nodding (review tool)", /nodding\.pasadenaworks\.com|data-nodding/],
];

const TEXT_FILE = /\.(html?|xml|txt|json|js|mjs|css|md|webmanifest|svg|rsc)$/;

export function loadRegistry(file = join(ROOT, "review", "registry.json")) {
  const r = JSON.parse(readFileSync(file, "utf8"));
  return { reviewOnlyRoutes: r.reviewOnlyRoutes ?? [], proposalStrings: r.proposalStrings ?? [] };
}

const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Every way a sentence can appear in the built files. */
export function textForms(s) {
  const html = s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return [...new Set([
    s,
    html,
    html.replace(/'/g, "&#x27;"),
    html.replace(/'/g, "&#39;"),
    JSON.stringify(s).slice(1, -1),
  ])];
}

/** Patterns for a review-only page at /a/b/: its file, links to it, and sitemap entries. */
export function routePatterns(routes) {
  if (!routes.length) return null;
  const paths = routes.map(r => r.replace(/^\/|\/$/g, "")).map(escapeRe);
  const alt = paths.join("|");
  return {
    // out/questions/index.html, out/questions.html, and Next's data files for it.
    file: new RegExp(`^(?:${alt})(?:/index\\.html|\\.html|/index\\.txt|\\.txt|/__next\\.[^/]*)$`),
    // href="/questions/", href="https://.../questions#q3" — but not /questions-old/.
    link: new RegExp(`href=["']?(?:https?://[^"'\\s>]*)?/(?:${alt})(?=[/"'#?\\s>]|$)`),
    sitemap: new RegExp(`<loc>[^<]*/(?:${alt})(?=[/<?#])`),
  };
}

function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

/**
 * Every review-only thing found in a built site, as "file: what" lines.
 *
 * @param {string} outDir
 * @param {{ reviewOnlyRoutes: string[], proposalStrings: string[] }} [registry]
 * @returns {string[]}
 */
export function findLeaks(outDir, registry = loadRegistry()) {
  const routes = routePatterns(registry.reviewOnlyRoutes);
  const strings = registry.proposalStrings.map(s => ({ s, forms: textForms(s) }));
  const leaks = [];
  for (const file of walk(outDir)) {
    const rel = relative(outDir, file).split(sep).join("/");
    if (rel === "_review" || rel.startsWith("_review/")) {
      leaks.push(`${rel}: review-copy file`);
      continue;
    }
    if (routes && routes.file.test(rel)) {
      leaks.push(`${rel}: review-only page`);
      continue;
    }
    if (!TEXT_FILE.test(rel) && !rel.includes("__next.")) continue;
    const text = readFileSync(file, "utf8");
    for (const [what, re] of REVIEW_MARKERS) if (re.test(text)) leaks.push(`${rel}: ${what}`);
    if (routes && /\.html?$/.test(rel) && routes.link.test(text)) leaks.push(`${rel}: link to a review-only page`);
    if (routes && /sitemap[^/]*\.xml$/.test(rel) && routes.sitemap.test(text)) leaks.push(`${rel}: review-only page in the sitemap`);
    const hit = strings.find(({ forms }) => forms.some(f => text.includes(f)));
    if (hit) leaks.push(`${rel}: proposed wording ("${hit.s.slice(0, 40)}${hit.s.length > 40 ? "…" : ""}")`);
  }
  return leaks;
}

function main() {
  const outDir = process.argv[2] ?? "out";
  const leaks = findLeaks(outDir);
  if (leaks.length) {
    console.error("::error::Review-copy content is in the production build. The deploy is stopped so it can't go live:");
    for (const l of leaks.slice(0, 50)) console.error(`  ${l}`);
    if (leaks.length > 50) console.error(`  …and ${leaks.length - 50} more`);
    process.exit(1);
  }
  console.log(`No review-copy content in ${outDir}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
