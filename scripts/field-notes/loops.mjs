/**
 * The Loops half of the monthly Field Notes draft job (draft.sh).
 *
 * Claude writes the issue; this script does everything that touches Loops,
 * so the rules about what may happen there live in code, not in a prompt:
 *
 *   node loops.mjs context <ISSUE_DATE>
 *       Prints JSON for Claude: the next issue number, every blog post
 *       already featured in an earlier issue, the latest issue's email (as
 *       the model to follow), and whether a draft for ISSUE_DATE exists.
 *
 *   node loops.mjs check <ISSUE_DATE> <answer.txt>
 *       Dry run: takes and checks the draft as "create" does, saves nothing.
 *
 *   node loops.mjs create <ISSUE_DATE> <answer.txt>
 *       Takes the draft from Claude's answer (its last ```json block),
 *       checks it, and saves it as a NEW draft campaign addressed to the Field
 *       Notes list, then sends a test copy to James. It never schedules or
 *       sends a campaign: no request it makes carries a "scheduling" field,
 *       and Loops only sends a draft campaign when someone clicks Send.
 *
 * Needs LOOPS_API_KEY (draft.sh reads it from the Mac's Keychain item
 * "loops-api-key"; create the key in Loops → Settings → API).
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const API = "https://app.loops.so/api/v1";
/** The public "Field Notes" mailing list in Therese's Loops team. */
export const FIELD_NOTES_LIST = "cmx6dfd911ka70k3seizsfn61";
/** Where test copies go. */
export const TEST_ADDRESS = "jimmyc316@gmail.com";
export const SENDER = {
  fromName: "Therese White",
  fromEmail: "therese",
  replyToEmail: "therese@theresewhite.com",
};
/** Loops' limit for an email body. */
export const MAX_LMX = 100_000;

/** Issue campaigns are named "Field Notes #<n> (<date>): <hook>" (issue #1 predates the date). */
const ISSUE_NAME = /^Field Notes #(\d+)\b/;

/** Every theresewhite.com blog post linked from an email body, each once. */
export function postLinks(lmx) {
  const found = String(lmx ?? "").match(/https:\/\/www\.theresewhite\.com\/post\/[a-z0-9-]+/g) ?? [];
  return [...new Set(found)];
}

/** The next issue number after the highest one already in Loops (1 if none). */
export function nextIssueNumber(names) {
  const nums = names.map((n) => ISSUE_NAME.exec(n)?.[1]).filter(Boolean).map(Number);
  return nums.length ? Math.max(...nums) + 1 : 1;
}

/** The campaign name for an issue. */
export function campaignName(number, issueDate, subject) {
  const hook = String(subject).replace(/^Therese's Field Notes:\s*/i, "").trim();
  return `Field Notes #${number} (${issueDate}): ${hook}`.slice(0, 200);
}

/**
 * Problems with Claude's draft, or [] if it can be saved. Each rule stops a
 * draft that would look broken or wrong in someone's inbox.
 */
export function draftProblems(draft) {
  const problems = [];
  if (!draft || typeof draft !== "object") return ["The draft is not a JSON object."];
  const { subject, previewText, lmx } = draft;
  if (typeof subject !== "string" || !subject.startsWith("Therese's Field Notes: ")) {
    problems.push('The subject must start with "Therese\'s Field Notes: ".');
  } else if (subject.length > 120) problems.push("The subject is longer than 120 characters.");
  if (typeof previewText !== "string" || !previewText.trim()) problems.push("The preview text is empty.");
  else if (previewText.length > 140) problems.push("The preview text is longer than 140 characters.");
  if (typeof lmx !== "string" || !lmx.trimStart().startsWith("<Style")) {
    problems.push("The email body must start with the <Style /> tag, like the earlier issues.");
  } else {
    if (lmx.length > MAX_LMX) problems.push("The email body is over Loops' 100 KB limit.");
    if (lmx.includes("{{")) problems.push("The email body uses Kit's {{ }} placeholders; Loops uses {contact.firstName}.");
    if (/Triple Take Tuesdays/i.test(lmx)) problems.push('The email body uses the retired name "Triple Take Tuesdays".');
    if (!lmx.includes("THERESE'S FIELD NOTES")) problems.push("The email body is missing the Field Notes header label.");
  }
  return problems;
}

/**
 * Claude's draft from its whole answer: the last ```json fenced block, parsed.
 * Returns null if there is none or it isn't valid JSON.
 */
export function extractDraft(text) {
  const blocks = [...String(text ?? "").matchAll(/```json\s*([\s\S]*?)```/g)];
  if (!blocks.length) return null;
  try {
    return JSON.parse(blocks[blocks.length - 1][1]);
  } catch {
    return null;
  }
}

/** The request body that creates the draft campaign. Deliberately has no "scheduling". */
export function campaignBody(name) {
  return { name, mailingListId: FIELD_NOTES_LIST };
}

/** The request body that fills in the campaign's email. */
export function emailBody(draft, expectedRevisionId) {
  return {
    expectedRevisionId,
    subject: draft.subject,
    previewText: draft.previewText,
    ...SENDER,
    emailFormat: "styled",
    contactPropertiesFallbacks: { firstName: "there" },
    lmx: draft.lmx,
  };
}

async function call(fetchImpl, key, method, path, body) {
  const res = await fetchImpl(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Loops answered ${res.status} for ${method} ${path}: ${data.message ?? ""}`);
  return data;
}

async function allCampaigns(fetchImpl, key) {
  const out = [];
  let cursor = "";
  do {
    const page = await call(fetchImpl, key, "GET", `/campaigns?perPage=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
    out.push(...(page.data ?? []));
    cursor = page.pagination?.nextCursor ?? "";
  } while (cursor);
  return out;
}

export async function context(issueDate, { fetchImpl = fetch, key }) {
  const issues = (await allCampaigns(fetchImpl, key)).filter((c) => ISSUE_NAME.test(c.name ?? ""));
  const covered = new Set();
  let latest = null;
  for (const c of issues) {
    if (!c.emailMessageId) continue;
    const email = await call(fetchImpl, key, "GET", `/email-messages/${c.emailMessageId}`);
    for (const link of postLinks(email.lmx)) covered.add(link);
    if (!latest || c.createdAt > latest.createdAt) latest = { createdAt: c.createdAt, name: c.name, subject: email.subject, lmx: email.lmx };
  }
  const existing = issues.find((c) => (c.name ?? "").includes(`(${issueDate})`));
  return {
    issueDate,
    nextIssueNumber: nextIssueNumber(issues.map((c) => c.name ?? "")),
    coveredPosts: [...covered],
    latestIssue: latest,
    existingDraft: existing ? { id: existing.id, name: existing.name, url: existing.url } : null,
  };
}

export async function create(issueDate, draft, { fetchImpl = fetch, key }) {
  const problems = draftProblems(draft);
  if (problems.length) throw new Error(`The draft can't be saved: ${problems.join(" ")}`);
  const ctx = await context(issueDate, { fetchImpl, key });
  if (ctx.existingDraft) return `ALREADY DRAFTED: ${ctx.existingDraft.name} | ${ctx.existingDraft.url}`;
  const campaign = await call(fetchImpl, key, "POST", "/campaigns", campaignBody(campaignName(ctx.nextIssueNumber, issueDate, draft.subject)));
  await call(fetchImpl, key, "POST", `/email-messages/${campaign.emailMessageId}`, emailBody(draft, campaign.emailMessageContentRevisionId));
  await call(fetchImpl, key, "POST", `/email-messages/${campaign.emailMessageId}/preview`, {
    emails: [TEST_ADDRESS],
    contactProperties: { firstName: "Jimmy" },
  });
  return `DRAFTED: ${campaign.name} | test sent to ${TEST_ADDRESS} | ${campaign.url}`;
}

async function main(argv, env) {
  const [cmd, issueDate, file] = argv;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issueDate ?? "")) throw new Error("Usage: loops.mjs context|check|create YYYY-MM-DD [answer.txt]");
  const key = env.LOOPS_API_KEY;
  if (!key && cmd !== "check") throw new Error('No LOOPS_API_KEY. Save one in the Keychain as "loops-api-key".');
  if (cmd === "context") return JSON.stringify(await context(issueDate, { key }), null, 2);
  if (cmd === "check" && file) {
    const draft = extractDraft(readFileSync(file, "utf8"));
    if (!draft) throw new Error("Claude's answer had no ```json draft block.");
    const problems = draftProblems(draft);
    if (problems.length) throw new Error(`The draft can't be saved: ${problems.join(" ")}`);
    return `DRY RUN: ${draft.subject} | ${Number(draft.newPosts) || 0} new posts | nothing saved`;
  }
  if (cmd === "create" && file) {
    const draft = extractDraft(readFileSync(file, "utf8"));
    if (!draft) throw new Error("Claude's answer had no ```json draft block.");
    return create(issueDate, draft, { key });
  }
  throw new Error("Usage: loops.mjs context|check|create YYYY-MM-DD [answer.txt]");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2), process.env)
    .then((out) => console.log(out))
    .catch((e) => { console.log(`FAILED: ${e.message}`); process.exit(1); });
}
