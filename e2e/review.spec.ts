import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { QUESTIONS_TOTAL } from "../src/review/questions";

/**
 * The review copy (white.pasadenaworks.com), built with SITE_MODE=review.
 *
 * The comment service is always faked here (page.route); these tests never
 * reach the real Worker. The real password is never written in this
 * repository: run with REVIEW_PASSPHRASE=<the password> to test it against
 * the real stored hash. Without it, the tests swap in the hash of a test
 * phrase, which still proves the screen works and ignores capitals.
 */

const API = "https://theresewhite-review.jimmyc316.workers.dev";
const scramble = (s: string) => createHash("sha256").update("theresewhite-review:" + s.trim().toLowerCase()).digest("hex");
const REAL = process.env.REVIEW_PASSPHRASE;
const PHRASE = REAL ?? "test phrase";
const HASH = REAL
  ? JSON.parse(readFileSync(join(__dirname, "..", "review", "site", "passphrase.json"), "utf8")).hash
  : scramble(PHRASE);

type Comment = { id: string; text: string; createdAt: string; thread: string; xPercent?: number; yPercent?: number; resolvedAt?: string };

/** A fake comment service. Returns what it received, so tests can check it. */
async function fakeWorker(page: Page, seed: Comment[] = [], approvalsSeed: Record<string, Approval> = {}) {
  const store: Comment[] = [...seed];
  const posted: Record<string, unknown>[] = [];
  const approvals: Record<string, Approval> = { ...approvalsSeed };
  const approvalPosts: Record<string, unknown>[] = [];
  await page.route(`${API}/**`, async (route) => {
    const url = new URL(route.request().url());
    const headers = { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" };
    if (url.pathname === "/approvals") {
      if (route.request().method() === "POST") {
        const body = route.request().postDataJSON();
        approvalPosts.push(body);
        approvals[body.id] = { status: "approved", by: body.approver, at: "2026-12-03T18:00:00.000Z" };
        return route.fulfill({ headers, body: JSON.stringify({ record: approvals[body.id] }) });
      }
      return route.fulfill({ headers, body: JSON.stringify({ approvals }) });
    }
    if (route.request().method() === "POST" && url.pathname === "/comments") {
      const body = route.request().postDataJSON();
      posted.push(body);
      const c = { id: `c${store.length + 1}`, createdAt: new Date().toISOString(), ...body };
      store.push(c);
      return route.fulfill({ status: 201, headers, body: JSON.stringify({ comment: c }) });
    }
    if (url.pathname === "/comments/all") return route.fulfill({ headers, body: JSON.stringify({ comments: store }) });
    const thread = url.searchParams.get("thread");
    return route.fulfill({ headers, body: JSON.stringify({ comments: store.filter((c) => c.thread === thread) }) });
  });
  if (!REAL) {
    // Swap the stored hash for the test phrase's; everything else is the real file.
    // The glob ends in * because each build adds ?v=<version> to the address.
    await page.route("**/_review/config.js*", async (route) => {
      const res = await route.fetch();
      const text = (await res.text()).replace(/"hash":"[0-9a-f]{64}"/, `"hash":"${HASH}"`);
      return route.fulfill({ response: res, body: text });
    });
  }
  return { store, posted, approvals, approvalPosts };
}

type Approval = { status: string; by?: string; at?: string; postedAt?: string };

/** An answer to every question, as if the answer form had been used. */
const ALL_ANSWERED: Comment[] = Array.from({ length: QUESTIONS_TOTAL }, (_, i) => ({
  thread: "white:en:questions-answers", id: `a${i + 1}`, text: `[Q${i + 1}] Answered.`, createdAt: "2026-12-02T18:00:00.000Z",
}));

/** Skips the password screen, as a returning reviewer would. */
async function unlocked(page: Page) {
  await page.addInitScript((h) => localStorage.setItem("tw-review-unlocked", h), HASH);
}

test.describe("password screen", () => {
  test("hides every page until the password is entered", async ({ page }) => {
    await fakeWorker(page);
    await page.goto("/about-therese/");
    await expect(page.locator("#vr-gate")).toBeVisible();
    await expect(page.locator("html")).toHaveClass(/vr-locked/);
    await expect(page.locator("#vr-tab")).toHaveCount(0);
  });

  test("a wrong password is refused", async ({ page }) => {
    await fakeWorker(page);
    await page.goto("/");
    await page.getByLabel("Review password").fill("definitely wrong");
    await page.getByRole("button", { name: "Open the page" }).click();
    await expect(page.getByRole("alert")).toHaveText(/didn't match/);
    await expect(page.locator("#vr-gate")).toBeVisible();
  });

  for (const [label, entry] of [["lowercase", PHRASE.toLowerCase()], ["capitals", ` ${PHRASE.toUpperCase()} `]]) {
    test(`the password works in ${label}`, async ({ page }) => {
      await fakeWorker(page);
      await page.goto("/");
      await page.getByLabel("Review password").fill(entry);
      await page.getByRole("button", { name: "Open the page" }).click();
      await expect(page.locator("#vr-gate")).toHaveCount(0);
      await expect(page.locator("#vr-tab")).toBeVisible();
      await expect(page.locator("#rv-tab")).toBeVisible();
    });
  }
});

test("every review page is noindex", async ({ page }) => {
  await fakeWorker(page);
  for (const path of ["/", "/about-therese/", "/_review/comments.html"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
});

test("both tabs sit on the right edge, Feedback above Review, large enough to hit", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
  await page.goto("/");
  const fb = (await page.locator("#vr-tab").boundingBox())!;
  const rv = (await page.locator("#rv-tab").boundingBox())!;
  expect(Math.round(fb.x + fb.width)).toBe(1440);
  expect(Math.round(rv.x + rv.width)).toBe(1440);
  expect(fb.y + fb.height).toBeLessThanOrEqual(rv.y);
  expect(fb.width).toBeGreaterThanOrEqual(44);
  await expect(page.locator("#vr-tab")).toHaveCSS("background-color", "rgb(91, 33, 182)");
  await expect(page.locator("#rv-tab")).toHaveCSS("background-color", "rgb(22, 101, 52)");
});

test("the Feedback panel opens with instructions and a link to the feedback log", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
  await page.goto("/about-therese/");
  await page.locator("#vr-tab").click();
  const panel = page.locator("#vr-panel");
  await expect(panel).toBeVisible();
  await expect(panel.locator("summary")).toHaveText("Instructions");
  await expect(panel).toContainText("Pin on page");
  await expect(panel).toContainText("Addressed");
  await expect(panel.getByRole("link", { name: /every comment/ })).toHaveAttribute("href", "/_review/comments.html");
  // Opening the Review tab closes Feedback: one panel at a time.
  await page.getByRole("button", { name: "Close feedback" }).click();
  await page.locator("#rv-tab").click();
  await expect(page.locator("#rv-panel")).toBeVisible();
  await expect(page.locator("#rv-panel")).toContainText("Questions for Therese");
  await expect(page.locator("#vr-panel")).toBeHidden();
});

test("with one panel open, the other tab can still be clicked to switch straight to it", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
  await page.goto("/");
  await page.locator("#vr-tab").click();
  await expect(page.locator("#vr-panel")).toBeVisible();
  // No closing first: before 2026-12-01 the open Feedback panel covered this tab.
  await page.locator("#rv-tab").click();
  await expect(page.locator("#rv-panel")).toBeVisible();
  await expect(page.locator("#vr-panel")).toBeHidden();
  await page.locator("#vr-tab").click();
  await expect(page.locator("#vr-panel")).toBeVisible();
  await expect(page.locator("#rv-panel")).toBeHidden();
});

for (const width of [390, 320]) {
  test(`on a ${width}px phone, an open panel leaves the other tab in reach`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await unlocked(page);
    await fakeWorker(page);
    await page.goto("/");
    // Until 2026-12-11 an open panel filled the phone's screen and covered the other tab.
    for (const [open, other] of [["rv", "vr"], ["vr", "rv"]]) {
      await page.locator(`#${open}-tab`).click();
      await expect(page.locator(`#${open}-panel`)).toBeVisible();
      const tab = (await page.locator(`#${other}-tab`).boundingBox())!;
      const panel = (await page.locator(`#${open}-panel`).boundingBox())!;
      expect(tab.x).toBeGreaterThanOrEqual(0);
      expect(tab.x + tab.width).toBeLessThanOrEqual(panel.x + 1);
      await page.locator(`#${other}-tab`).click({ timeout: 3000 });
      await expect(page.locator(`#${other}-panel`)).toBeVisible();
      await expect(page.locator(`#${open}-panel`)).toBeHidden();
      await page.locator(`#${other}-panel`).getByRole("button", { name: /^Close/ }).click();
    }
  });
}

test("on a phone, a page opened from the Review list is not hidden behind the panel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlocked(page);
  await fakeWorker(page);
  await page.goto("/");
  await page.locator("#rv-tab").click();
  await page.locator("#rv-panel").getByRole("link", { name: "Questions for Therese" }).first().click();
  await page.waitForURL("**/questions/");
  await expect(page.locator("#rv-tab")).toBeVisible();
  await expect(page.locator("#rv-panel")).toBeHidden();
  await page.locator("#vr-tab").click();
  await page.reload();
  await expect(page.locator("#vr-tab")).toBeVisible();
  await expect(page.locator("#vr-panel")).toBeHidden();
});

test("on a computer, an open Review panel stays open on the next page", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
  await page.goto("/");
  await page.locator("#rv-tab").click();
  await page.reload();
  await expect(page.locator("#rv-panel")).toBeVisible();
});

test("the review copy hides the cookie question and warns that the contact form is live", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
  await page.goto("/");
  await expect(page.getByRole("dialog", { name: "Cookie preferences" })).toBeHidden();
  await page.locator("#rv-tab").click();
  await expect(page.locator("#rv-panel")).toContainText("contact form on this copy is live");
});

test("a whole-page comment is saved to that page's own thread", async ({ page }) => {
  await unlocked(page);
  const worker = await fakeWorker(page);
  await page.goto("/about-therese/");
  await page.locator("#vr-tab").click();
  await page.getByLabel("Comment on this page").fill("Shorter first paragraph, please.");
  await page.getByRole("button", { name: "Add comment" }).click();
  await expect(page.locator(".vr-status")).toHaveText("Comment added.");
  expect(worker.posted).toEqual([{ thread: "white:en:about-therese", text: "Shorter first paragraph, please." }]);
  await expect(page.locator("#vr-panel .vr-list")).toContainText("Shorter first paragraph");
});

test("placing a pin on a link drops the pin instead of following the link", async ({ page }) => {
  await unlocked(page);
  const worker = await fakeWorker(page);
  await page.goto("/");
  await page.locator("#vr-tab").click();
  await page.getByRole("button", { name: "Pin on page" }).click();
  // A real link to another page, on screen and clear of the open panel.
  const target = await page.evaluate(() => {
    const a = [...document.querySelectorAll<HTMLAnchorElement>("a[href^='/']")].find((el) => {
      const r = el.getBoundingClientRect();
      // Also not covered by anything, such as the placement hint at the top.
      const onTop = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("a") === el;
      return el.getAttribute("href") !== "/" && r.width > 0 && r.height > 0 && r.top > 0 && r.bottom < innerHeight && r.right < innerWidth - 400 && onTop;
    });
    if (!a) return null;
    const r = a.getBoundingClientRect();
    return { href: a.getAttribute("href"), x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  expect(target, "a link to click").not.toBeNull();
  await page.mouse.click(target!.x, target!.y);
  await expect(page.getByLabel("Pin comment")).toBeVisible();
  expect(new URL(page.url()).pathname).toBe("/");
  await page.getByLabel("Pin comment").fill("Make this button bigger.");
  await page.getByRole("button", { name: "Save pin" }).click();
  await expect(page.locator(".vr-pin:not(.vr-draft)")).toHaveCount(1);
  expect(worker.posted[0]).toMatchObject({ thread: "white:en:home", text: "Make this button bigger." });
  expect(typeof worker.posted[0].xPercent).toBe("number");
});

test("addressed comments disappear from the page but stay in the feedback log", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page, [
    { id: "a", thread: "white:en:about-therese", text: "Still open", createdAt: "2026-12-01T18:00:00Z" },
    { id: "b", thread: "white:en:about-therese", text: "Already fixed", createdAt: "2026-12-01T17:00:00Z", resolvedAt: "2026-12-03T18:00:00Z", xPercent: 10, yPercent: 10 },
  ]);
  await page.goto("/about-therese/");
  await expect(page.locator("#vr-tab")).toHaveText("Feedback (1)");
  await expect(page.locator(".vr-pin")).toHaveCount(0);

  await page.goto("/_review/comments.html");
  await expect(page.locator("#log-counts")).toHaveText("2 comments: 1 open, 1 addressed");
  const done = page.locator('tr[data-status="addressed"]');
  await expect(done).toContainText("Already fixed");
  await expect(done).toContainText("Addressed Dec 3, 2026");
  await expect(done).toContainText("Dec 1, 2026");
  await expect(page.locator('tr[data-status="open"]')).toContainText("Still open");
  await expect(page.locator('tr[data-status="open"] a')).toHaveAttribute("href", "/about-therese/");
});

test("the feedback log is behind the password screen too", async ({ page }) => {
  await fakeWorker(page);
  await page.goto("/_review/comments.html");
  await expect(page.locator("#vr-gate")).toBeVisible();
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
  test(`${path} is marked "Not published — needs review", with one h1`, async ({ page }) => {
    await unlocked(page);
    await fakeWorker(page);
    await page.goto(path);
    const banner = page.locator("[data-review-banner]");
    await expect(banner).toContainText("Not published — needs review");
    await expect(banner.getByRole("button", { name: "Approve as Therese" })).toBeVisible();
    await expect(banner.getByRole("button", { name: "Approve as Bill" })).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);
  });
}

test("the version 2 homepage design is on the review copy without the admin password, and its comments get their own thread", async ({ page }) => {
  await unlocked(page);
  const worker = await fakeWorker(page);
  await page.goto("/design/homepage-v2/");
  await expect(page.getByText("Enter the admin password")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // The review copy's proposed menus and buttons must not redraw the design being judged.
  await expect(page.locator("[data-proposed-menu], [data-proposed-header], [data-proposed-footer], [data-proposed-button], [data-proposed-band], [data-proposed-link]")).toHaveCount(0);
  await page.locator("#vr-tab").click();
  await page.getByLabel("Comment on this page").fill("Bigger booking button.");
  await page.getByRole("button", { name: "Add comment" }).click();
  await expect(page.locator(".vr-status")).toHaveText("Comment added.");
  expect(worker.posted).toEqual([{ thread: "white:en:design_homepage-v2", text: "Bigger booking button." }]);
});

test("approving asks once more, saves who approved, and the banner and Review tab then say so", async ({ page }) => {
  await unlocked(page);
  const worker = await fakeWorker(page, ALL_ANSWERED);
  await page.goto("/how-it-works/");
  const banner = page.locator("[data-review-banner]");
  await banner.getByRole("button", { name: "Approve as Bill" }).click();
  // Nothing is saved until the second click.
  expect(worker.approvalPosts).toHaveLength(0);
  await expect(banner).toContainText("Mark this OK to post, approved by Bill?");
  await banner.getByRole("button", { name: "Yes, OK to post (Bill)" }).click();
  await expect(banner).toContainText("Approved — OK to post (by Bill, Dec 3, 2026)");
  expect(worker.approvalPosts).toEqual([{ site: "white", id: "how-it-works", approver: "Bill" }]);
  await expect(banner.getByRole("button")).toHaveCount(0);

  await page.reload();
  await page.locator("#rv-tab").click();
  await expect(page.locator('#rv-panel [data-status-for="how-it-works"]')).toHaveText("Approved — OK to post (by Bill, Dec 3, 2026)");
});

test("a double tap on Approve does not approve by accident", async ({ page }) => {
  await unlocked(page);
  const worker = await fakeWorker(page, ALL_ANSWERED);
  await page.goto("/how-it-works/");
  const banner = page.locator("[data-review-banner]");
  const approve = banner.getByRole("button", { name: "Approve as Bill" });
  await expect(approve).toBeEnabled();
  // Two quick taps on the same spot: the second lands where "Yes" now is.
  const box = (await approve.boundingBox())!;
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
  const yes = banner.getByRole("button", { name: "Yes, OK to post (Bill)" });
  await expect(yes).toBeDisabled();
  expect(worker.approvalPosts).toHaveLength(0);
  await expect(banner).toContainText("Mark this OK to post, approved by Bill?");
  // About a second later "Yes" works, and gets the keyboard focus.
  await expect(yes).toBeEnabled();
  await expect(yes).toBeFocused();
  expect(worker.approvalPosts).toHaveLength(0);
});

test("on a phone the status banner stays short, and its Approve buttons are easy to tap", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlocked(page);
  await fakeWorker(page, ALL_ANSWERED);
  await page.goto("/design/homepage-v2/");
  const banner = page.locator("[data-review-banner]");
  await expect(banner).toContainText("Not published — needs review");
  // Before the fix it was about 180px tall: a fifth of the first screen.
  const box = await banner.boundingBox();
  expect(box!.height).toBeLessThanOrEqual(110);
  for (const who of ["Therese", "Bill"]) {
    const b = await banner.getByRole("button", { name: `Approve as ${who}` }).boundingBox();
    expect(b!.height).toBeGreaterThanOrEqual(44);
  }
  // The confirmation step still fits: its question and both buttons stay visible.
  await banner.getByRole("button", { name: "Approve as Bill" }).click();
  await expect(banner.getByRole("button", { name: "Yes, OK to post (Bill)" })).toBeInViewport();
  await expect(banner.getByRole("button", { name: "Cancel" })).toBeInViewport();
});

test("Approve waits until every question on the page is answered", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
  await page.goto("/how-it-works/");
  const banner = page.locator("[data-review-banner]");
  await expect(banner.getByRole("button", { name: "Approve as Bill" })).toBeDisabled();
  await expect(banner).toContainText(/\d+ questions? left before this can be approved: Q\d+/);
  await expect(banner.locator("a[href^='/questions/#q']").first()).toBeVisible();
});

test("the questions page has choices and a box under each question, and Send answers saves them", async ({ page }) => {
  await unlocked(page);
  const worker = await fakeWorker(page);
  await page.goto("/questions/");
  await expect(page.locator("section.rvd-q fieldset.rvq-choices")).toHaveCount(QUESTIONS_TOTAL);
  await expect(page.locator("section.rvd-q textarea")).toHaveCount(QUESTIONS_TOTAL);
  // Suggestions are labeled, never ticked for her.
  await expect(page.locator("#q7 .rvq-suggested")).toHaveCount(1);
  await expect(page.locator(".rvq-choices input:checked")).toHaveCount(0);
  const send = page.locator(".rvq-send button");
  await expect(send).toBeDisabled();
  // A tick is enough on its own.
  await page.locator("#q7").getByLabel("Yes, those five are the full list").check();
  await expect(page.locator("#q7 .rvq-state")).toHaveText("Draft kept in this browser. Not sent yet.");
  await page.getByLabel("Your own words for Q7 (optional)").fill("Executive coaching is part of coaching.");
  // The draft survives a reload until it's sent.
  await page.reload();
  await expect(page.locator("#q7").getByLabel("Yes, those five are the full list")).toBeChecked();
  await expect(page.getByLabel("Your own words for Q7 (optional)")).toHaveValue("Executive coaching is part of coaching.");
  await expect(send).toHaveText("Send 1 answer");
  await send.click();
  await expect(page.locator(".rvq-send [role=status]")).toHaveText("Sent. Thank you.");
  expect(worker.posted).toEqual([{
    thread: "white:en:questions-answers",
    text: "[Q7] Yes, those five are the full list\nNote: Executive coaching is part of coaching.",
  }]);
  await expect(page.locator("#q7 .rvq-answered")).toContainText("Yes, those five are the full list");
  await expect(page.locator("#q7 input:checked")).toHaveCount(0);
  await expect(page.getByLabel("Your own words for Q7 (optional)")).toHaveValue("");
  await page.locator("#rv-tab").click();
  await expect(page.locator("#rv-panel")).toContainText(`1 of ${QUESTIONS_TOTAL} answered`);
});

test("\"Something else\" needs words in the box, and tick-all lists send every tick", async ({ page }) => {
  await unlocked(page);
  const worker = await fakeWorker(page);
  await page.goto("/questions/");
  const send = page.locator(".rvq-send button");
  await page.locator("#q3").getByLabel("Something else (type it in the box)").check();
  await expect(page.locator("#q3 .rvq-state")).toContainText("type your answer in the box");
  await expect(send).toBeDisabled();
  await page.getByLabel("Your own words for Q3 (optional)").fill("Say \"a large severance.\"");
  await expect(send).toHaveText("Send 1 answer");
  // Q13: "Don't name any industries" clears the others, and the reverse.
  const q13 = page.locator("#q13");
  await q13.getByLabel("Health care").check();
  await q13.getByLabel("Don't name any industries").check();
  await expect(q13.getByLabel("Health care")).not.toBeChecked();
  await q13.getByLabel("Government").check();
  await q13.getByLabel("Technology").check();
  await expect(q13.getByLabel("Don't name any industries")).not.toBeChecked();
  await send.click();
  await expect(page.locator(".rvq-send [role=status]")).toHaveText("Sent. Thank you.");
  expect(worker.posted.map((p) => p.text)).toEqual([
    "[Q3] Say \"a large severance.\"",
    "[Q13] Government; Technology",
  ]);
});

test("older answers left with the Feedback tab on the questions page still count", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page, [{ thread: "white:en:questions", id: "old", text: "[Q2] About ten hours, yes.", createdAt: "2026-12-01T18:00:00.000Z" }]);
  await page.goto("/questions/");
  await expect(page.locator("#q2 .rvq-answered")).toContainText("About ten hours, yes.");
  await page.locator("#rv-tab").click();
  await expect(page.locator("#rv-panel")).toContainText(`1 of ${QUESTIONS_TOTAL} answered`);
});

test("the Review tab shows how many pages and posts are approved", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page, [], { "how-it-works": { status: "approved", by: "Bill", at: "2026-12-03T18:00:00.000Z" } });
  await page.goto("/");
  await page.locator("#rv-tab").click();
  await expect(page.locator("#rv-panel [data-approved-summary]")).toHaveText(/^1 of \d+ approved$/);
});

test("a blog post on the calendar is approved on its own page, where its questions are checked", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
  await page.goto("/_review/calendar.html");
  const blog = page.locator("#blog-most-expensive-way-to-end-a-conflict [data-review-banner]");
  await expect(blog.getByRole("link", { name: "Open the post to approve it" })).toBeVisible();
  await expect(blog.getByRole("button")).toHaveCount(0);
});

test("cancel leaves a draft unapproved", async ({ page }) => {
  await unlocked(page);
  const worker = await fakeWorker(page, ALL_ANSWERED);
  await page.goto("/resources/");
  const banner = page.locator("[data-review-banner]");
  await banner.getByRole("button", { name: "Approve as Therese" }).click();
  await banner.getByRole("button", { name: "Cancel" }).click();
  await expect(banner.getByRole("button", { name: "Approve as Therese" })).toBeVisible();
  expect(worker.approvalPosts).toHaveLength(0);
});

test("a posted item says when it was posted and offers no Approve button", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page, [], { "who-i-help": { status: "posted", by: "Therese", at: "x", postedAt: "2026-12-08T17:00:00.000Z" } });
  await page.goto("/who-i-help/");
  await expect(page.locator("[data-review-banner]")).toHaveText("Posted (Dec 8, 2026)");
});

test('"to confirm" highlights are yellow and link to their question', async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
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
  await fakeWorker(page, [], { "li-02-grudge-tax": { status: "approved", by: "Therese", at: "2026-12-03T18:00:00.000Z" } });
  await page.goto("/_review/calendar.html");
  const posts = page.locator("section.post");
  await expect(posts).toHaveCount(10);
  await expect(posts.first()).toContainText("Tue, Dec 8, 2026");
  await expect(posts.first()).toContainText("LinkedIn");
  await expect(posts.first().locator(".post-tools")).toContainText(/\d+ of 3000 characters/);
  await expect(page.locator("#li-02-grudge-tax [data-review-banner]")).toContainText("Approved — OK to post (by Therese, Dec 3, 2026)");
  await expect(page.locator("#li-02-grudge-tax .rvd-gap").first()).toHaveAttribute("href", /\/questions\/#q\d+/);
  await expect(page.locator("#blog-most-expensive-way-to-end-a-conflict a").first()).toHaveAttribute("href", "/post/the-most-expensive-way-to-end-a-conflict/");
});

test("the calendar is behind the password screen", async ({ page }) => {
  await fakeWorker(page);
  await page.goto("/_review/calendar.html");
  await expect(page.locator("#vr-gate")).toBeVisible();
});

test("the proposed menu replaces the live one: five links, one booking button, a yellow proposal tag", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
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
  await fakeWorker(page);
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
  await fakeWorker(page);
  await page.goto("/about-therese/");
  const proposal = page.locator("footer [data-proposed-footer]");
  await expect(proposal.getByRole("link", { name: "Workplace mediation" })).toBeHidden();
  await proposal.locator("summary", { hasText: "Services" }).click();
  await expect(proposal.getByRole("link", { name: "Workplace mediation" })).toBeVisible();
});

test("on a phone the proposed menu's lists start closed and open on tap", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await unlocked(page);
  await fakeWorker(page);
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
  await fakeWorker(page);
  await page.goto("/how-it-works/");
  const p = page.locator(".rvd-wrap > p").first();
  expect((await p.boundingBox())!.width).toBeLessThanOrEqual(641);
  const ul = page.locator(".rvd ul:not(.rvd-steps)").first();
  if (await ul.count()) expect(await ul.evaluate((n) => getComputedStyle(n).listStyleType)).toBe("disc");
});

test("the first mention of a service links to its page, with a visible proposal underline", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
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

test("the Review tab lists pages, blog posts and LinkedIn posts with their status and dates", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
  await page.goto("/");
  await page.locator("#rv-tab").click();
  const panel = page.locator("#rv-panel");
  for (const label of ["Questions to answer", "Plans", "Draft pages", "Blog posts", "LinkedIn posts"]) {
    await expect(panel).toContainText(label);
  }
  await expect(panel.locator('[data-status-for="services"]')).toHaveText("Not published — needs review");
  await expect(panel).toContainText("Planned: Tue, Dec 8, 2026");
});

// A general check that draft pages load cleanly. It does NOT reproduce the
// React error #418 seen on white.pasadenaworks.com draft posts on 2026-12-01:
// that depends on network timing, and this local server is too fast (verified:
// it passes with the old scripts too). Check that one on the live review copy.
test("draft pages load without page errors", async ({ page }) => {
  await unlocked(page);
  await fakeWorker(page);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message.slice(0, 80)}`));
  for (const path of ["/post/the-most-expensive-way-to-end-a-conflict/", "/post/why-hr-cant-be-the-mediator/", "/services/", "/how-it-works/"]) {
    await page.goto(path);
    await page.waitForTimeout(1500);
  }
  expect(errors).toEqual([]);
});
