import { describe, expect, it } from "vitest";
import { loopsAccepted, loopsSignup, readSource } from "./book-signup-form";

/**
 * Where a signup came from is the point of book.theresewhite.com, and it is
 * stored on the Kit subscriber from these four values. Each test is a way the
 * record could end up wrong or empty.
 */

const HOST = "book.theresewhite.com";

describe("readSource", () => {
  it("takes all four tags from a tagged LinkedIn link", () => {
    expect(
      readSource(
        "?utm_source=linkedin&utm_medium=social&utm_campaign=meltdown-launch&utm_content=post-1",
        "https://www.linkedin.com/",
        HOST,
      ),
    ).toEqual({
      utm_source: "linkedin",
      utm_medium: "social",
      utm_campaign: "meltdown-launch",
      utm_content: "post-1",
    });
  });

  it("falls back to the referring site when the link has no tags", () => {
    // An untagged share still says LinkedIn, with no medium, so it can be
    // told apart from a tagged one.
    expect(readSource("", "https://www.linkedin.com/feed/", HOST)).toEqual({
      utm_source: "linkedin.com",
      utm_medium: "",
      utm_campaign: "",
      utm_content: "",
    });
  });

  it("records 'direct' when there is no referring site, or it is this page", () => {
    expect(readSource("", "", HOST).utm_source).toBe("direct");
    expect(readSource("", `https://${HOST}/`, HOST).utm_source).toBe("direct");
    expect(readSource("", "not a url", HOST).utm_source).toBe("direct");
  });

  it("prefers the tag over the referrer", () => {
    expect(
      readSource("?utm_source=newsletter", "https://www.linkedin.com/", HOST).utm_source,
    ).toBe("newsletter");
  });

  it("caps each value at 100 characters", () => {
    expect(readSource(`?utm_source=${"x".repeat(300)}`, "", HOST).utm_source).toHaveLength(100);
  });
});

describe("loopsSignup", () => {
  const source = { utm_source: "linkedin", utm_medium: "social", utm_campaign: "launch", utm_content: "post-1" };
  const fields = { email: " ana@example.com ", firstName: "Ana", lastName: "Ruiz" };

  it("stays off until a Loops form id is set, so Kit keeps working", () => {
    expect(loopsSignup(fields, source, undefined, undefined)).toBeNull();
    expect(loopsSignup(fields, source, "", "list123456789")).toBeNull();
  });

  it("refuses a malformed form id, so it can never point somewhere else", () => {
    expect(loopsSignup(fields, source, "abc/../evil", undefined)).toBeNull();
    expect(loopsSignup(fields, source, "short", undefined)).toBeNull();
  });

  it("posts the person, the Field Notes list and where they came from", () => {
    const s = loopsSignup(fields, source, "clform1234567890", "cllist1234567890")!;
    expect(s.url).toBe("https://app.loops.so/api/newsletter-form/clform1234567890");
    expect(Object.fromEntries(s.body)).toEqual({
      email: "ana@example.com",
      firstName: "Ana",
      lastName: "Ruiz",
      source: "book.theresewhite.com",
      mailingLists: "cllist1234567890",
      utmSource: "linkedin",
      utmMedium: "social",
      utmCampaign: "launch",
      utmContent: "post-1",
    });
  });

  it("leaves out a malformed list id rather than sending it", () => {
    const s = loopsSignup(fields, source, "clform1234567890", "not a list")!;
    expect(s.body.has("mailingLists")).toBe(false);
  });
});

describe("loopsAccepted", () => {
  const json = (status: number, body: object) => new Response(JSON.stringify(body), { status });
  it("takes a success, and treats an existing contact as a success", async () => {
    expect(await loopsAccepted(json(200, { success: true }))).toBe(true);
    expect(await loopsAccepted(json(400, { success: false, message: "Email is already on list." }))).toBe(true);
  });
  it("counts rate limits and other errors as failures", async () => {
    expect(await loopsAccepted(json(429, { success: false, message: "Too many signups" }))).toBe(false);
    expect(await loopsAccepted(json(400, { success: false, message: "Invalid email" }))).toBe(false);
    expect(await loopsAccepted(new Response("oops", { status: 500 }))).toBe(false);
  });
});
