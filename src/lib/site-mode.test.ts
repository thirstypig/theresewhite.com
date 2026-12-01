import { describe, expect, test } from "vitest";
import { allowIndexing, REVIEW, REVIEW_ORIGIN } from "./site-mode";

describe("site mode", () => {
  test("a build is production unless SITE_MODE says review", () => {
    expect(REVIEW).toBe(process.env.SITE_MODE === "review");
  });

  test("the review copy is never indexed, even on the real domain", () => {
    expect(allowIndexing(true, true)).toBe(false);
    expect(allowIndexing(false, true)).toBe(false);
  });

  test("production on the real domain is indexed, and staging is not", () => {
    expect(allowIndexing(true, false)).toBe(true);
    expect(allowIndexing(false, false)).toBe(false);
  });

  test("the review address is the pasadenaworks staging subdomain", () => {
    expect(REVIEW_ORIGIN).toBe("https://white.pasadenaworks.com");
  });
});
