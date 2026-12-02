import { expect, test } from "@playwright/test";

/**
 * The production build must carry none of the review copy's tools: no
 * password screen, no Feedback or Review tab, no review files, no calls to
 * the comment service.
 */

const PAGES = ["/", "/about/", "/blog/", "/contact/"];

for (const path of PAGES) {
  test(`${path} has no review tools`, async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (r) => requests.push(r.url()));
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(await page.locator("#vr-gate, #vr-tab, #vr-panel, #rv-tab, #rv-panel, #vr-pins, [data-review-tab], [data-review-gap]").count()).toBe(0);
    expect(await page.locator('script[src^="/_review/"]').count()).toBe(0);
    expect(await page.evaluate(() => "TW_REVIEW" in window || "TWReviewModel" in window)).toBe(false);
    expect(requests.filter((u) => u.includes("/_review/") || u.includes("workers.dev"))).toEqual([]);
    await expect(page.locator("body")).toBeVisible();
  });
}

test("the review files and feedback log are not published", async ({ page }) => {
  for (const path of ["/_review/gate.js", "/_review/comments.html", "/_review/config.js"]) {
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
