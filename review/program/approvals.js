// Status banners and Approve buttons on the review copy (white.pasadenaworks.com).
//
// Every draft page and draft blog post listed in review/registry.json shows a
// banner at the top of the page:
//   "Not published — needs review"            with Approve buttons
//   "Approved — OK to post (by Therese, date)"
//   "Posted (date)"
// The status comes live from the comment service (GET /approvals), so the
// page never shows a stale one. Approving asks which reviewer is approving,
// Therese or Bill, then asks once more before saving (POST /approvals).
// Undoing an approval, or marking something posted, is James's job with
// scripts/review-comments.mjs and the resolve token.
//
// Also sets the review copy's shared look for "to confirm" highlights
// (yellow, linking to /questions/) wherever they appear, including blog posts.
//
// Review copy only: loaded by src/app/layout.tsx when REVIEW is on, copied in
// by scripts/build-review-site.mjs. scripts/draft-guard.mjs fails the
// production deploy if it ever reaches the production build. No alert(),
// confirm() or prompt(): they freeze browser automation. All text is set with
// textContent.
(function () {
  "use strict";
  var cfg = window.TW_REVIEW || {};
  var model = window.TWReviewModel;
  if (!cfg.site || !model) return;
  var items = (cfg.registry && cfg.registry.items) || [];
  var api = String(cfg.api || "").replace(/\/$/, "");
  var APPROVERS = ["Therese", "Bill"];

  var STYLES = [
    ".rvd-gap{background:#fff3a3;color:inherit!important;text-decoration:none!important;border-bottom:2px dotted #b38f00;padding:0 2px;border-radius:2px}",
    ".rvd-gap:hover,.rvd-gap:focus-visible{background:#ffe766}",
    // Draft blog posts use section headings; the live post styles don't style them yet.
    "main div[class*='break-words']>h2{font-size:24px;line-height:1.3;font-weight:700;color:#000}",
    "[data-review-banner]{box-sizing:border-box;max-width:980px;margin:16px auto 0;padding:14px 18px;border-radius:8px;font:15px/1.45 system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}",
    "[data-review-banner] strong{font-size:17px}",
    "[data-review-banner].rva-needs{background:#fff4e5;border:2px solid #b45309;color:#5c2d06}",
    "[data-review-banner].rva-approved{background:#ecfdf3;border:2px solid #15803d;color:#0b3d1f}",
    "[data-review-banner].rva-posted{background:#eef2ff;border:2px solid #3e569e;color:#1f2a55}",
    "[data-review-banner] .rva-note{flex:1 1 280px}",
    "[data-review-banner] .rva-actions{display:flex;flex-wrap:wrap;gap:8px}",
    "[data-review-banner] button{font:600 14px/1 system-ui,sans-serif;padding:10px 14px;border-radius:6px;border:1px solid #0b3d1f;background:#166534;color:#fff;cursor:pointer}",
    "[data-review-banner] button.rva-secondary{background:#fff;color:#111827;border-color:#9ca3af}",
    "[data-review-banner] button:focus-visible{outline:3px solid #1f3864;outline-offset:2px}",
  ].join("\n");

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { n[k] = props[k]; });
    (kids || []).forEach(function (k) { if (k) n.append(k); });
    return n;
  }

  /** Every approval saved for this site: { id: { status, by, at, postedAt } }. */
  function loadApprovals() {
    if (!api) return Promise.resolve({});
    return fetch(api + "/approvals?site=" + encodeURIComponent(cfg.site))
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) { return d && d.approvals && typeof d.approvals === "object" ? d.approvals : {}; });
  }

  function approve(id, approver) {
    return fetch(api + "/approvals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ site: cfg.site, id: id, approver: approver }),
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); });
  }

  // Shared with the content calendar and the Review tab.
  window.TWApprovals = { load: loadApprovals, approve: approve, APPROVERS: APPROVERS };

  /**
   * Draws a status banner with Approve buttons into `box` for one registry
   * item. onChange(approvals) runs after a successful approval.
   */
  function drawBanner(box, item, approvals, onChange) {
    var st = model.statusOf(item, approvals);
    box.replaceChildren();
    box.className = st.status === "posted" ? "rva-posted" : st.status === "approved" ? "rva-approved" : "rva-needs";
    box.setAttribute("data-status", st.status);
    box.append(el("strong", { textContent: model.statusLabel(st) }));
    if (st.status !== "needs-review") return;

    var note = el("span", { className: "rva-note", textContent: "A draft on the review copy only. It isn't on the live site." });
    var actions = el("span", { className: "rva-actions" });
    var status = el("span", { className: "rva-note", textContent: "" });
    status.setAttribute("role", "status");
    box.append(note, actions, status);

    function showChoices() {
      actions.replaceChildren();
      APPROVERS.forEach(function (who) {
        var b = el("button", { type: "button", textContent: "Approve as " + who });
        b.addEventListener("click", function () { confirmStep(who); });
        actions.append(b);
      });
    }
    function confirmStep(who) {
      actions.replaceChildren();
      var yes = el("button", { type: "button", textContent: "Yes, OK to post (" + who + ")" });
      var no = el("button", { type: "button", className: "rva-secondary", textContent: "Cancel" });
      yes.addEventListener("click", function () {
        yes.disabled = true; no.disabled = true;
        status.textContent = "Saving…";
        approve(item.id, who)
          .then(function (res) {
            var next = Object.assign({}, approvals);
            next[item.id] = res && res.record ? res.record : { status: "approved", by: who, at: new Date().toISOString() };
            onChange(next);
          })
          .catch(function () {
            status.textContent = "Couldn't save the approval. Please try again, or leave a comment with the Feedback tab.";
            showChoices();
          });
      });
      no.addEventListener("click", showChoices);
      actions.append(el("span", { textContent: "Mark this OK to post, approved by " + who + "?" }), yes, no);
      yes.focus();
    }
    showChoices();
  }
  window.TWApprovals.drawBanner = drawBanner;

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

  function mount() {
    document.head.append(el("style", { textContent: STYLES }));
    var item = model.itemForPath(items, location.pathname);
    if (!item) return;
    var main = document.getElementById("main") || document.querySelector("main");
    if (!main) return;
    whenHydrated(main, function () {
      var box = el("div", {});
      box.setAttribute("data-review-banner", "");
      box.setAttribute("aria-label", "Review status");
      main.prepend(box);
      function render(approvals) { drawBanner(box, item, approvals, render); }
      render({});
      loadApprovals().then(render).catch(function () { /* keeps the registry's status */ });
    });
  }

  function start() {
    if (document.documentElement.classList.contains("vr-locked")) document.addEventListener("vr-unlocked", mount, { once: true });
    else mount();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
