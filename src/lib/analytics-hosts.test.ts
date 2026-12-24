import { describe, expect, test } from "vitest";
import { ANALYTICS_HOSTS, isAnalyticsHost } from "./analytics-hosts";

/**
 * Analytics report into Therese's real Google Analytics and Clarity accounts,
 * so a copy of the site that is not hers must never load them. Getting this
 * wrong one way fills her numbers with our own test visits; the other way,
 * the live site stops counting visitors.
 */
describe("which addresses may load analytics", () => {
  test("her real addresses load analytics", () => {
    for (const host of [
      "theresewhite.com",
      "www.theresewhite.com",
      "book.theresewhite.com",
      "calculator.theresewhite.com",
    ]) {
      expect(isAnalyticsHost(host)).toBe(true);
    }
  });

  test("letter case does not matter", () => {
    expect(isAnalyticsHost("WWW.TheReseWhite.com")).toBe(true);
  });

  test("the staging site, the review copy and local machines do not", () => {
    for (const host of [
      "theresewhite.bahtzang.com",
      "white.pasadenaworks.com",
      "localhost",
      "127.0.0.1",
      "",
    ]) {
      expect(isAnalyticsHost(host)).toBe(false);
    }
  });

  test("look-alike addresses do not count", () => {
    for (const host of [
      "theresewhite.com.example.org",
      "evil-theresewhite.com",
      "ops.theresewhite.com",
      "crm.theresewhite.com",
    ]) {
      expect(isAnalyticsHost(host)).toBe(false);
    }
  });

  test("the list is exactly the four addresses James approved", () => {
    expect([...ANALYTICS_HOSTS].sort()).toEqual([
      "book.theresewhite.com",
      "calculator.theresewhite.com",
      "theresewhite.com",
      "www.theresewhite.com",
    ]);
  });
});
