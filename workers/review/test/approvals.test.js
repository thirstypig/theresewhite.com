import { test } from "vitest";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import {
  validContentId, parseApproval, applyApproval, parseApprovalSet, applyApprovalSet,
  approvalsKey, validThread, MAX_APPROVALS,
} from "../src/lib.js";

// Approvals for the review copy's drafts: a reviewer marks a page, blog post
// or LinkedIn post "Approved — OK to post"; James marks it posted with the
// token once someone actually posts it. Each test is a way an approval could
// be faked, lost, or let a draft look approved when it isn't.
const REVIEW_COPY = "https://white.pasadenaworks.com";
const TOKEN = "test-token-not-the-real-one";
const AUTH = `Bearer ${TOKEN}`;

const fakeKV = (seed = {}) => {
  const store = new Map(Object.entries(seed));
  return { store, get: async k => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, list: async () => ({ keys: [], list_complete: true }) };
};
const env = kv => ({ COMMENTS: kv, ALLOWED_ORIGINS: REVIEW_COPY, RESOLVE_TOKEN: TOKEN });
const req = (path, { method = "GET", body, origin = REVIEW_COPY, auth } = {}) =>
  new Request("https://theresewhite-review.example.workers.dev" + path, {
    method,
    headers: { Origin: origin, "Content-Type": "application/json", ...(auth ? { Authorization: auth } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

test("content ids are lowercase words joined by hyphens, never a path or a thread", () => {
  for (const ok of ["services", "li-01-executive-silence", "blog-severance-check"]) assert.ok(validContentId(ok), ok);
  for (const bad of ["", "Services", "a/b", "a:b", "a_b", "-a", "a-", "a--b", "x".repeat(61), 5, null]) {
    assert.ok(!validContentId(bad), String(bad));
  }
});

test("the approvals key can't be reached through the comment routes", () => {
  assert.equal(approvalsKey("white"), "approvals/white");
  assert.ok(!validThread(approvalsKey("white")));
});

test("only Therese or Bill can approve, exactly as written", () => {
  assert.deepEqual(parseApproval({ site: "white", id: "services", approver: "Therese" }), { site: "white", id: "services", approver: "Therese" });
  for (const approver of ["therese", "James", "Bill ", "", undefined]) {
    assert.ok(parseApproval({ site: "white", id: "services", approver }).error, String(approver));
  }
  assert.ok(parseApproval({ site: "White", id: "services", approver: "Bill" }).error);
  assert.ok(parseApproval({ site: "white", id: "../x", approver: "Bill" }).error);
  assert.ok(parseApproval(null).error);
});

test("approving records who and when; something already posted stays posted", () => {
  const map = {};
  assert.deepEqual(applyApproval(map, { id: "services", approver: "Bill" }, "2026-12-02T10:00:00.000Z").record,
    { status: "approved", by: "Bill", at: "2026-12-02T10:00:00.000Z" });
  map.post = { status: "posted", by: "Therese", at: "x", postedAt: "y" };
  assert.equal(applyApproval(map, { id: "post", approver: "Bill" }, "z").record.status, "posted");
  assert.equal(map.post.by, "Therese");
});

test("the store refuses new ids past its cap but still updates existing ones", () => {
  const map = Object.fromEntries(Array.from({ length: MAX_APPROVALS }, (_, i) => [`id-${i}`, { status: "approved", by: "Bill", at: "t" }]));
  assert.ok(applyApproval(map, { id: "new-one", approver: "Bill" }, "t").error);
  assert.ok(!applyApproval(map, { id: "id-3", approver: "Therese" }, "t").error);
});

test("admin changes: back to needs review, approved (needs by), posted keeps the approver", () => {
  assert.ok(parseApprovalSet({ site: "white", id: "a", status: "approved" }).error);
  assert.ok(parseApprovalSet({ site: "white", id: "a", status: "published" }).error);
  assert.ok(parseApprovalSet({ site: "white", id: "a", status: "posted", by: "James" }).error);
  const map = { a: { status: "approved", by: "Therese", at: "t1" } };
  assert.deepEqual(applyApprovalSet(map, { id: "a", status: "posted" }, "t2").record,
    { status: "posted", by: "Therese", at: "t1", postedAt: "t2" });
  applyApprovalSet(map, { id: "a", status: "needs-review" }, "t3");
  assert.equal(map.a, undefined);
});

test("GET /approvals returns the site's approvals; a bad site is refused", async () => {
  const kv = fakeKV({ "approvals/white": JSON.stringify({ services: { status: "approved", by: "Bill", at: "t" } }) });
  const res = await worker.fetch(req("/approvals?site=white"), env(kv));
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()).approvals, { services: { status: "approved", by: "Bill", at: "t" } });
  assert.equal((await worker.fetch(req("/approvals?site=approvals/white"), env(kv))).status, 400);
});

test("POST /approvals saves it; another website can't", async () => {
  const kv = fakeKV();
  const res = await worker.fetch(req("/approvals", { method: "POST", body: { site: "white", id: "how-it-works", approver: "Therese" } }), env(kv));
  assert.equal(res.status, 200);
  assert.equal(JSON.parse(kv.store.get("approvals/white"))["how-it-works"].by, "Therese");
  const evil = await worker.fetch(req("/approvals", { method: "POST", origin: "https://evil.example", body: { site: "white", id: "x", approver: "Bill" } }), env(kv));
  assert.equal(evil.status, 403);
});

test("POST /approvals/set needs the token", async () => {
  const kv = fakeKV({ "approvals/white": JSON.stringify({ a: { status: "approved", by: "Bill", at: "t" } }) });
  const body = { site: "white", id: "a", status: "posted" };
  assert.equal((await worker.fetch(req("/approvals/set", { method: "POST", body }), env(kv))).status, 401);
  assert.equal((await worker.fetch(req("/approvals/set", { method: "POST", body, auth: "Bearer wrong" }), env(kv))).status, 401);
  const ok = await worker.fetch(req("/approvals/set", { method: "POST", body, auth: AUTH }), env(kv));
  assert.equal(ok.status, 200);
  assert.equal(JSON.parse(kv.store.get("approvals/white")).a.status, "posted");
});

test("a comment can't be posted into the approvals record", async () => {
  const kv = fakeKV();
  const res = await worker.fetch(req("/comments", { method: "POST", body: { thread: "approvals/white", text: "hi" } }), env(kv));
  assert.equal(res.status, 400);
  assert.equal(kv.store.size, 0);
});
