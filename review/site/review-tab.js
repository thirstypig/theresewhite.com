// The green To do tab on the review copy (white.pasadenaworks.com): a list of
// what Bill and Therese are asked to look at, each linking to its page. The
// list comes from review/registry.json, which scripts/build-review-site.mjs
// copies into window.TW_REVIEW.registry. It talks to no server: comments,
// answers and approvals are in Nodding's Feedback tab.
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

  // Green, so it can't be mistaken for Nodding's yellow Feedback tab just
  // above it. White on #166534 is about 7.1:1.
  var STYLES = [
    "#rv-tab,#rv-panel{font:14px/1.5 system-ui,sans-serif;color:#111827}",
    "#rv-tab{position:fixed;right:0;top:calc(40% + 120px);z-index:2147483000;writing-mode:vertical-rl;",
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
    "#rv-panel .rv-status{font-weight:600;color:#0b3d1f}",
    "@media (max-width:640px){#rv-panel{width:100vw;border-left:0}",
    "  #rv-tab{padding:16px 9px;font-size:15px;border-radius:10px 0 0 10px}",
    "}",
    // Nodding's tab and panel sit above everything; out of the way while this list is open.
    "html.vr-rv-open [data-nodding]{display:none!important}",
    "#rv-panel[hidden],#rv-tab[hidden]{display:none!important}",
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
    var items = Array.isArray(registry.items) ? registry.items : [];
    var notes = Array.isArray(registry.notes) ? registry.notes : [];

    var tab = el("button", { id: "rv-tab", type: "button", textContent: "To do" });
    tab.setAttribute("aria-controls", "rv-panel");
    tab.setAttribute("aria-expanded", "false");
    tab.dataset.reviewTab = "";
    var close = el("button", { type: "button", className: "rv-btn", textContent: "Close" });
    close.setAttribute("aria-label", "Close the to-do list");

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
          li.append(el("span", { className: "rv-meta", textContent: item.total + " questions. Answer them there in the Feedback tab, under Questions." }));
        }
        if (item.plannedDate) li.append(el("span", { className: "rv-meta", textContent: "Planned: " + (model.formatPlanned(item.plannedDate) || item.plannedDate) }));
        var st = model.statusOf(item);
        if (st.status !== "needs-review") li.append(el("span", { className: "rv-meta rv-status", textContent: model.statusLabel(st) }));
        if (item.note) li.append(el("span", { className: "rv-meta", textContent: String(item.note) }));
        ul.append(li);
      });
      body.push(el("div", { className: "rv-group" }, [el("p", { className: "rv-label", textContent: g.label }), ul]));
    });

    var panel = el("aside", { id: "rv-panel", hidden: true }, [
      el("div", { className: "rv-head" }, [el("p", { className: "rv-title", textContent: "For Bill and Therese to review" }), close]),
      el("p", { className: "rv-intro", textContent: "What to look at, with a link to each page. On the page, use the yellow Feedback tab to comment, answer questions and approve. The first time, it emails you a sign-in link." }),
      notes.length ? el("ul", { className: "rv-notes" }, notes.map(function (n) { return el("li", { textContent: String(n) }); })) : null,
    ].concat(body));
    panel.setAttribute("aria-label", "To-do list");
    panel.dataset.reviewTab = "";
    document.body.append(tab, panel);

    function setOpen(open, focus) {
      panel.hidden = !open;
      tab.hidden = open;
      tab.setAttribute("aria-expanded", String(open));
      store.set(OPEN_KEY, open ? "1" : "0");
      document.documentElement.classList.toggle("vr-rv-open", open);
      if (focus !== false) (open ? close : tab).focus();
    }
    tab.addEventListener("click", function () { setOpen(true); });
    close.addEventListener("click", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) setOpen(false); });
    // Reopens the panel if it was open on the last page, except on phones,
    // where it would hide the page the reviewer just opened from this list.
    setOpen(store.get(OPEN_KEY) === "1" && !matchMedia("(max-width:640px)").matches, false);

  }

  function start() {
    if (document.documentElement.classList.contains("vr-locked")) document.addEventListener("vr-unlocked", mount, { once: true });
    else mount();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
