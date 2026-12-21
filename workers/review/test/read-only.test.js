import { test } from "vitest";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { newestFirst, validSite, validThread } from "../src/lib.js";

// The retired comment service: old comments can be read, nothing can be saved.
const ORIGIN = "https://white.pasadenaworks.com";
const TOKEN = "a-token";
const kv = (seed = {}) => {
  const store = new Map(Object.entries(seed));
  const refuse = async () => { throw new Error("the read-only service tried to change its storage"); };
  return {
    get: async (k) => store.get(k) ?? null,
    list: async ({ prefix }) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }),
    put: refuse,
    delete: refuse,
  };
};
const call = (path, { method = "GET", body, origin = ORIGIN, store = kv() } = {}) =>
  worker.fetch(new Request("https://theresewhite-review.example.workers.dev" + path, {
    method,
    headers: { Origin: origin, "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
    body: body && JSON.stringify(body),
  }), { COMMENTS: store, ALLOWED_ORIGINS: `https://book.theresewhite.com, ${ORIGIN}`, RESOLVE_TOKEN: TOKEN });

const COMMENT = { id: "1", text: "hi", createdAt: "2026-12-01T10:00:00Z" };

// Each of these saved something before 2026-12-21.
for (const [path, body] of [
  ["/comments", { thread: "white:en:home", text: "new" }],
  ["/comments/resolve", { thread: "white:en:home", id: "1" }],
  ["/approvals", { site: "white", id: "services", approver: "Bill" }],
  ["/approvals/set", { site: "white", id: "services", status: "posted" }],
]) {
  test(`POST ${path} saves nothing, even with the token, and says where feedback went`, async () => {
    const res = await call(path, { method: "POST", body, store: kv({ "white:en:home": JSON.stringify([COMMENT]) }) });
    assert.equal(res.status, 410);
    assert.match((await res.json()).error, /Nodding/);
    assert.equal(res.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  });
}

test("old comments can still be read, by page or for the whole site, newest first", async () => {
  const newer = { ...COMMENT, id: "2", createdAt: "2026-12-02T10:00:00Z" };
  const store = kv({ "white:en:home": JSON.stringify([COMMENT]), "white:en:about": JSON.stringify([newer]), "book:en:home": JSON.stringify([COMMENT]) });
  assert.deepEqual((await (await call("/comments?thread=white:en:home", { store })).json()).comments, [COMMENT]);
  const all = (await (await call("/comments/all?site=white", { store })).json()).comments;
  assert.deepEqual(all.map((c) => [c.id, c.thread]), [["2", "white:en:about"], ["1", "white:en:home"]]);
});

test("old approvals can still be read", async () => {
  const store = kv({ "approvals/white": JSON.stringify({ services: { status: "approved", by: "Bill" } }) });
  assert.deepEqual(await (await call("/approvals?site=white", { store })).json(), { approvals: { services: { status: "approved", by: "Bill" } } });
});

test("an address can't reach anything else in storage", async () => {
  const store = kv({ secret: '["nope"]', "approvals/white": "{}" });
  for (const path of ["/comments", "/comments?thread=secret", "/comments?thread=approvals/white", "/comments/all?site=white:en", "/approvals?site=../x"]) {
    assert.equal((await call(path, { store })).status, 400, path);
  }
  assert.equal((await call("/other")).status, 404);
  assert.equal((await call("/comments", { method: "DELETE" })).status, 405);
});

test("other websites are refused, and preflight allows reading only", async () => {
  const evil = await call("/comments?thread=white:en:home", { origin: "https://evil.example" });
  assert.equal(evil.status, 403);
  assert.equal(evil.headers.get("Access-Control-Allow-Origin"), null);
  assert.equal((await call("/comments", { method: "OPTIONS" })).status, 204);
});

test("a damaged stored value reads as empty", async () => {
  const store = kv({ "white:en:home": "{not json", "approvals/white": "[" });
  assert.deepEqual(await (await call("/comments?thread=white:en:home", { store })).json(), { comments: [] });
  assert.deepEqual(await (await call("/approvals?site=white", { store })).json(), { approvals: {} });
});

test("thread and site names are strict", () => {
  for (const ok of ["white:en:home", "white:en:blog_my-post", "book:en:home"]) assert.ok(validThread(ok), ok);
  for (const bad of ["", "white", "white:en:", "White:en:home", "white:en:a--b", "white:en:../x", "white:en:home:x", "__proto__", "x".repeat(81), null, 42]) assert.ok(!validThread(bad), String(bad));
  for (const bad of ["", "a:b", "A", null]) assert.ok(!validSite(bad), String(bad));
  assert.deepEqual(newestFirst([{ createdAt: "1" }, { createdAt: "3" }, { createdAt: "2" }]).map((c) => c.createdAt), ["3", "2", "1"]);
});
