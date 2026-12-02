import { describe, expect, it } from "vitest";
import {
  campaignBody, campaignName, create, context, draftProblems, emailBody, extractDraft,
  FIELD_NOTES_LIST, nextIssueNumber, postLinks, TEST_ADDRESS,
} from "./loops.mjs";

/**
 * The Loops half of the monthly Field Notes job. Each test is a way the job
 * could send something by itself, save a broken issue, or repeat a post.
 */

const STYLE = '<Style backgroundColor="#f3f4f6" />';
const good = {
  subject: "Therese's Field Notes: the meeting before the meeting",
  previewText: "Why the real conversation happens in the hallway.",
  lmx: `${STYLE}\n<Paragraph><Strong textColor="#0d63d1">THERESE'S FIELD NOTES · ISSUE 2 · JANUARY 2027</Strong></Paragraph>\n<Paragraph>Hi {contact.firstName},</Paragraph>`,
  newPosts: 1,
};

describe("reading earlier issues", () => {
  it("collects each featured blog post once", () => {
    expect(postLinks('<Link href="https://www.theresewhite.com/post/a-b">x</Link> https://www.theresewhite.com/post/a-b https://www.theresewhite.com/post/c')).toEqual([
      "https://www.theresewhite.com/post/a-b", "https://www.theresewhite.com/post/c",
    ]);
  });

  it("numbers the next issue after the highest one, ignoring other campaigns", () => {
    expect(nextIssueNumber(["Field Notes #1: when a conflict only looks handled", "Resolve Workplace Conflict at the Root", "Field Notes #3 (2027-02-02): x"])).toBe(4);
    expect(nextIssueNumber([])).toBe(1);
  });

  it("names the campaign with its number, date and hook", () => {
    expect(campaignName(2, "2027-01-05", good.subject)).toBe("Field Notes #2 (2027-01-05): the meeting before the meeting");
  });
});

describe("checking Claude's draft", () => {
  it("accepts a well-formed issue", () => {
    expect(draftProblems(good)).toEqual([]);
  });

  it("refuses Kit placeholders, a missing header, a bad subject, and a retired name", () => {
    expect(draftProblems({ ...good, lmx: good.lmx + "{{ subscriber.first_name }}" })[0]).toMatch(/Kit's/);
    expect(draftProblems({ ...good, lmx: `${STYLE}<Paragraph>Hi</Paragraph>` })[0]).toMatch(/header label/);
    expect(draftProblems({ ...good, subject: "Hello" })[0]).toMatch(/subject must start/);
    expect(draftProblems({ ...good, lmx: good.lmx + "Triple Take Tuesdays" })[0]).toMatch(/retired name/);
    expect(draftProblems({ ...good, lmx: "<Paragraph>no style</Paragraph>" })[0]).toMatch(/Style/);
  });

  it("takes the last json block from Claude's answer", () => {
    const answer = 'Thinking...\n```json\n{"subject":"old"}\n```\nRevised:\n```json\n' + JSON.stringify(good) + "\n```\n";
    expect(extractDraft(answer)).toEqual(good);
    expect(extractDraft("no block here")).toBeNull();
    expect(extractDraft("```json\n{broken\n```")).toBeNull();
  });
});

describe("what it sends to Loops", () => {
  it("creates the campaign for the Field Notes list, with no scheduling at all", () => {
    const body = campaignBody("Field Notes #2 (2027-01-05): x");
    expect(body).toEqual({ name: "Field Notes #2 (2027-01-05): x", mailingListId: FIELD_NOTES_LIST });
    expect(body).not.toHaveProperty("scheduling");
  });

  it("fills the email from Therese, replying to her real address", () => {
    const body = emailBody(good, "rev1");
    expect(body).toMatchObject({ expectedRevisionId: "rev1", fromName: "Therese White", fromEmail: "therese", replyToEmail: "therese@theresewhite.com", emailFormat: "styled" });
    expect(body).not.toHaveProperty("scheduling");
  });

  function fakeLoops(campaigns: object[] = []) {
    const calls: { method: string; url: string; body?: unknown }[] = [];
    const impl = async (url: string, init: { method: string; body?: string }) => {
      const body = init.body ? JSON.parse(init.body) : undefined;
      calls.push({ method: init.method, url, body });
      const path = url.replace("https://app.loops.so/api/v1", "");
      let data: unknown = {};
      if (init.method === "GET" && path.startsWith("/campaigns")) data = { data: campaigns, pagination: { nextCursor: null } };
      else if (init.method === "GET" && path.startsWith("/email-messages/")) data = { subject: "s", lmx: "https://www.theresewhite.com/post/old-post" };
      else if (init.method === "POST" && path === "/campaigns") data = { id: "c2", name: body.name, url: "https://app.loops.so/campaigns/c2", emailMessageId: "e2", emailMessageContentRevisionId: "r2" };
      return new Response(JSON.stringify(data), { status: 200 });
    };
    return { calls, impl };
  }

  it("reports which posts are covered and whether this date already has a draft", async () => {
    const f = fakeLoops([{ id: "c1", name: "Field Notes #1: x", emailMessageId: "e1", createdAt: "2026-12-02" }]);
    const ctx = await context("2027-01-05", { fetchImpl: f.impl as never, key: "k" });
    expect(ctx).toMatchObject({ nextIssueNumber: 2, coveredPosts: ["https://www.theresewhite.com/post/old-post"], existingDraft: null });
    expect(f.calls.every((c) => c.method === "GET")).toBe(true);
  });

  it("saves a draft and sends only a test to James; never a send, never twice", async () => {
    const f = fakeLoops([{ id: "c1", name: "Field Notes #1: x", emailMessageId: "e1", createdAt: "2026-12-02" }]);
    const out = await create("2027-01-05", good, { fetchImpl: f.impl as never, key: "k" });
    expect(out).toMatch(/^DRAFTED: Field Notes #2 \(2027-01-05\)/);
    const writes = f.calls.filter((c) => c.method !== "GET");
    expect(writes.map((c) => c.url.replace("https://app.loops.so/api/v1", ""))).toEqual(["/campaigns", "/email-messages/e2", "/email-messages/e2/preview"]);
    expect(writes[2].body).toEqual({ emails: [TEST_ADDRESS], contactProperties: { firstName: "Jimmy" } });
    expect(JSON.stringify(writes)).not.toContain("scheduling");

    const again = fakeLoops([{ id: "c2", name: "Field Notes #2 (2027-01-05): x", emailMessageId: "e2", createdAt: "2027-01-01", url: "u" }]);
    expect(await create("2027-01-05", good, { fetchImpl: again.impl as never, key: "k" })).toMatch(/^ALREADY DRAFTED/);
    expect(again.calls.some((c) => c.method === "POST")).toBe(false);
  });

  it("saves nothing when the draft fails its checks", async () => {
    const f = fakeLoops();
    await expect(create("2027-01-05", { ...good, subject: "x" }, { fetchImpl: f.impl as never, key: "k" })).rejects.toThrow(/can't be saved/);
    expect(f.calls).toHaveLength(0);
  });
});
