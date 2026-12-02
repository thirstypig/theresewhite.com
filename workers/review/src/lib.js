// Validation for review comments. Kept apart from index.js because the
// Workers runtime accepts only handlers as named exports of the main module.

// "<site>:<lang>:<page>", lowercase slugs: book:en:home, calculator:en:home.
// On the review copy (white.pasadenaworks.com) the page part is the page's
// address with its folders joined by "_": "/blog/my-post/" is
// white:en:blog_my-post (review/site/model.js, threadFromPath).
const SLUG = "[a-z0-9]+(?:-[a-z0-9]+)*";
const PAGE = `${SLUG}(?:_${SLUG})*`;
export const THREAD_RE = new RegExp(`^${SLUG}:${SLUG}:${PAGE}$`);
export const SITE_RE = new RegExp(`^${SLUG}$`);
export const MAX_THREAD = 80;
export const MAX_TEXT = 2000;
export const MAX_BODY = 8192;
export const MAX_PER_THREAD = 500;
export const MAX_NOTE = 500;

export function validThread(t) {
  return typeof t === "string" && t.length <= MAX_THREAD && THREAD_RE.test(t);
}

/** The site part of a thread, for listing one site's comments: "white". */
export function validSite(s) {
  return typeof s === "string" && s.length <= 40 && SITE_RE.test(s);
}

/**
 * Compares the caller's token with the RESOLVE_TOKEN secret in constant time,
 * so response timing can't reveal how much of a guess was right. An unset
 * secret refuses everyone.
 */
export function tokenMatches(given, expected) {
  if (typeof given !== "string" || !given || typeof expected !== "string" || !expected) return false;
  const a = new TextEncoder().encode(given);
  const b = new TextEncoder().encode(expected);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

/**
 * Checks a request to mark a comment addressed (or open again).
 * Returns { thread, id, note, reopen } or { error }.
 */
export function parseResolve(body) {
  if (!body || typeof body !== "object") return { error: "Body must be a JSON object" };
  if (!validThread(body.thread)) return { error: "Invalid thread" };
  if (typeof body.id !== "string" || !body.id || body.id.length > 64) return { error: "Give the comment's id" };
  const note = typeof body.note === "string" ? body.note.trim().slice(0, MAX_NOTE) : "";
  return { thread: body.thread, id: body.id, note, reopen: body.reopen === true };
}

/** Marks one comment addressed (with today's time and an optional note), or open again. */
export function applyResolve(list, { id, note, reopen }, now) {
  const target = list.find(c => c && c.id === id);
  if (!target) return { error: "Comment not found" };
  if (reopen) {
    delete target.resolvedAt;
    delete target.resolvedNote;
  } else {
    target.resolvedAt = now;
    if (note) target.resolvedNote = note;
    else delete target.resolvedNote;
  }
  return { comment: target };
}

const pct = v => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 100;

// Returns { comment } or { error }. id and createdAt come from the caller so tests are deterministic.
export function parseComment(body, { id, createdAt }) {
  if (!body || typeof body !== "object") return { error: "Body must be a JSON object" };
  if (!validThread(body.thread)) return { error: "Invalid thread" };
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) return { error: "Comment is empty" };
  if (text.length > MAX_TEXT) return { error: `Comment is longer than ${MAX_TEXT} characters` };
  const hasX = body.xPercent !== undefined && body.xPercent !== null;
  const hasY = body.yPercent !== undefined && body.yPercent !== null;
  if (hasX !== hasY) return { error: "A pin needs both xPercent and yPercent" };
  const comment = { id, text, createdAt };
  if (hasX) {
    if (!pct(body.xPercent) || !pct(body.yPercent)) return { error: "Pin position must be 0–100" };
    comment.xPercent = Math.round(body.xPercent * 100) / 100;
    comment.yPercent = Math.round(body.yPercent * 100) / 100;
  }
  return { comment };
}

export const newestFirst = list => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

// ---------- approvals (review copy content: pages, blog posts, LinkedIn posts) ----------
//
// Stored under one KV key per site, "approvals/<site>", holding
// { "<content id>": { status, by, at, postedAt? } }. The "/" keeps the key
// outside THREAD_RE, so the comment routes can never read or overwrite it.

export const APPROVERS = ["Therese", "Bill"];
export const APPROVAL_STATUSES = ["needs-review", "approved", "posted"];
export const MAX_APPROVALS = 500;
const CONTENT_ID_RE = new RegExp(`^${SLUG}$`);

export function approvalsKey(site) {
  return `approvals/${site}`;
}

/** A content id from review/registry.json: lowercase words joined by hyphens, up to 60 characters. */
export function validContentId(id) {
  return typeof id === "string" && id.length <= 60 && CONTENT_ID_RE.test(id);
}

/**
 * Checks a reviewer's approval: { site, id, approver } with approver "Therese"
 * or "Bill". Returns { site, id, approver } or { error }.
 */
export function parseApproval(body) {
  if (!body || typeof body !== "object") return { error: "Body must be a JSON object" };
  if (!validSite(body.site)) return { error: "Invalid site" };
  if (!validContentId(body.id)) return { error: "Invalid content id" };
  if (!APPROVERS.includes(body.approver)) return { error: `Approver must be ${APPROVERS.join(" or ")}` };
  return { site: body.site, id: body.id, approver: body.approver };
}

/**
 * Records an approval. Something already marked posted stays posted:
 * approving it again can't undo that. Returns { record } or { error }.
 */
export function applyApproval(map, { id, approver }, now) {
  if (!map[id] && Object.keys(map).length >= MAX_APPROVALS) return { error: "Too many approvals stored" };
  if (map[id]?.status === "posted") return { record: map[id] };
  map[id] = { status: "approved", by: approver, at: now };
  return { record: map[id] };
}

/**
 * Checks an admin change, which needs RESOLVE_TOKEN: { site, id, status, by? }.
 * "needs-review" clears the record; "approved" needs by; "posted" keeps who
 * approved it and adds postedAt.
 */
export function parseApprovalSet(body) {
  if (!body || typeof body !== "object") return { error: "Body must be a JSON object" };
  if (!validSite(body.site)) return { error: "Invalid site" };
  if (!validContentId(body.id)) return { error: "Invalid content id" };
  if (!APPROVAL_STATUSES.includes(body.status)) return { error: `Status must be one of ${APPROVAL_STATUSES.join(", ")}` };
  if (body.by !== undefined && !APPROVERS.includes(body.by)) return { error: `by must be ${APPROVERS.join(" or ")}` };
  if (body.status === "approved" && !body.by) return { error: "Say who approved it (by)" };
  return { site: body.site, id: body.id, status: body.status, by: body.by };
}

export function applyApprovalSet(map, { id, status, by }, now) {
  if (status === "needs-review") {
    delete map[id];
    return { record: null };
  }
  if (!map[id] && Object.keys(map).length >= MAX_APPROVALS) return { error: "Too many approvals stored" };
  if (status === "approved") {
    map[id] = { status: "approved", by, at: now };
  } else {
    const prev = map[id] || {};
    map[id] = { status: "posted", by: by || prev.by || null, at: prev.at || null, postedAt: now };
  }
  return { record: map[id] };
}
