// The green Review tab on the review copy (white.pasadenaworks.com): a panel
// listing what Bill and Therese are asked to review, each item linking to its
// page. The list comes from review/registry.json, which
// scripts/build-review-site.mjs copies into window.TW_REVIEW.registry.
// A questions item shows how many of its questions have an answer, counted
// from the answers saved with the Worker (the questions page's answer form,
// and older "[Q3] ..." comments on that page). The top of the panel shows how
// many pages and posts are approved, such as "5 of 33 approved".
//
// Review copy only. scripts/draft-guard.mjs fails the production deploy if
// this file or the tab reaches the production build.
(function () {
  "use strict";
  var cfg = window.TW_REVIEW || {};
  var model = window.TWReviewModel;
  if (!cfg.site || !model) return;
  var registry = cfg.registry || {};
  var OPEN_KEY = "tw-review-tab-open";

  // Green, so it reads as a sibling of the purple Feedback tab but can't be
  // mistaken for it. White on #166534 is about 7.1:1. Same size as Feedback.
  var STYLES = [
    "#rv-tab,#rv-panel{font:14px/1.5 system-ui,sans-serif;color:#111827}",
    "#rv-tab{position:fixed;right:0;top:calc(50% + 6px);z-index:2147483000;writing-mode:vertical-rl;",
    "  padding:26px 15px;border:1px solid #0b3d1f;border-right:0;border-radius:12px 0 0 12px;cursor:pointer;",
    "  background:#166534;color:#fff;font-weight:700;font-size:19px;letter-spacing:.03em;",
    "  box-shadow:0 2px 4px rgba(0,0,0,.25),0 8px 20px rgba(0,0,0,.3)}",
    "#rv-tab:hover{background:#15803d}",
    "#rv-tab:focus-visible,#rv-panel .rv-btn:focus-visible,#rv-panel a:focus-visible{outline:3px solid #1f3864;outline-offset:2px}",
    "#rv-panel{position:fixed;top:0;right:0;bottom:0;z-index:2147483001;width:min(360px,100vw);display:flex;flex-direction:column;",
    "  gap:12px;padding:14px;overflow:auto;background:#fff;border-left:1px solid #d1d5db;",
    "  box-shadow:0 8px 24px rgba(0,0,0,.15);box-sizing:border-box}",
    "#rv-panel .rv-head{display:flex;align-items:center;justify-content:space-between;gap:8px}",
    "#rv-panel .rv-title{margin:0;font-weight:700;font-size:16px}",
    "#rv-panel .rv-btn{font:inherit;font-weight:600;padding:7px 12px;border-radius:8px;cursor:pointer;border:1px solid #d1d5db;background:#f3f4f6;color:#111827}",
    "#rv-panel .rv-intro,#rv-panel .rv-empty{margin:0;color:#4b5563}",
    "#rv-panel .rv-notes{margin:0;padding:8px 10px 8px 26px;border-radius:8px;background:#f0fdf4;border:1px solid #bbf7d0}",
    "#rv-panel .rv-group{display:grid;gap:6px}",
    "#rv-panel .rv-label{margin:0;font-weight:700;color:#166534;text-transform:uppercase;letter-spacing:.04em;font-size:12px}",
    "#rv-panel ul.rv-items{list-style:none;margin:0;padding:0;display:grid;gap:8px}",
    "#rv-panel ul.rv-items li{padding:10px;border:1px solid #d1d5db;border-radius:8px;background:#f9fafb}",
    "#rv-panel ul.rv-items a{color:#1f3864;font-weight:600}",
    "#rv-panel .rv-meta{display:block;color:#4b5563;font-size:13px}",
    "#rv-panel .rv-status{font-weight:600;color:#7c2d12}",
    "#rv-panel .rv-summary{margin:0;font-weight:700;color:#0b3d1f}",
    "#rv-panel .rv-summary:empty{display:none}",
    "#rv-panel .rv-log{margin:0;padding-top:8px;border-top:1px solid #d1d5db}",
    "#rv-panel .rv-log a{color:#1f3864;font-weight:600}",
    "@media (max-width:640px){#rv-panel{width:100vw;border-left:0}",
    "  #rv-tab{padding:16px 9px;font-size:15px;border-radius:10px 0 0 10px}",
    // On phones the panel leaves a 48px strip on the left, and the Feedback tab
    // moves into it (overlay.js does the same for this tab).
    "  html.vr-two-tabs #rv-panel{width:calc(100% - 48px)}",
    "  html.vr-fb-open #rv-tab{right:calc(100% - 48px)}}",
    "#rv-panel[hidden],#rv-tab[hidden]{display:none!important}",
    // While the Feedback panel is open, sit just left of it so it can still be clicked.
    "@media (min-width:641px){html.vr-fb-open #rv-tab{right:360px}}",
    // The review copy runs no analytics, so the cookie question is only noise for reviewers.
    "[role=dialog][aria-label=\"Cookie preferences\"]{display:none!important}",
  ].join("\n");

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { n[k] = props[k]; });
    (kids || []).forEach(function (k) { if (k) n.append(k); });
    return n;
  }
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  function mount() {
    document.head.append(el("style", { textContent: STYLES }));
    // Moves the Feedback tab up so the two sit one above the other.
    document.documentElement.classList.add("vr-two-tabs");

    var items = Array.isArray(registry.items) ? registry.items : [];
    var notes = Array.isArray(registry.notes) ? registry.notes : [];

    // The tab's number counts only what is waiting for review; past reviews
    // kept for reference are listed but not counted.
    var toReview = items.filter(function (i) { return i && i.kind !== "reference"; }).length;
    var tab = el("button", { id: "rv-tab", type: "button", textContent: "Review (" + toReview + ")" });
    tab.setAttribute("aria-controls", "rv-panel");
    tab.setAttribute("aria-expanded", "false");
    tab.dataset.reviewTab = "";
    var close = el("button", { type: "button", className: "rv-btn", textContent: "Close" });
    close.setAttribute("aria-label", "Close the review list");

    var counters = [];
    var statuses = [];
    var body = [];
    if (!items.length) {
      body.push(el("p", { className: "rv-empty", textContent: "Nothing to review yet. When there is a page, wording or picture for you to check, it will be listed here." }));
    }
    model.reviewGroups(items).forEach(function (g) {
      var ul = el("ul", { className: "rv-items" });
      g.items.forEach(function (item) {
        var href = String(item.href || "/");
        var link = el("a", { href: href, textContent: String(item.title || item.href || "Untitled") });
        // Links to another site (the staging site, book. or calculator.) open
        // in a new tab, so the reviewer doesn't lose the review copy.
        if (/^https:\/\//.test(href)) { link.target = "_blank"; link.rel = "noopener"; }
        var li = el("li", {}, [link]);
        if (item.kind === "questions" && Number(item.total) > 0) {
          var count = el("span", { className: "rv-meta", textContent: "Checking answers…" });
          counters.push({ node: count, total: Number(item.total) });
          li.append(count);
        }
        if (item.plannedDate) li.append(el("span", { className: "rv-meta", textContent: "Planned: " + (model.formatPlanned(item.plannedDate) || item.plannedDate) }));
        if (model.CONTENT_KINDS && model.CONTENT_KINDS.indexOf(item.kind) !== -1) {
          var st = el("span", { className: "rv-meta rv-status", textContent: model.statusLabel(model.statusOf(item, {})) });
          st.setAttribute("data-status-for", String(item.id || ""));
          statuses.push({ node: st, item: item });
          li.append(st);
        }
        if (item.note) li.append(el("span", { className: "rv-meta", textContent: String(item.note) }));
        ul.append(li);
      });
      body.push(el("div", { className: "rv-group" }, [el("p", { className: "rv-label", textContent: g.label }), ul]));
    });

    // "5 of 33 approved" across every page and post.
    var summary = el("p", { className: "rv-summary", textContent: "" });
    summary.setAttribute("data-approved-summary", "");
    var panel = el("aside", { id: "rv-panel", hidden: true }, [
      el("div", { className: "rv-head" }, [el("p", { className: "rv-title", textContent: "For Bill and Therese to review" }), close]),
      el("p", { className: "rv-intro", textContent: "Everything waiting for your review, with a link to each page. Leave comments on any page with the purple Feedback tab." }),
      summary,
      notes.length ? el("ul", { className: "rv-notes" }, notes.map(function (n) { return el("li", { textContent: String(n) }); })) : null,
    ].concat(body, [
      cfg.logUrl ? el("p", { className: "rv-log" }, [el("a", { href: cfg.logUrl, textContent: "See every comment and what's been addressed" })]) : null,
    ]));
    panel.setAttribute("aria-label", "Review list");
    panel.dataset.reviewTab = "";
    document.body.append(tab, panel);

    function setOpen(open, focus) {
      panel.hidden = !open;
      tab.hidden = open;
      tab.setAttribute("aria-expanded", String(open));
      store.set(OPEN_KEY, open ? "1" : "0");
      document.documentElement.classList.toggle("vr-rv-open", open);
      if (open) document.dispatchEvent(new CustomEvent("vr-panel-open", { detail: "review" }));
      if (focus !== false) (open ? close : tab).focus();
    }
    tab.addEventListener("click", function () { setOpen(true); });
    close.addEventListener("click", function () { setOpen(false); });
    document.addEventListener("vr-panel-open", function (e) { if (e.detail !== "review" && !panel.hidden) setOpen(false, false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) setOpen(false); });
    // Reopens the panel if it was open on the last page, except on phones,
    // where it would hide the page the reviewer just opened from this list.
    setOpen(store.get(OPEN_KEY) === "1" && !matchMedia("(max-width:640px)").matches, false);

    // Live approval status for each page and post (saved with the comment service).
    function showSummary(approvals) {
      var sum = model.approvedSummary(items, approvals);
      summary.textContent = sum.total ? sum.approved + " of " + sum.total + " approved" : "";
    }
    showSummary({});
    if (statuses.length && cfg.api) {
      fetch(cfg.api.replace(/\/$/, "") + "/approvals?site=" + encodeURIComponent(cfg.site))
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (data) {
          var approvals = data && data.approvals ? data.approvals : {};
          statuses.forEach(function (s) { s.node.textContent = model.statusLabel(model.statusOf(s.item, approvals)); });
          showSummary(approvals);
        })
        .catch(function () { /* keeps the registry's status */ });
    }

    // Answers are read from both places they're kept (model.answerThreads),
    // and read again whenever the questions page sends new answers.
    function refreshCounts() {
      if (!counters.length || !cfg.api) return;
      Promise.all(model.answerThreads(cfg.site).map(function (t) {
        return fetch(cfg.api.replace(/\/$/, "") + "/comments?thread=" + encodeURIComponent(t))
          .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
          .then(function (data) { return Array.isArray(data.comments) ? data.comments : []; });
      }))
        .then(function (lists) {
          var n = model.answeredCount([].concat.apply([], lists));
          counters.forEach(function (c) { c.node.textContent = Math.min(n, c.total) + " of " + c.total + " answered"; });
        })
        .catch(function () {
          counters.forEach(function (c) { c.node.textContent = c.total + " questions"; });
        });
    }
    refreshCounts();
    document.addEventListener("tw-answers-changed", refreshCounts);
  }

  function start() {
    if (document.documentElement.classList.contains("vr-locked")) document.addEventListener("vr-unlocked", mount, { once: true });
    else mount();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
