// Draft banners on the review copy (white.pasadenaworks.com).
//
// Every draft page and draft blog post listed in review/registry.json shows a
// banner at the top: that it's a draft, which questions its approval waits
// for, and where to approve it. The content calendar (calendar.js) uses the
// same banner on each post.
//
// Comments, answers and approvals live in Nodding (nodding.pasadenaworks.com)
// since 2026-12-21. Its status needs a sign-in, so the banner can't show who
// has approved: it says so only once review/registry.json does.
//
// Also sets the shared look for "to confirm" highlights (yellow, linking to
// /questions/), hides the cookie question on every page, and on the questions
// page shows any answer that was started in the old answer form and never
// sent, so it isn't lost.
//
// Review copy only: loaded by src/app/layout.tsx when REVIEW is on, copied in
// by scripts/build-review-site.mjs. scripts/draft-guard.mjs fails the
// production deploy if it ever reaches the production build. All text is set
// with textContent.
(function () {
  "use strict";
  var cfg = window.TW_REVIEW || {};
  var model = window.TWReviewModel;
  if (!cfg.site || !model) return;
  var items = (cfg.registry && cfg.registry.items) || [];

  var STYLES = [
    ".rvd-gap{background:#fff3a3;color:inherit!important;text-decoration:none!important;border-bottom:2px dotted #b38f00;padding:0 2px;border-radius:2px}",
    ".rvd-gap:hover,.rvd-gap:focus-visible{background:#ffe766}",
    // Draft blog posts use section headings; the live post styles don't style them yet.
    "main div[class*='break-words']>h2{font-size:24px;line-height:1.3;font-weight:700;color:#000}",
    "[data-review-banner]{box-sizing:border-box;max-width:980px;margin:16px auto 0;padding:14px 18px;border-radius:8px;font:15px/1.45 system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center}",
    "[data-review-banner] strong{font-size:17px}",
    "[data-review-banner].rva-needs{background:#fff4e5;border:2px solid #b45309;color:#5c2d06}",
    "[data-review-banner].rva-approved{background:#ecfdf3;border:2px solid #15803d;color:#0b3d1f}",
    "[data-review-banner].rva-posted{background:#eef2ff;border:2px solid #3e569e;color:#1f2a55}",
    "[data-review-banner] a{color:inherit;font-weight:700}",
    // The review copy runs no analytics, so the cookie question is only noise for
    // reviewers. (Moved here from the old green To do tab, removed 2026-12-23.)
    "[role=dialog][aria-label=\"Cookie preferences\"]{display:none!important}",
    // Phones: the banner sits above the page's own header, so it stays short.
    "@media (max-width:640px){[data-review-banner]{margin:0;padding:8px 12px;border-radius:0;border-width:0 0 2px;font-size:14px}" +
      "[data-review-banner] strong{font-size:15px}}",
    ".rvq-unsent{margin:12px 0 0;padding:10px 12px;border-left:4px solid #b45309;background:#fff4e5;font:15px/1.5 Arial,Helvetica,sans-serif;color:#5c2d06;white-space:pre-wrap;max-width:40rem}",
  ].join("\n");

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { n[k] = props[k]; });
    (kids || []).forEach(function (k) { if (k) n.append(k); });
    return n;
  }

  /**
   * Draws one item's banner into `box`. `scope` holds that item's text (the
   * page's main area, or one LinkedIn post): its highlights name the
   * questions. `false` means "approve this on its own page" (blog posts on
   * the calendar).
   */
  function drawBanner(box, item, scope) {
    var st = model.statusOf(item);
    box.replaceChildren(el("strong", { textContent: model.statusLabel(st) }));
    box.className = st.status === "posted" ? "rva-posted" : st.status === "approved" ? "rva-approved" : "rva-needs";
    box.setAttribute("data-review-banner", "");
    box.setAttribute("data-status", st.status);
    if (st.status !== "needs-review") return;
    if (scope === false) {
      box.append(el("a", { href: String(item.href || "/"), textContent: "Open the post to approve it" }));
      return;
    }
    box.append(el("span", { textContent: "To approve it, use the bar at the bottom of the page." }));
    var hrefs = [].map.call(scope.querySelectorAll("a.rvd-gap"), function (a) { return a.getAttribute("href"); });
    var numbers = model.questionNumbers(hrefs);
    if (!numbers.length) return;
    var line = el("span", { textContent: "Approval waits for answers to " });
    numbers.forEach(function (n, i) {
      line.append(el("a", { href: "/questions/#q" + n, textContent: "Q" + n }), i < numbers.length - 1 ? ", " : ".");
    });
    box.append(line);
  }
  // Shared with the content calendar.
  window.TWBanners = { draw: drawBanner };

  /** Runs cb once React has taken over the page, so it doesn't undo what we add. */
  function whenHydrated(node, cb) {
    var tries = 0;
    (function check() {
      // React can take over the page in pieces, header first, so also wait
      // for the last element inside node. Editing a part React hasn't reached
      // yet makes it log error #418 and redraw that part (seen 2026-12-01 on
      // draft blog posts).
      var all = node ? node.querySelectorAll("*") : [];
      var last = all.length ? all[all.length - 1] : node;
      var ready = [node, last].every(function (n) { return n && Object.keys(n).some(function (k) { return k.indexOf("__react") === 0; }); });
      if (ready || tries++ > 100) cb();
      else setTimeout(check, 50);
    })();
  }

  /** Answers started in the old form (kept in this browser) and never sent. */
  function showUnsent(root) {
    [].forEach.call(root.querySelectorAll("section.rvd-q[id^='q']"), function (sec) {
      var raw = null;
      try { raw = localStorage.getItem("tw-review-answer-draft:" + sec.id.slice(1)); } catch { /* storage blocked */ }
      var text = model.unsentAnswer(raw);
      if (text) sec.append(el("p", { className: "rvq-unsent", textContent: "You started this answer earlier and it wasn't sent. Please add it on the answer page (the link is at the top of this page):\n" + text }));
    });
  }

  function mount() {
    document.head.append(el("style", { textContent: STYLES }));
    var qroot = document.querySelector("[data-review-draft='questions']");
    if (qroot) { whenHydrated(qroot, function () { showUnsent(qroot); }); return; }
    var item = model.itemForPath(items, location.pathname);
    var main = document.getElementById("main") || document.querySelector("main");
    if (!item || !main) return;
    whenHydrated(main, function () {
      var box = el("div", {});
      box.setAttribute("aria-label", "Review status");
      drawBanner(box, item, main);
      main.prepend(box);
    });
  }

  function start() {
    if (document.documentElement.classList.contains("vr-locked")) document.addEventListener("vr-unlocked", mount, { once: true });
    else mount();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
