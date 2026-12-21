// The retired comment service for theresewhite.com's pages under review.
// Read-only since 2026-12-21: comments, answers and approvals moved to Nodding
// (nodding.pasadenaworks.com). Kept so the old comments stay readable; James
// decides about deleting it or its storage.
//
//   GET  /comments?thread=white:en:about   → { comments: [...] } newest first
//   GET  /comments/all?site=white          → { comments: [...] } every thread of
//        that site, newest first, each with its thread
//   GET  /approvals?site=white             → { approvals: { "<id>": {status, by, at, postedAt?} } }
//   POST to any of these → 410, nothing is saved
//
// KV key = thread id, value = JSON array of comments. The thread regex is the
// only thing standing between a request and the rest of the namespace, so
// keep it strict.

import { validThread, validSite, newestFirst, approvalsKey } from "./lib.js";

async function readApprovals(env, site) {
  const raw = await env.COMMENTS.get(approvalsKey(site));
  if (!raw) return {};
  try {
    const map = JSON.parse(raw);
    return map && typeof map === "object" && !Array.isArray(map) ? map : {};
  } catch { return {}; }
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
    // (This stops other sites, not curl: reading is open by design.)
    if (!corsHeaders) return json({ error: "Origin not allowed" }, 403);
    const routes = ["/comments", "/comments/all", "/comments/resolve", "/approvals", "/approvals/set"];
    if (!routes.includes(url.pathname)) return json({ error: "Not found" }, 404, corsHeaders);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });

    if (request.method === "POST") {
      return json({ error: "This review tool is read-only. Feedback has moved to Nodding." }, 410, corsHeaders);
    }
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405, { ...corsHeaders, Allow: "GET, OPTIONS" });

    if (url.pathname === "/comments") {
      const thread = url.searchParams.get("thread");
      if (!validThread(thread)) return json({ error: "Invalid thread" }, 400, corsHeaders);
      return json({ comments: newestFirst(await readList(env, thread)) }, 200, corsHeaders);
    }

    // The routes that only ever saved (/comments/resolve, /approvals/set) have nothing to read.
    if (url.pathname !== "/comments/all" && url.pathname !== "/approvals") {
      return json({ error: "Method not allowed" }, 405, { ...corsHeaders, Allow: "OPTIONS" });
    }
    const site = url.searchParams.get("site");
    if (!validSite(site)) return json({ error: "Invalid site" }, 400, corsHeaders);
    return url.pathname === "/approvals"
      ? json({ approvals: await readApprovals(env, site) }, 200, corsHeaders)
      : json({ comments: await listSite(env, site) }, 200, corsHeaders);
  },
};
