import { test } from "vitest";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { validThread, parseResolve, applyResolve, tokenMatches } from "../src/lib.js";

// The comment service for the review copy, white.pasadenaworks.com: one thread
// per page, a listing for the feedback log, and marking comments addressed.
// Each test is a way it could leak, lose, or wrongly change comments.
const REVIEW_COPY = "https://white.pasadenaworks.com";
const TOKEN = "test-token-not-the-real-one";

const fakeKV = (seed = {}) => {
  const store = new Map(Object.entries(seed));
  return {
    store,
    get: async k => store.get(k) ?? null,
    put: async (k, v) => { store.set(k, v); },
    // Like KV's list: names with the prefix, two per page, so paging is exercised.
    list: async ({ prefix = "", cursor } = {}) => {
      const names = [...store.keys()].filter(k => k.startsWith(prefix)).sort();
      const start = cursor ? Number(cursor) : 0;
      const done = start + 2 >= names.length;
      return { keys: names.slice(start, start + 2).map(name => ({ name })), list_complete: done, cursor: done ? undefined : String(start + 2) };
    },
  };
};
const env = kv => ({ COMMENTS: kv, ALLOWED_ORIGINS: `https://book.theresewhite.com, ${REVIEW_COPY}`, RESOLVE_TOKEN: TOKEN });
const req = (path, { method = "GET", body, origin = REVIEW_COPY, auth } = {}) =>
  new Request("https://theresewhite-review.example.workers.dev" + path, {
    method,
    headers: { Origin: origin, "Content-Type": "application/json", ...(auth ? { Authorization: auth } : {}) },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
const AUTH = `Bearer ${TOKEN}`;

test("review-copy threads: one per page address, folders joined by _", () => {
  for (const ok of ["white:en:home", "white:en:about", "white:en:blog_my-post", "white:en:stylebible_home", "white:en:questions-answers"]) {
    assert.ok(validThread(ok), ok);
  }
  for (const bad of ["white:en:blog__x", "white:en:_blog", "white:en:blog_", "white:en:blog/x", "white:en:Blog", "white_x:en:home", "white:en_x:home"]) {
    assert.ok(!validThread(bad), bad);
  }
});

test("the review copy may post to and read its own page threads", async () => {
  const kv = fakeKV();
  const res = await worker.fetch(req("/comments", { method: "POST", body: { thread: "white:en:about", text: "hi" } }), env(kv));
  assert.equal(res.status, 201);
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), REVIEW_COPY);
  const read = await worker.fetch(req("/comments?thread=white:en:about"), env(kv));
  assert.deepEqual((await read.json()).comments.map(c => c.text), ["hi"]);
});

test("preflight allows the Authorization header the resolve script sends", async () => {
  const pre = await worker.fetch(req("/comments/resolve", { method: "OPTIONS" }), env(fakeKV()));
  assert.equal(pre.status, 204);
  assert.match(pre.headers.get("Access-Control-Allow-Headers"), /Authorization/);
});

test("GET /comments/all lists every thread of one site, newest first, tagged with its thread", async () => {
  const kv = fakeKV({
    "white:en:home": JSON.stringify([{ id: "a", text: "home", createdAt: "2026-12-01T01:00:00Z" }]),
    "white:en:about": JSON.stringify([{ id: "b", text: "about", createdAt: "2026-12-01T03:00:00Z", resolvedAt: "2026-12-02T00:00:00Z" }]),
    "white:en:blog_x": JSON.stringify([{ id: "c", text: "blog", createdAt: "2026-12-01T02:00:00Z" }]),
    "book:en:home": JSON.stringify([{ id: "d", text: "book", createdAt: "2026-12-01T04:00:00Z" }]),
    "white:junk": JSON.stringify([{ id: "e", text: "not a thread", createdAt: "2026-12-01T05:00:00Z" }]),
  });
  const res = await worker.fetch(req("/comments/all?site=white"), env(kv));
  assert.equal(res.status, 200);
  const { comments } = await res.json();
  assert.deepEqual(comments.map(c => c.text), ["about", "blog", "home"]);
  assert.deepEqual(comments.map(c => c.thread), ["white:en:about", "white:en:blog_x", "white:en:home"]);
  assert.equal(comments[0].resolvedAt, "2026-12-02T00:00:00Z");
});

test("GET /comments/all refuses a missing or malformed site, and other methods", async () => {
  const kv = fakeKV();
  for (const q of ["", "?site=", "?site=White", "?site=white:en", "?site=../x"]) {
    assert.equal((await worker.fetch(req("/comments/all" + q), env(kv))).status, 400, q);
  }
  assert.equal((await worker.fetch(req("/comments/all?site=white", { method: "POST", body: {} }), env(kv))).status, 405);
});

test("POST /comments/resolve needs the RESOLVE_TOKEN secret", async () => {
  const seed = JSON.stringify([{ id: "a", text: "fix this", createdAt: "t" }]);
  for (const auth of [undefined, "Bearer wrong", `Basic ${TOKEN}`, `Bearer ${TOKEN}x`, "Bearer "]) {
    const kv = fakeKV({ "white:en:home": seed });
    const res = await worker.fetch(req("/comments/resolve", { method: "POST", auth, body: { thread: "white:en:home", id: "a" } }), env(kv));
    assert.equal(res.status, 401, String(auth));
    assert.equal(kv.store.get("white:en:home"), seed);
  }
  // No secret set on the Worker: nobody can resolve, whatever they send.
  const kv = fakeKV({ "white:en:home": seed });
  const res = await worker.fetch(req("/comments/resolve", { method: "POST", auth: "Bearer x", body: { thread: "white:en:home", id: "a" } }), { ...env(kv), RESOLVE_TOKEN: undefined });
  assert.equal(res.status, 401);
});

test("POST /comments/resolve marks one comment addressed, keeps it, and can reopen it", async () => {
  const kv = fakeKV({ "white:en:home": JSON.stringify([{ id: "a", text: "fix this", createdAt: "t1" }, { id: "b", text: "other", createdAt: "t2" }]) });
  const res = await worker.fetch(req("/comments/resolve", { method: "POST", auth: AUTH, body: { thread: "white:en:home", id: "a", note: "  Headline changed  " } }), env(kv));
  assert.equal(res.status, 200);
  const stored = JSON.parse(kv.store.get("white:en:home"));
  assert.equal(stored.length, 2);
  assert.match(stored[0].resolvedAt, /^\d{4}-\d\d-\d\dT/);
  assert.equal(stored[0].resolvedNote, "Headline changed");
  assert.equal(stored[1].resolvedAt, undefined);
  await worker.fetch(req("/comments/resolve", { method: "POST", auth: AUTH, body: { thread: "white:en:home", id: "a", reopen: true } }), env(kv));
  const reopened = JSON.parse(kv.store.get("white:en:home"))[0];
  assert.equal(reopened.resolvedAt, undefined);
  assert.equal(reopened.resolvedNote, undefined);
});

test("POST /comments/resolve rejects unknown comments, bad threads and bad bodies", async () => {
  const kv = fakeKV({ "white:en:home": JSON.stringify([{ id: "a", text: "x", createdAt: "t" }]), secret: "[]" });
  assert.equal((await worker.fetch(req("/comments/resolve", { method: "POST", auth: AUTH, body: { thread: "white:en:home", id: "zzz" } }), env(kv))).status, 404);
  assert.equal((await worker.fetch(req("/comments/resolve", { method: "POST", auth: AUTH, body: { thread: "secret", id: "a" } }), env(kv))).status, 400);
  assert.equal((await worker.fetch(req("/comments/resolve", { method: "POST", auth: AUTH, body: "{nope" }), env(kv))).status, 400);
  assert.equal((await worker.fetch(req("/comments/resolve", { auth: AUTH }), env(kv))).status, 405);
  assert.equal(kv.store.get("secret"), "[]");
});

test("tokenMatches is exact and refuses empty values", () => {
  assert.ok(tokenMatches("abc", "abc"));
  for (const [g, e] of [["abc", "abd"], ["ab", "abc"], ["abcd", "abc"], ["", ""], ["abc", undefined], [undefined, "abc"], [null, "abc"]]) {
    assert.ok(!tokenMatches(g, e), `${g} vs ${e}`);
  }
});

test("parseResolve trims and caps the note, and needs an id", () => {
  assert.deepEqual(parseResolve({ thread: "white:en:home", id: "a", note: " x " }), { thread: "white:en:home", id: "a", note: "x", reopen: false });
  assert.equal(parseResolve({ thread: "white:en:home", id: "a", note: "y".repeat(600) }).note.length, 500);
  assert.match(parseResolve({ thread: "white:en:home" }).error, /id/);
  assert.match(parseResolve(null).error, /object/);
});

test("applyResolve only touches the matching comment", () => {
  const list = [{ id: "a" }, { id: "b" }];
  assert.equal(applyResolve(list, { id: "b", note: "", reopen: false }, "now").comment.resolvedAt, "now");
  assert.equal(list[0].resolvedAt, undefined);
  assert.match(applyResolve(list, { id: "zz" }, "now").error, /not found/);
});
