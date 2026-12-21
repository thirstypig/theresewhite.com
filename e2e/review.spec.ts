import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

/**
 * The review copy (white.pasadenaworks.com), built with SITE_MODE=review.
 *
 * Nodding (the review tool) is always faked here (page.route); these tests
 * never reach the real one. The real password is never written in this
 * repository: run with REVIEW_PASSPHRASE=<the password> to test it against
 * the real stored hash. Without it, the tests swap in the hash of a test
 * phrase, which still proves the screen works and ignores capitals.
 */

const NODDING = "https://nodding.pasadenaworks.com";
const OLD_SERVICE = /theresewhite-review\.jimmyc316\.workers\.dev/;
const scramble = (s: string) => createHash("sha256").update("theresewhite-review:" + s.trim().toLowerCase()).digest("hex");
const REAL = process.env.REVIEW_PASSPHRASE;
const PHRASE = REAL ?? "test phrase";
const HASH = REAL
  ? JSON.parse(readFileSync(join(__dirname, "..", "review", "site", "passphrase.json"), "utf8")).hash
  : scramble(PHRASE);

/**
 * A stand-in for Nodding: a tab in its own shadow root that, like the real
 * one, ignores the page's styles (all: initial). Returns the sites it was
 * loaded for and any request to the retired comment service.
 */
async function fakeNodding(page: Page) {
  const seen = { sites: [] as (string | null)[], old: [] as string[] };
  await page.exposeFunction("__noddingLoaded", (site: string | null) => { seen.sites.push(site); });
  await page.route(`${NODDING}/**`, (route) => route.fulfill({
    contentType: "text/javascript",
    body: `(() => {
      window.__noddingLoaded(document.currentScript.getAttribute("data-site"));
      const host = document.createElement("div");
      host.setAttribute("data-nodding", "");
      host.attachShadow({ mode: "open" }).innerHTML =
        '<style>:host{all:initial}button{position:fixed;right:0;top:40%;width:37px;height:112px;z-index:2147483646}</style><button>Feedback</button>';
      document.body.append(host);
    })();`,
  }));
  page.on("request", (r) => { if (OLD_SERVICE.test(r.url())) seen.old.push(r.url()); });
  if (!REAL) {
    // Swap the stored hash for the test phrase's; everything else is the real file.
    // The glob ends in * because each build adds ?v=<version> to the address.
    await page.route("**/_review/config.js*", async (route) => {
      const res = await route.fetch();
      const text = (await res.text()).replace(/"hash":"[0-9a-f]{64}"/, `"hash":"${HASH}"`);
      return route.fulfill({ response: res, body: text });
    });
  }
  return seen;
}
const nodding = (page: Page) => page.locator("[data-nodding] button");

/** Skips the password screen, as a returning reviewer would. */
async function unlocked(page: Page) {
  await page.addInitScript((h) => localStorage.setItem("tw-review-unlocked", h), HASH);
}

test.describe("password screen", () => {
  test("hides every page until the password is entered", async ({ page }) => {
    await fakeNodding(page);
    await page.goto("/about-therese/");
    await expect(page.locator("#vr-gate")).toBeVisible();
    await expect(page.locator("html")).toHaveClass(/vr-locked/);
    await expect(page.locator("#rv-tab")).toHaveCount(0);
    // Nodding draws itself outside the page's own styles, so the screen must hide it by name.
    await expect(nodding(page)).toHaveCount(1);
    await expect(nodding(page)).toBeHidden();
  });

  test("a wrong password is refused", async ({ page }) => {
    await fakeNodding(page);
    await page.goto("/");
    await page.getByLabel("Review password").fill("definitely wrong");
    await page.getByRole("button", { name: "Open the page" }).click();
    await expect(page.getByRole("alert")).toHaveText(/didn't match/);
    await expect(page.locator("#vr-gate")).toBeVisible();
  });

  for (const [label, entry] of [["lowercase", PHRASE.toLowerCase()], ["capitals", ` ${PHRASE.toUpperCase()} `]]) {
    test(`the password works in ${label}`, async ({ page }) => {
      await fakeNodding(page);
      await page.goto("/");
      await page.getByLabel("Review password").fill(entry);
      await page.getByRole("button", { name: "Open the page" }).click();
      await expect(page.locator("#vr-gate")).toHaveCount(0);
      await expect(nodding(page)).toBeVisible();
      await expect(page.locator("#rv-tab")).toBeVisible();
    });
  }
});

test("every review page is noindex", async ({ page }) => {
  await fakeNodding(page);
  for (const path of ["/", "/about-therese/", "/_review/calendar.html"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
});

test("Nodding loads for Therese's site on every kind of page, and nothing calls the old comment service", async ({ page }) => {
  await unlocked(page);
  const seen = await fakeNodding(page);
  const paths = ["/", "/questions/", "/services/", "/post/why-hr-cant-be-the-mediator/", "/design/homepage-v2/", "/_review/calendar.html"];
  for (const path of paths) {
    await page.goto(path);
    await expect(nodding(page)).toBeVisible();
  }
  expect(seen.sites).toEqual(paths.map(() => "therese-white"));
  expect(seen.old).toEqual([]);
});

for (const [width, height] of [[1440, 900], [1280, 640], [390, 844]]) {
  test(`the To do tab sits below Nodding's, clear of it, at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await unlocked(page);
    await fakeNodding(page);
    await page.goto("/");
    const fb = (await nodding(page).boundingBox())!;
    const todo = (await page.locator("#rv-tab").boundingBox())!;
    expect(todo.y).toBeGreaterThanOrEqual(fb.y + fb.height);
    expect(todo.y + todo.height).toBeLessThanOrEqual(height);
    expect(Math.round(todo.x + todo.width)).toBe(width);
  });
}

test("Nodding steps aside while the To do list is open, and comes back", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/");
  await page.locator("#rv-tab").click();
  await expect(page.locator("#rv-panel")).toContainText("Questions for Therese");
  await expect(nodding(page)).toBeHidden();
  await page.getByRole("button", { name: "Close the to-do list" }).click();
  await expect(nodding(page)).toBeVisible();
});

test("on a phone, a page opened from the To do list is not hidden behind the panel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/");
  await page.locator("#rv-tab").click();
  await page.locator("#rv-panel").getByRole("link", { name: "Questions for Therese" }).first().click();
  await page.waitForURL("**/questions/");
  await expect(page.locator("#rv-tab")).toBeVisible();
  await expect(page.locator("#rv-panel")).toBeHidden();
});

test("on a computer, an open To do list stays open on the next page", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/");
  await page.locator("#rv-tab").click();
  await page.reload();
  await expect(page.locator("#rv-panel")).toBeVisible();
});

test("the review copy hides the cookie question and warns that the contact form is live", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/");
  await expect(page.getByRole("dialog", { name: "Cookie preferences" })).toBeHidden();
  await page.locator("#rv-tab").click();
  await expect(page.locator("#rv-panel")).toContainText("contact form on this copy is live");
});

// ---------- the content program (2026-12-01) ----------

const DRAFT_PAGES = [
  "/services/",
  "/services/workplace-mediation/",
  "/services/conflict-coaching/",
  "/services/team-facilitation/",
  "/services/fact-finding-interviews/",
  "/services/conflict-prevention-workshops/",
  "/how-it-works/",
  "/who-i-help/",
  "/workplace-mediator-los-angeles/",
  "/resources/",
  "/resources/mediation-vs-investigation/",
  "/resources/mediation-vs-coaching/",
  "/post/the-most-expensive-way-to-end-a-conflict/",
  "/post/why-hr-cant-be-the-mediator/",
  "/design/homepage-v2/",
];

for (const path of DRAFT_PAGES) {
  test(`${path} is marked as a draft and says where to approve it, with one h1`, async ({ page }) => {
    await unlocked(page);
    await fakeNodding(page);
    await page.goto(path);
    const banner = page.locator("[data-review-banner]");
    await expect(banner).toContainText("Draft — not published");
    await expect(banner).toContainText("open the Feedback tab, then Review");
    // Only a named approver, signed in to Nodding, can approve now.
    await expect(banner.getByRole("button")).toHaveCount(0);
    await expect(page.locator("h1")).toHaveCount(1);
  });
}

test("the version 2 homepage design is on the review copy without the admin password", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/design/homepage-v2/");
  await expect(page.getByText("Enter the admin password")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // The review copy's proposed menus and buttons must not redraw the design being judged.
  await expect(page.locator("[data-proposed-menu], [data-proposed-header], [data-proposed-footer], [data-proposed-button], [data-proposed-band], [data-proposed-link]")).toHaveCount(0);
});

test("on a phone the draft banner stays short", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlocked(page);
  await fakeNodding(page);
  // The most questions of any page, so the longest banner.
  await page.goto("/how-it-works/");
  const box = await page.locator("[data-review-banner]").boundingBox();
  expect(box!.height).toBeLessThanOrEqual(110);
});

test("a banner names the questions its approval waits for, as the page's highlights do", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/how-it-works/");
  const banner = page.locator("[data-review-banner]");
  await expect(banner).toContainText("Approval waits for answers to Q10, Q6, Q16, Q9.");
  await expect(banner.locator("a[href='/questions/#q9']")).toBeVisible();
  await page.goto("/resources/");
  await expect(banner).not.toContainText("Approval waits");
});

test("the questions page is for reading: it says to answer in the Feedback tab and has no form of its own", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/questions/");
  const doc = page.locator("[data-review-draft='questions']");
  await expect(doc).toContainText("open the yellow Feedback tab on the right and choose Questions");
  await expect(doc.locator("input, textarea, button")).toHaveCount(0);
  await expect(page.locator(".rvq-unsent")).toHaveCount(0);
});

test("an answer started in the old form and never sent is shown, not lost", async ({ page }) => {
  await unlocked(page);
  await page.addInitScript(() => localStorage.setItem("tw-review-answer-draft:7", JSON.stringify({ picks: ["Add both of those"], text: "<b>Coaching</b> too" })));
  await fakeNodding(page);
  await page.goto("/questions/");
  await expect(page.locator("#q7 .rvq-unsent")).toContainText("Add both of those");
  // Shown as typed, never as HTML.
  await expect(page.locator("#q7 .rvq-unsent")).toContainText("<b>Coaching</b> too");
  await expect(page.locator(".rvq-unsent")).toHaveCount(1);
});

test("a blog post on the calendar is approved on its own page, where its questions are listed", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/_review/calendar.html");
  const blog = page.locator("#blog-most-expensive-way-to-end-a-conflict [data-review-banner]");
  await expect(blog.getByRole("link", { name: "Open the post to approve it" })).toBeVisible();
  await expect(blog.getByRole("button")).toHaveCount(0);
});

test('"to confirm" highlights are yellow and link to their question', async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/post/the-most-expensive-way-to-end-a-conflict/");
  const gap = page.locator('[data-review-gap="Q3"]').first();
  await expect(gap).toHaveAttribute("href", "/questions/#q3");
  await expect(gap).toHaveCSS("background-color", "rgb(255, 243, 163)");
  await page.goto("/questions/");
  await expect(page.locator("#q3")).toContainText("Q3.");
  await expect(page.locator("section.rvd-q")).toHaveCount(18);
});

test("the content calendar lists every post by date, LinkedIn in full with a character count", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/_review/calendar.html");
  const posts = page.locator("section.post");
  await expect(posts).toHaveCount(10);
  await expect(posts.first()).toContainText("Tue, Dec 8, 2026");
  await expect(posts.first()).toContainText("LinkedIn");
  await expect(posts.first().locator(".post-tools")).toContainText(/\d+ of 3000 characters/);
  await expect(page.locator("#li-02-grudge-tax [data-review-banner]")).toContainText("Approval waits for answers to Q2, Q1.");
  await expect(page.locator("#li-02-grudge-tax .rvd-gap").first()).toHaveAttribute("href", /\/questions\/#q\d+/);
  await expect(page.locator("#blog-most-expensive-way-to-end-a-conflict a").first()).toHaveAttribute("href", "/post/the-most-expensive-way-to-end-a-conflict/");
});

test("the calendar is behind the password screen", async ({ page }) => {
  await fakeNodding(page);
  await page.goto("/_review/calendar.html");
  await expect(page.locator("#vr-gate")).toBeVisible();
});

test("the proposed menu replaces the live one: five links, one booking button, a yellow proposal tag", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/about-therese/");
  const menu = page.locator("nav[aria-label='Main'] [data-proposed-menu]");
  await expect(menu).toBeVisible();
  // One PROPOSAL tag for the whole header bar, which is white with an unframed logo.
  await expect(page.locator("[data-proposed-header] > [data-proposed-badge]")).toHaveText("Proposal");
  expect(await page.locator("header").evaluate((h) => getComputedStyle(h).backgroundColor)).toBe("rgb(255, 255, 255)");
  expect(await page.getByRole("link", { name: "L. Therese White, home" }).evaluate((a) => getComputedStyle(a).boxShadow)).toBe("none");
  for (const label of ["Services", "How It Works", "Resources", "About", "Contact"]) {
    await expect(menu.getByRole("link", { name: label, exact: true })).toBeVisible();
  }
  await expect(menu.locator("a.rvp-top")).toHaveCount(5);
  // The booking button goes to Calendly, like the live site's assessment button.
  await expect(menu.getByRole("link", { name: "Book an Assessment" })).toHaveAttribute("href", /^https:\/\/calendly\.com\//);
  // Menu items are plain text links; only the booking button is filled.
  const bg = await menu.getByRole("link", { name: "Services", exact: true }).evaluate((a) => getComputedStyle(a).backgroundColor);
  expect(bg).toBe("rgba(0, 0, 0, 0)");
  // Lists open on hover, and on a click of the arrow for touch screens.
  await menu.getByRole("link", { name: "Services", exact: true }).hover();
  await expect(menu.getByRole("link", { name: "Workplace mediation" })).toBeVisible();
  await page.mouse.move(5, 600);
  const aboutArrow = menu.getByRole("button", { name: "Show About pages" });
  await aboutArrow.click();
  await expect(aboutArrow).toHaveAttribute("aria-expanded", "true");
  await expect(menu.getByRole("link", { name: "Who I Help" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(aboutArrow).toHaveAttribute("aria-expanded", "false");
});

test("the proposed footer is one footer: band, contact and three link columns, then a legal bar, nothing twice", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/about-therese/");
  const footer = page.locator("footer");
  const proposal = footer.locator("[data-proposed-footer]");
  await expect(footer.locator(":scope > [data-proposed-badge]")).toHaveText("Proposal");
  await expect(proposal.locator("summary")).toHaveText(["Services", "Resources", "About"]);
  await expect(proposal.locator("details li a")).toHaveCount(16);
  // The old contact and legal row is replaced, so each appears once on screen.
  await expect(footer.getByRole("link", { name: "Privacy Policy" }).filter({ visible: true })).toHaveCount(1);
  await expect(footer.locator("a[href^='mailto:']").filter({ visible: true })).toHaveCount(1);
  await expect(footer.locator("a[data-proposed-location]")).toHaveAttribute("href", "/workplace-mediator-los-angeles/");
  // The band's button says what it does.
  await expect(footer.locator("[data-proposed-band] a")).toHaveText("Book your assessment");
  // Order: the booking band first, then the proposal.
  expect(await proposal.evaluate((n) => n.previousElementSibling === n.parentElement!.firstElementChild)).toBe(true);
  // The menu uses the site's Arial, not the old serif.
  const font = await page.locator("nav[aria-label='Main'] a.rvp-top").first().evaluate((a) => getComputedStyle(a).fontFamily);
  expect(font).toMatch(/^Arial/);
});

test("on a phone the footer's link groups start closed and open on tap", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/about-therese/");
  const proposal = page.locator("footer [data-proposed-footer]");
  await expect(proposal.getByRole("link", { name: "Workplace mediation" })).toBeHidden();
  await proposal.locator("summary", { hasText: "Services" }).click();
  await expect(proposal.getByRole("link", { name: "Workplace mediation" })).toBeVisible();
});

test("on a phone the proposed menu's lists start closed and open on tap", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/about-therese/");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const menu = page.locator("#wix-phone-menu [data-proposed-menu]");
  await expect(menu.getByRole("link", { name: "Services", exact: true })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Workplace mediation" })).toBeHidden();
  await menu.getByRole("button", { name: "Show Services pages" }).click();
  await expect(menu.getByRole("link", { name: "Workplace mediation" })).toBeVisible();
  const cta = menu.getByRole("link", { name: "Book an Assessment" });
  expect(await cta.evaluate((a) => getComputedStyle(a).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
});

test("draft pages keep text lines to a readable width and show list bullets", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/how-it-works/");
  const p = page.locator(".rvd-wrap > p").first();
  expect((await p.boundingBox())!.width).toBeLessThanOrEqual(641);
  const ul = page.locator(".rvd ul:not(.rvd-steps)").first();
  if (await ul.count()) expect(await ul.evaluate((n) => getComputedStyle(n).listStyleType)).toBe("disc");
});

test("the first mention of a service links to its page, with a visible proposal underline", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/about-therese/");
  const links = page.locator("main a[data-proposed-link]");
  await expect(links.first()).toHaveAttribute("href", /^\/services\/[a-z-]+\/$/);
  // Only the first mention of each service is linked.
  const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(new Set(hrefs).size).toBe(hrefs.length);
  // Whole words only: "pre-mediation" on this page is not a mention of the service.
  const glued = await links.evaluateAll((as) =>
    as.filter((a) => /[\w-]$/.test(a.previousSibling?.textContent ?? "") || /^[\w-]/.test(a.nextSibling?.textContent ?? "")).length);
  expect(glued).toBe(0);
  // Not in large display text, where a link can make a line wrap.
  await page.goto("/");
  // The hero's "Click Here" booking button is proposed as "Book your assessment".
  await expect(page.locator("main a[data-proposed-button]").first()).toContainText("Book your assessment");
  const big = await page.locator("main a[data-proposed-link]").evaluateAll((as) =>
    as.filter((a) => parseFloat(getComputedStyle(a.parentElement!).fontSize) >= 20).length);
  expect(big).toBe(0);
  // Also on the FAQ, where the mentions sit inside the answers.
  await page.goto("/services-3/");
  await expect(page.locator("main a[data-proposed-link]").first()).toHaveAttribute("href", /^\/services\/[a-z-]+\/$/);
});

test("the To do tab lists pages, blog posts and LinkedIn posts with their dates", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  await page.goto("/");
  await page.locator("#rv-tab").click();
  const panel = page.locator("#rv-panel");
  for (const label of ["Questions to answer", "Plans", "Draft pages", "Blog posts", "LinkedIn posts"]) {
    await expect(panel).toContainText(label);
  }
  await expect(panel).toContainText("Planned: Tue, Dec 8, 2026");
});

// A general check that draft pages load cleanly. It does NOT reproduce the
// React error #418 seen on white.pasadenaworks.com draft posts on 2026-12-01:
// that depends on network timing, and this local server is too fast (verified:
// it passes with the old scripts too). Check that one on the live review copy.
test("draft pages load without page errors", async ({ page }) => {
  await unlocked(page);
  await fakeNodding(page);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message.slice(0, 80)}`));
  for (const path of ["/post/the-most-expensive-way-to-end-a-conflict/", "/post/why-hr-cant-be-the-mediator/", "/services/", "/how-it-works/"]) {
    await page.goto(path);
    await page.waitForTimeout(1500);
  }
  expect(errors).toEqual([]);
});
