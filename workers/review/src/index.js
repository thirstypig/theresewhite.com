// Review comments for theresewhite.com's pages under review: the review copy
// at white.pasadenaworks.com, and book.theresewhite.com and
// calculator.theresewhite.com while they were unpublicized. Adapted from the
// VIPOK project's review Worker (~/Projects/vipok/worker).
//
//   GET  /comments?thread=white:en:about   → { comments: [...] } newest first
//   POST /comments {thread, text, xPercent?, yPercent?} → { comment }
//   GET  /comments/all?site=white          → { comments: [...] } every thread of
//        that site, newest first, each with its thread (the feedback log)
//   POST /comments/resolve {thread, id, note?, reopen?} with
//        "Authorization: Bearer <RESOLVE_TOKEN>" → { comment } marks one
//        comment addressed (or open again). Used by scripts/review-comments.mjs.
//   GET  /approvals?site=white             → { approvals: { "<id>": {status, by, at, postedAt?} } }
//   POST /approvals {site, id, approver}   → { record } a reviewer ("Therese" or
//        "Bill") marks a page, blog post or LinkedIn post "Approved — OK to post"
//   POST /approvals/set {site, id, status, by?} with the RESOLVE_TOKEN →
//        { record } sets "needs-review", "approved" or "posted" (after someone
//        actually posts it). Used by scripts/review-comments.mjs.
//
// KV key = thread id, value = JSON array of comments. Nothing is ever
// deleted: an addressed comment gets resolvedAt and stays. The thread regex is
// the only thing standing between a request and the rest of the namespace, so
// keep it strict.

import {
  validThread, validSite, parseComment, parseResolve, applyResolve, tokenMatches,
  newestFirst, MAX_BODY, MAX_PER_THREAD,
  approvalsKey, parseApproval, applyApproval, parseApprovalSet, applyApprovalSet,
} from "./lib.js";

async function readApprovals(env, site) {
  const raw = await env.COMMENTS.get(approvalsKey(site));
  if (!raw) return {};
  try {
    const map = JSON.parse(raw);
    return map && typeof map === "object" && !Array.isArray(map) ? map : {};
  } catch { return {}; }
}

function bearer(request) {
  const auth = request.headers.get("Authorization") || "";
  return auth.startsWith("Bearer ") ? auth.slice(7) : "";
}

function cors(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

const json = (data, status, headers) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });

async function readList(env, thread) {
  const raw = await env.COMMENTS.get(thread);
  if (!raw) return [];
  try { const list = JSON.parse(raw); return Array.isArray(list) ? list : []; } catch { return []; }
}

async function readBody(request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return { tooLarge: true };
  try { return { body: JSON.parse(raw) }; } catch { return { invalid: true }; }
}

/** Every comment whose thread starts with "<site>:", each tagged with its thread. */
async function listSite(env, site) {
  const all = [];
  let cursor;
  do {
    const listed = await env.COMMENTS.list({ prefix: `${site}:`, cursor });
    for (const { name } of listed.keys) {
      if (!validThread(name)) continue;
      for (const c of await readList(env, name)) all.push({ ...c, thread: name });
    }
    cursor = listed.list_complete ? undefined : listed.cursor;
  } while (cursor);
  return newestFirst(all);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = cors(request.headers.get("Origin") || "", env);
    // Browsers from any other origin get no CORS headers and are refused outright.
    // (This stops other sites, not curl: reading and posting are open by design.
    // Marking a comment addressed needs the RESOLVE_TOKEN secret.)
    if (!corsHeaders) return json({ error: "Origin not allowed" }, 403);
    const routes = ["/comments", "/comments/all", "/comments/resolve", "/approvals", "/approvals/set"];
    if (!routes.includes(url.pathname)) return json({ error: "Not found" }, 404, corsHeaders);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });

    if (url.pathname === "/approvals") {
      if (request.method === "GET") {
        const site = url.searchParams.get("site");
        if (!validSite(site)) return json({ error: "Invalid site" }, 400, corsHeaders);
        return json({ approvals: await readApprovals(env, site) }, 200, corsHeaders);
      }
      if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, { ...corsHeaders, Allow: "GET, POST, OPTIONS" });
      const { body, tooLarge, invalid } = await readBody(request);
      if (tooLarge) return json({ error: "Request too large" }, 413, corsHeaders);
      if (invalid) return json({ error: "Body must be JSON" }, 400, corsHeaders);
      const parsed = parseApproval(body);
      if (parsed.error) return json({ error: parsed.error }, 400, corsHeaders);
      const map = await readApprovals(env, parsed.site);
      const { record, error } = applyApproval(map, parsed, new Date().toISOString());
      if (error) return json({ error }, 409, corsHeaders);
      await env.COMMENTS.put(approvalsKey(parsed.site), JSON.stringify(map));
      return json({ record }, 200, corsHeaders);
    }

    if (url.pathname === "/approvals/set") {
      if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, { ...corsHeaders, Allow: "POST, OPTIONS" });
      if (!tokenMatches(bearer(request), env.RESOLVE_TOKEN)) return json({ error: "Unauthorized" }, 401, corsHeaders);
      const { body, tooLarge, invalid } = await readBody(request);
      if (tooLarge) return json({ error: "Request too large" }, 413, corsHeaders);
      if (invalid) return json({ error: "Body must be JSON" }, 400, corsHeaders);
      const parsed = parseApprovalSet(body);
      if (parsed.error) return json({ error: parsed.error }, 400, corsHeaders);
      const map = await readApprovals(env, parsed.site);
      const { record, error } = applyApprovalSet(map, parsed, new Date().toISOString());
      if (error) return json({ error }, 409, corsHeaders);
      await env.COMMENTS.put(approvalsKey(parsed.site), JSON.stringify(map));
      return json({ record }, 200, corsHeaders);
    }

    if (url.pathname === "/comments/all") {
      if (request.method !== "GET") return json({ error: "Method not allowed" }, 405, { ...corsHeaders, Allow: "GET, OPTIONS" });
      const site = url.searchParams.get("site");
      if (!validSite(site)) return json({ error: "Invalid site" }, 400, corsHeaders);
      return json({ comments: await listSite(env, site) }, 200, corsHeaders);
    }

    if (url.pathname === "/comments/resolve") {
      if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, { ...corsHeaders, Allow: "POST, OPTIONS" });
      const auth = request.headers.get("Authorization") || "";
      if (!tokenMatches(auth.startsWith("Bearer ") ? auth.slice(7) : "", env.RESOLVE_TOKEN)) {
        return json({ error: "Unauthorized" }, 401, corsHeaders);
      }
      const { body, tooLarge, invalid } = await readBody(request);
      if (tooLarge) return json({ error: "Request too large" }, 413, corsHeaders);
      if (invalid) return json({ error: "Body must be JSON" }, 400, corsHeaders);
      const parsed = parseResolve(body);
      if (parsed.error) return json({ error: parsed.error }, 400, corsHeaders);
      const list = await readList(env, parsed.thread);
      const { comment, error } = applyResolve(list, parsed, new Date().toISOString());
      if (error) return json({ error }, 404, corsHeaders);
      await env.COMMENTS.put(parsed.thread, JSON.stringify(list));
      return json({ comment }, 200, corsHeaders);
    }

    if (request.method === "GET") {
      const thread = url.searchParams.get("thread");
      if (!validThread(thread)) return json({ error: "Invalid thread" }, 400, corsHeaders);
      return json({ comments: newestFirst(await readList(env, thread)) }, 200, corsHeaders);
    }

    if (request.method === "POST") {
      const { body, tooLarge, invalid } = await readBody(request);
      if (tooLarge) return json({ error: "Request too large" }, 413, corsHeaders);
      if (invalid) return json({ error: "Body must be JSON" }, 400, corsHeaders);
      const { comment, error } = parseComment(body, { id: crypto.randomUUID(), createdAt: new Date().toISOString() });
      if (error) return json({ error }, 400, corsHeaders);
      // Read-modify-write is not atomic in KV: two posts in the same instant can
      // drop one. Fine for a handful of reviewers; use a Durable Object if not.
      const list = await readList(env, body.thread);
      if (list.length >= MAX_PER_THREAD) return json({ error: "This page has too many comments" }, 409, corsHeaders);
      list.push(comment);
      await env.COMMENTS.put(body.thread, JSON.stringify(list));
      return json({ comment }, 201, corsHeaders);
    }

    return json({ error: "Method not allowed" }, 405, { ...corsHeaders, Allow: "GET, POST, OPTIONS" });
  },
};
