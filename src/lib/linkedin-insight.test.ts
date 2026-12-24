import { afterEach, describe, expect, test, vi } from "vitest";
import { analyticsAllowed } from "./analytics-hosts";
import {
  LINKEDIN_INSIGHT_SRC,
  LINKEDIN_PARTNER_ID,
  linkedInPartnerIdForBuild,
  loadLinkedInInsight,
  validLinkedInPartnerId,
} from "./linkedin-insight";

/**
 * The LinkedIn Insight Tag reports Therese's visitors to LinkedIn, so it must
 * stay off until James puts in the real Partner ID, and even then load only
 * under the same rule as Google Analytics: consent, a production build, and
 * one of her real addresses.
 */

afterEach(() => vi.restoreAllMocks());

/** A stand-in for the browser's window and document, enough for the loader. */
function fakePage() {
  const added: { id: string; type: string; async: boolean; src: string }[] = [];
  const win: Record<string, unknown> = {};
  const doc = {
    getElementById: (id: string) => added.find((s) => s.id === id) ?? null,
    createElement: () => ({ id: "", type: "", async: false, src: "" }),
    head: { appendChild: (node: (typeof added)[number]) => added.push(node) },
  };
  return { win, doc, added };
}

/**
 * What the consent banner does on a page view: load the tag only when the
 * shared analytics rule allows it and the build has a usable Partner ID.
 */
function pageView(opts: {
  rawId: string;
  review?: boolean;
  decision: "granted" | "denied" | null;
  isProduction: boolean;
  hostname: string;
}) {
  const page = fakePage();
  const id = linkedInPartnerIdForBuild(opts.rawId, opts.review ?? false);
  if (id && analyticsAllowed(opts)) loadLinkedInInsight(id, page.win, page.doc);
  return page;
}

describe("the Partner ID", () => {
  test("is still the placeholder, so the tag is off today", () => {
    expect(LINKEDIN_PARTNER_ID).toBe("PLACEHOLDER");
    expect(validLinkedInPartnerId(LINKEDIN_PARTNER_ID)).toBeNull();
  });

  test("the placeholder and an empty value mean off, without a warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(validLinkedInPartnerId("PLACEHOLDER")).toBeNull();
    expect(validLinkedInPartnerId("")).toBeNull();
    expect(validLinkedInPartnerId("  ")).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  test("5 to 10 digits is a real ID", () => {
    expect(validLinkedInPartnerId("12345")).toBe("12345");
    expect(validLinkedInPartnerId("1234567")).toBe("1234567");
    expect(validLinkedInPartnerId("1234567890")).toBe("1234567890");
    expect(validLinkedInPartnerId(" 1234567 ")).toBe("1234567");
  });

  test("anything else means off, with a warning naming the file to fix", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const bad of [
      "1234",
      "12345678901",
      "12a4567",
      "-1234567",
      "1234567.0",
      "https://www.linkedin.com/campaignmanager/accounts/1234567",
      '1234567"; alert(1); "',
    ]) {
      expect(validLinkedInPartnerId(bad)).toBeNull();
    }
    expect(warn).toHaveBeenCalledTimes(7);
    expect(String(warn.mock.calls[0][0])).toContain("src/lib/linkedin-insight.ts");
  });

  test("the review copy never gets an ID, even a real one", () => {
    expect(linkedInPartnerIdForBuild("1234567", true)).toBeNull();
    expect(linkedInPartnerIdForBuild("1234567", false)).toBe("1234567");
  });
});

describe("the loader", () => {
  test("adds LinkedIn's script and records the Partner ID, as LinkedIn's snippet does", () => {
    const { win, doc, added } = fakePage();
    loadLinkedInInsight("1234567", win, doc);
    expect(added).toHaveLength(1);
    expect(added[0]).toMatchObject({ src: LINKEDIN_INSIGHT_SRC, async: true });
    expect(LINKEDIN_INSIGHT_SRC).toBe("https://snap.licdn.com/li.lms-analytics/insight.min.js");
    expect(win._linkedin_partner_id).toBe("1234567");
    expect(win._linkedin_data_partner_ids).toEqual(["1234567"]);
    expect(typeof win.lintrk).toBe("function");
  });

  test("adds the script only once", () => {
    const { win, doc, added } = fakePage();
    loadLinkedInInsight("1234567", win, doc);
    loadLinkedInInsight("1234567", win, doc);
    expect(added).toHaveLength(1);
    expect(win._linkedin_data_partner_ids).toEqual(["1234567"]);
  });
});

describe("when the tag loads", () => {
  const allowed = {
    decision: "granted" as const,
    isProduction: true,
    hostname: "calculator.theresewhite.com",
  };

  test("with a real ID, consent, a production build and her real address: it loads", () => {
    for (const hostname of [
      "theresewhite.com",
      "www.theresewhite.com",
      "book.theresewhite.com",
      "calculator.theresewhite.com",
    ]) {
      const { added } = pageView({ ...allowed, hostname, rawId: "1234567" });
      expect(added.map((s) => s.src)).toEqual([LINKEDIN_INSIGHT_SRC]);
    }
  });

  test("with the placeholder ID: never, even when everything else allows it", () => {
    expect(pageView({ ...allowed, rawId: "PLACEHOLDER" }).added).toEqual([]);
  });

  test("in the review copy: never", () => {
    expect(pageView({ ...allowed, rawId: "1234567", review: true }).added).toEqual([]);
  });

  test("without consent: never", () => {
    expect(pageView({ ...allowed, rawId: "1234567", decision: null }).added).toEqual([]);
    expect(pageView({ ...allowed, rawId: "1234567", decision: "denied" }).added).toEqual([]);
  });

  test("in a development build: never", () => {
    expect(pageView({ ...allowed, rawId: "1234567", isProduction: false }).added).toEqual([]);
  });

  test("on localhost, the staging site or the review copy's address: never", () => {
    for (const hostname of [
      "localhost",
      "127.0.0.1",
      "theresewhite.bahtzang.com",
      "white.pasadenaworks.com",
      "",
    ]) {
      expect(pageView({ ...allowed, rawId: "1234567", hostname }).added).toEqual([]);
    }
  });
});

describe("the shared analytics rule", () => {
  test("needs all three: consent, production build, real address", () => {
    const ok = { decision: "granted" as const, isProduction: true, hostname: "book.theresewhite.com" };
    expect(analyticsAllowed(ok)).toBe(true);
    expect(analyticsAllowed({ ...ok, decision: null })).toBe(false);
    expect(analyticsAllowed({ ...ok, decision: "denied" })).toBe(false);
    expect(analyticsAllowed({ ...ok, isProduction: false })).toBe(false);
    expect(analyticsAllowed({ ...ok, hostname: "theresewhite.bahtzang.com" })).toBe(false);
  });
});
