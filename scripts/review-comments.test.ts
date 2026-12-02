import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { API, formatList, main, ORIGIN, pagePath, parseArgs, readToken } from "./review-comments.mjs";

/**
 * The script James (or Claude) uses to list review comments and mark them
 * addressed. Each test is a way it could mark the wrong comment, leak the
 * token, or report something that didn't happen.
 */

const dirs: string[] = [];
afterEach(() => { while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true }); });

type Call = { url: string; init?: RequestInit };
function fakeFetch(status: number, body: unknown) {
  const calls: Call[] = [];
  const impl = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  };
  return { calls, impl };
}

const comments = [
  { thread: "white:en:about", id: "a1", text: "Open one", createdAt: "2026-12-01T10:00:00Z" },
  { thread: "white:en:home", id: "b2", text: "Done one", createdAt: "2026-12-01T09:00:00Z", resolvedAt: "2026-12-02T00:00:00Z", xPercent: 5, yPercent: 5 },
  { thread: "white:en:questions-answers", id: "q", text: "[Q1] answer", createdAt: "2026-12-01T08:00:00Z" },
];

describe("review-comments", () => {
  it("reads flags and positions", () => {
    expect(parseArgs(["resolve", "white:en:home", "x", "--note", "Fixed"])).toEqual({ cmd: "resolve", pos: ["white:en:home", "x"], flags: { note: "Fixed" } });
    expect(parseArgs(["list", "--all"]).flags.all).toBe(true);
  });

  it("turns a thread back into its page address", () => {
    expect(pagePath("white:en:home")).toBe("/");
    expect(pagePath("white:en:blog_my-post")).toBe("/blog/my-post/");
  });

  it("lists open comments only, with the thread and id needed to resolve them", () => {
    const out = formatList(comments);
    expect(out).toContain("/about/");
    expect(out).toContain("thread white:en:about  id a1");
    expect(out).not.toContain("Done one");
    expect(out).not.toContain("[Q1]");
  });

  it("--all adds addressed comments, marked with their date", () => {
    expect(formatList(comments, true)).toContain("[addressed 2026-12-02] /  2026-12-01 09:00 (pinned)");
  });

  it("list asks the Worker for the review copy's comments, as the review copy", async () => {
    const f = fakeFetch(200, { comments });
    const lines: string[] = [];
    await main(["list"], { fetchImpl: f.impl as never, log: (s: string) => lines.push(s), env: {} });
    expect(f.calls[0].url).toBe(`${API}/comments/all?site=white`);
    expect((f.calls[0].init?.headers as Record<string, string>).Origin).toBe(ORIGIN);
    expect(lines.join("\n")).toContain("Open one");
  });

  it("resolve sends the thread, id, note and token, and reports what changed", async () => {
    const f = fakeFetch(200, { comment: { text: "Open one" } });
    const lines: string[] = [];
    await main(["resolve", "white:en:about", "a1", "--note", "Fixed"], {
      fetchImpl: f.impl as never, log: (s: string) => lines.push(s), env: { REVIEW_RESOLVE_TOKEN: "tok" }, tokenFile: "/nonexistent",
    });
    expect(f.calls[0].url).toBe(`${API}/comments/resolve`);
    expect(JSON.parse(String(f.calls[0].init?.body))).toEqual({ thread: "white:en:about", id: "a1", note: "Fixed" });
    expect((f.calls[0].init?.headers as Record<string, string>).Authorization).toBe("Bearer tok");
    expect(lines).toEqual(["Addressed: Open one"]);
  });

  it("reopen sends reopen: true", async () => {
    const f = fakeFetch(200, { comment: { text: "x" } });
    await main(["reopen", "white:en:about", "a1"], { fetchImpl: f.impl as never, log: () => {}, env: { REVIEW_RESOLVE_TOKEN: "tok" } });
    expect(JSON.parse(String(f.calls[0].init?.body)).reopen).toBe(true);
  });

  it("posted marks an approved item posted, with the token", async () => {
    const f = fakeFetch(200, { record: { status: "posted" } });
    const lines: string[] = [];
    await main(["posted", "li-01-executive-silence"], {
      fetchImpl: f.impl as never, log: (s: string) => lines.push(s), env: { REVIEW_RESOLVE_TOKEN: "tok" }, tokenFile: "/nonexistent",
    });
    expect(f.calls[0].url).toBe(`${API}/approvals/set`);
    expect(JSON.parse(String(f.calls[0].init?.body))).toEqual({ site: "white", id: "li-01-executive-silence", status: "posted" });
    expect((f.calls[0].init?.headers as Record<string, string>).Authorization).toBe("Bearer tok");
    expect(lines).toEqual(["Posted: li-01-executive-silence"]);
  });

  it("approve needs a reviewer's name; unapprove sends it back to needs review", async () => {
    const f = fakeFetch(200, { record: null });
    await expect(main(["approve", "services"], { fetchImpl: f.impl as never, env: { REVIEW_RESOLVE_TOKEN: "tok" } })).rejects.toThrow(/Usage: approve/);
    await main(["unapprove", "services"], { fetchImpl: f.impl as never, log: () => {}, env: { REVIEW_RESOLVE_TOKEN: "tok" } });
    expect(JSON.parse(String(f.calls[0].init?.body))).toEqual({ site: "white", id: "services", status: "needs-review" });
  });

  it("answer saves an emailed answer as \"[Q7] ...\" in the answers thread, without a token", async () => {
    const f = fakeFetch(201, { comment: {} });
    const lines: string[] = [];
    await main(["answer", "7", "Yes,", "those", "five", "are", "all."], { fetchImpl: f.impl as never, log: (s: string) => lines.push(s), env: {} });
    expect(f.calls[0].url).toBe(`${API}/comments`);
    expect(JSON.parse(String(f.calls[0].init?.body))).toEqual({ thread: "white:en:questions-answers", text: "[Q7] Yes, those five are all." });
    expect(lines).toEqual(["Saved the answer to Q7."]);
    await expect(main(["answer", "seven", "x"], { fetchImpl: f.impl as never, env: {} })).rejects.toThrow(/Usage: answer/);
    await expect(main(["answer", "7"], { fetchImpl: f.impl as never, env: {} })).rejects.toThrow(/Usage: answer/);
  });

  it("approvals lists what's approved or posted, newest first", async () => {
    const f = fakeFetch(200, { approvals: {
      a: { status: "approved", by: "Bill", at: "2026-12-02T10:00:00Z" },
      b: { status: "posted", by: "Therese", at: "2026-12-01T10:00:00Z", postedAt: "2026-12-08T17:00:00Z" },
    } });
    const lines: string[] = [];
    await main(["approvals"], { fetchImpl: f.impl as never, log: (s: string) => lines.push(s), env: {} });
    expect(f.calls[0].url).toBe(`${API}/approvals?site=white`);
    expect(lines[0].split("\n")).toEqual([
      "b  posted by Therese 2026-12-01, posted 2026-12-08",
      "a  approved by Bill 2026-12-02",
    ]);
  });

  it("refuses to resolve without a token, and sends nothing", async () => {
    const f = fakeFetch(200, {});
    await expect(main(["resolve", "white:en:about", "a1"], { fetchImpl: f.impl as never, env: {}, tokenFile: "/nonexistent" })).rejects.toThrow(/No token/);
    expect(f.calls).toHaveLength(0);
  });

  it("reports a refusal instead of claiming success", async () => {
    const f = fakeFetch(401, { error: "Unauthorized" });
    await expect(main(["resolve", "white:en:about", "a1"], { fetchImpl: f.impl as never, env: { REVIEW_RESOLVE_TOKEN: "bad" } })).rejects.toThrow(/401: Unauthorized/);
  });

  it("reads the token from its file, trimmed, when no variable is set", () => {
    const dir = mkdtempSync(join(tmpdir(), "token-"));
    dirs.push(dir);
    const file = join(dir, "resolve-token");
    writeFileSync(file, "  from-file \n");
    expect(readToken({}, file)).toBe("from-file");
    expect(readToken({ REVIEW_RESOLVE_TOKEN: "from-env" }, file)).toBe("from-env");
    expect(readToken({}, join(dir, "missing"))).toBe("");
  });
});
