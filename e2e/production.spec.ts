import { expect, test } from "@playwright/test";

/**
 * The production build must carry none of the review copy's tools: no
 * password screen, no Nodding, no To do tab, no review files, no calls to
 * the old comment service.
 */

const PAGES = ["/", "/about/", "/blog/", "/contact/"];

for (const path of PAGES) {
  test(`${path} has no review tools`, async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (r) => requests.push(r.url()));
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(await page.locator("#vr-gate, #vr-tab, #vr-panel, #rv-tab, #rv-panel, #vr-pins, [data-review-tab], [data-review-gap], [data-nodding], script[src*=nodding]").count()).toBe(0);
    expect(await page.locator('script[src^="/_review/"]').count()).toBe(0);
    expect(await page.evaluate(() => "TW_REVIEW" in window || "TWReviewModel" in window)).toBe(false);
    expect(requests.filter((u) => u.includes("/_review/") || u.includes("workers.dev"))).toEqual([]);
    await expect(page.locator("body")).toBeVisible();
  });
}

test("the content program's drafts don't exist in production", async ({ page }) => {
  for (const path of [
    "/how-it-works/", "/who-i-help/", "/workplace-mediator-los-angeles/", "/resources/", "/questions/",
    "/resources/mediation-vs-investigation/", "/resources/mediation-vs-coaching/",
    "/services/workplace-mediation/", "/services/conflict-coaching/",
    "/post/the-most-expensive-way-to-end-a-conflict/", "/post/why-hr-cant-be-the-mediator/",
  ]) {
    const res = await page.request.get(path);
    expect(res.status(), path).toBe(404);
  }
});

test("/services/ is still the older page, with no draft, banner, highlight or proposed menu", async ({ page }) => {
  await page.goto("/services/");
  expect(await page.locator("[data-review-draft], [data-review-banner], [data-review-gap], .rvd-gap, [data-proposed-menu], [data-proposed-footer], [data-proposed-link]").count()).toBe(0);
  await expect(page.locator("h1")).toHaveText("The fix fits the conflict");
});

test("the blog lists only published posts", async ({ page }) => {
  await page.goto("/blog/");
  await expect(page.locator('a[href*="the-most-expensive-way-to-end-a-conflict"], a[href*="why-hr-cant-be-the-mediator"]')).toHaveCount(0);
  await expect(page.locator("[data-proposed-menu]")).toHaveCount(0);
});

test("the review files and feedback log are not published", async ({ page }) => {
  for (const path of ["/_review/gate.js", "/_review/comments.html", "/_review/config.js", "/_review/approvals.js", "/_review/proposals.js", "/_review/calendar.html", "/_review/calendar-data.js"]) {
    const res = await page.request.get(path);
    expect(res.status(), path).toBe(404);
  }
});

test("the robots tag is the production one, not the review copy's", async ({ page }) => {
  await page.goto("/");
  // This build is for theresewhite.bahtzang.com, which is not the live
  // domain, so it is noindex for that reason. The review build adds nothing.
  const robots = await page.locator('meta[name="robots"]').getAttribute("content");
  expect(robots).toBe("noindex, nofollow");
  expect(await page.locator('meta[name="robots"]').count()).toBe(1);
});

test("the homepage's opening paragraph fits in three lines, clear of the stat buttons, as on Wix", async ({ page }) => {
  await page.goto("/");
  const lead = page.locator("p", { hasText: "truly honest conversation" });
  const box = (await lead.boundingBox())!;
  // Three lines at 36.4px each is about 109px; a fourth line (the 2026-12-01 bug) makes it about 146px.
  expect(box.height).toBeLessThan(115);
  const pill = (await page.locator("p", { hasText: "30+ Years" }).first().boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(pill.y);
});

// Analytics report into Therese's real Google Analytics and Clarity accounts,
// so they load only on her real addresses (src/lib/analytics-hosts.ts). These
// tests run on 127.0.0.1, so even after Accept nothing may load or be sent.
// The banner itself still shows and still records the choice.
test("accepting cookies away from her real addresses loads no analytics", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/");
  const banner = page.getByRole("dialog", { name: "Cookie preferences" });
  await expect(banner).toBeVisible();
  await banner.getByRole("button", { name: "Accept" }).click();
  await expect(banner).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem("tw-analytics-consent"))).toBe("granted");
  await page.reload();
  await page.waitForLoadState("networkidle");
  expect(requests.filter((u) => /googletagmanager|google-analytics|clarity\.ms/.test(u))).toEqual([]);
  expect(await page.locator('script[src*="googletagmanager"], script#ms-clarity').count()).toBe(0);
});

// The LinkedIn Insight Tag is prepared but off until James puts the real
// Partner ID into src/lib/linkedin-insight.ts. With the placeholder, nothing
// of it may appear, even on one of her real addresses after Accept.
test("with the placeholder LinkedIn ID, the cookie banner says nothing about LinkedIn", async ({ page }) => {
  await page.goto("/");
  const banner = page.getByRole("dialog", { name: "Cookie preferences" });
  await expect(banner).toBeVisible();
  await expect(banner).not.toContainText("LinkedIn");
  expect(await page.content()).not.toContain("snap.licdn.com");
});

test("with the placeholder LinkedIn ID, even her real address after Accept loads no LinkedIn tag", async ({ page, baseURL }) => {
  // Serve the built site as if it were calculator.theresewhite.com, so the
  // address check passes. Every request to Google, Clarity or LinkedIn is
  // stopped here, so this test never reaches her real accounts.
  const sent: string[] = [];
  await page.route(/googletagmanager|google-analytics|clarity\.ms|licdn\.com|ads\.linkedin\.com/, (route) => {
    sent.push(route.request().url());
    return route.abort();
  });
  await page.route("http://calculator.theresewhite.com/**", async (route) => {
    const url = new URL(route.request().url());
    // Fetched by Node, not the browser, so the reload below can't discard it.
    const response = await fetch(`${baseURL}${url.pathname}${url.search}`);
    const body = Buffer.from(await response.arrayBuffer());
    const contentType = response.headers.get("content-type") ?? undefined;
    // A request cut short by the reload can't be answered; that's fine.
    await route.fulfill({ status: response.status, contentType, body }).catch(() => {});
  });
  await page.goto("http://calculator.theresewhite.com/");
  await page.getByRole("dialog", { name: "Cookie preferences" }).getByRole("button", { name: "Accept" }).click();
  await page.reload();
  // Google Analytics does try to load here, which proves consent, the
  // production build and the address check all passed...
  await expect.poll(() => sent.some((u) => /googletagmanager/.test(u))).toBe(true);
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(1);
  // ...and LinkedIn still does not, because its ID is the placeholder.
  expect(sent.filter((u) => /licdn\.com|ads\.linkedin\.com/.test(u))).toEqual([]);
  await expect(page.locator("script#linkedin-insight")).toHaveCount(0);
  expect(await page.evaluate(() => "_linkedin_partner_id" in window)).toBe(false);
});
