/**
 * Lists the review copy's comments (white.pasadenaworks.com) and marks them
 * addressed, through the theresewhite-review Worker (workers/review/).
 *
 *   node scripts/review-comments.mjs list          open comments: page, date, id, text
 *   node scripts/review-comments.mjs list --all    every comment, addressed ones too
 *   node scripts/review-comments.mjs resolve <thread> <id> [--note "What we changed"]
 *   node scripts/review-comments.mjs reopen <thread> <id>
 *
 * Approvals of draft pages, blog posts and LinkedIn posts (ids are in
 * review/registry.json):
 *   node scripts/review-comments.mjs approvals              what's approved or posted
 *   node scripts/review-comments.mjs posted <id>            after someone actually posts it
 *   node scripts/review-comments.mjs approve <id> <Therese|Bill>   record an approval given another way
 *   node scripts/review-comments.mjs unapprove <id>         back to "Not published — needs review"
 *
 * Answers to the questions on /questions/ that arrive by email or phone:
 *   node scripts/review-comments.mjs answer <number> "the answer"   e.g. answer 7 "Yes, those five are all."
 * It saves "[Q7] the answer" in the answers thread, as the page's answer form
 * does, so the Review tab's count and every Approve button see it. No token
 * needed. The newest answer to a question counts.
 *
 * Copy <thread> and <id> from `list`. Marking a comment addressed hides it and
 * its pin from the page, and the feedback log (/_review/comments.html) shows
 * it as "Addressed" with today's date. Nothing is ever deleted.
 *
 * resolve and reopen need the Worker's RESOLVE_TOKEN secret. The script reads
 * it from ~/.config/theresewhite/resolve-token (one line, nothing else), or
 * from the REVIEW_RESOLVE_TOKEN environment variable. Never put it in this
 * repository.
 */

import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const API = "https://theresewhite-review.jimmyc316.workers.dev";
/** The Worker only answers requests that say they come from the review copy. */
export const ORIGIN = "https://white.pasadenaworks.com";
export const SITE = "white";
export const TOKEN_FILE = join(homedir(), ".config", "theresewhite", "resolve-token");

export function parseArgs(argv) {
  const [cmd, ...rest] = argv;
  const flags = {};
  const pos = [];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--all") flags.all = true;
    else if (rest[i] === "--note") flags.note = rest[++i];
    else pos.push(rest[i]);
  }
  return { cmd, pos, flags };
}

/** "white:en:blog_my-post" -> "/blog/my-post/" */
export function pagePath(thread) {
  const page = String(thread).split(":")[2] || "";
  return !page || page === "home" ? "/" : `/${page.split("_").join("/")}/`;
}

/** One block per comment, open ones only unless `all`. Answers to the questions page are left out. */
export function formatList(comments, all = false) {
  return comments
    .filter(c => c.thread !== `${SITE}:en:questions-answers` && (all || !c.resolvedAt))
    .map(c => {
      const done = c.resolvedAt ? `[addressed ${c.resolvedAt.slice(0, 10)}] ` : "";
      const pin = typeof c.xPercent === "number" ? " (pinned)" : "";
      return `${done}${pagePath(c.thread)}  ${String(c.createdAt).slice(0, 16).replace("T", " ")}${pin}\n` +
        `    thread ${c.thread}  id ${c.id}\n    ${String(c.text).replace(/\n/g, "\n    ")}`;
    })
    .join("\n\n");
}

/**
 * The token from the environment, else the token file, else "".
 * @param {Record<string, string | undefined>} [env]
 * @param {string} [file]
 */
export function readToken(env = process.env, file = TOKEN_FILE) {
  if (env.REVIEW_RESOLVE_TOKEN?.trim()) return env.REVIEW_RESOLVE_TOKEN.trim();
  try { return readFileSync(file, "utf8").trim(); } catch { return ""; }
}

/**
 * @param {string[]} argv
 * @param {{ env?: Record<string, string | undefined>, fetchImpl?: typeof fetch, log?: (s: string) => void, tokenFile?: string }} [options]
 */
export async function main(argv, { env = process.env, fetchImpl = fetch, log = console.log, tokenFile = TOKEN_FILE } = {}) {
  const { cmd, pos, flags } = parseArgs(argv);
  if (cmd === "list") {
    const res = await fetchImpl(`${API}/comments/all?site=${SITE}`, { headers: { Origin: ORIGIN } });
    if (!res.ok) throw new Error(`The comment service answered ${res.status}.`);
    const { comments } = await res.json();
    log(formatList(comments ?? [], flags.all) || (flags.all ? "No comments yet." : "No open comments."));
    return;
  }
  if (cmd === "resolve" || cmd === "reopen") {
    const [thread, id] = pos;
    if (!thread || !id) throw new Error(`Usage: ${cmd} <thread> <id>${cmd === "resolve" ? ' [--note "..."]' : ""} (copy both from "list").`);
    const token = readToken(env, tokenFile);
    if (!token) throw new Error(`No token. Put the Worker's RESOLVE_TOKEN in ${tokenFile}, or set REVIEW_RESOLVE_TOKEN.`);
    const res = await fetchImpl(`${API}/comments/resolve`, {
      method: "POST",
      headers: { Origin: ORIGIN, "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ thread, id, ...(flags.note ? { note: flags.note } : {}), ...(cmd === "reopen" ? { reopen: true } : {}) }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`The comment service answered ${res.status}: ${body.error ?? ""}`);
    log(cmd === "resolve" ? `Addressed: ${body.comment.text}` : `Open again: ${body.comment.text}`);
    return;
  }
  if (cmd === "approvals") {
    const res = await fetchImpl(`${API}/approvals?site=${SITE}`, { headers: { Origin: ORIGIN } });
    if (!res.ok) throw new Error(`The comment service answered ${res.status}.`);
    const { approvals } = await res.json();
    log(formatApprovals(approvals ?? {}) || "Nothing approved yet.");
    return;
  }
  if (cmd === "posted" || cmd === "unapprove" || cmd === "approve") {
    const [id, who] = pos;
    if (!id || (cmd === "approve" && !who)) {
      throw new Error(`Usage: ${cmd} <id>${cmd === "approve" ? " <Therese|Bill>" : ""} (ids are in review/registry.json).`);
    }
    const token = readToken(env, tokenFile);
    if (!token) throw new Error(`No token. Put the Worker's RESOLVE_TOKEN in ${tokenFile}, or set REVIEW_RESOLVE_TOKEN.`);
    const status = cmd === "posted" ? "posted" : cmd === "approve" ? "approved" : "needs-review";
    const res = await fetchImpl(`${API}/approvals/set`, {
      method: "POST",
      headers: { Origin: ORIGIN, "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ site: SITE, id, status, ...(who ? { by: who } : {}) }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`The comment service answered ${res.status}: ${body.error ?? ""}`);
    log(status === "posted" ? `Posted: ${id}` : status === "approved" ? `Approved by ${who}: ${id}` : `Back to "needs review": ${id}`);
    return;
  }
  if (cmd === "answer") {
    const [n, ...words] = pos;
    const text = words.join(" ").trim();
    if (!/^[1-9]\d*$/.test(n ?? "") || !text) throw new Error('Usage: answer <question number> "the answer" (numbers are on /questions/).');
    const res = await fetchImpl(`${API}/comments`, {
      method: "POST",
      headers: { Origin: ORIGIN, "Content-Type": "application/json" },
      body: JSON.stringify({ thread: `${SITE}:en:questions-answers`, text: `[Q${n}] ${text}` }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`The comment service answered ${res.status}: ${body.error ?? ""}`);
    log(`Saved the answer to Q${n}.`);
    return;
  }
  throw new Error('Usage: list [--all] | resolve <thread> <id> [--note "..."] | reopen <thread> <id> | approvals | posted <id> | approve <id> <Therese|Bill> | unapprove <id> | answer <number> "the answer"');
}

/** One line per approval: id, status, who, when. Newest first. */
export function formatApprovals(approvals) {
  return Object.entries(approvals)
    .sort((a, b) => String(b[1].postedAt ?? b[1].at ?? "").localeCompare(String(a[1].postedAt ?? a[1].at ?? "")))
    .map(([id, r]) => `${id}  ${r.status}${r.by ? ` by ${r.by}` : ""}${r.at ? ` ${String(r.at).slice(0, 10)}` : ""}${r.postedAt ? `, posted ${String(r.postedAt).slice(0, 10)}` : ""}`)
    .join("\n");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
}
