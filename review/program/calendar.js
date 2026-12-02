// The content calendar on the review copy (/_review/calendar.html): every
// LinkedIn and blog post by planned date, each with its approval status.
// LinkedIn posts are shown in full with a character count and a "Copy text"
// button; blog posts link to their draft page. Approving works the same way
// as on a draft page (approvals.js).
//
// Data: window.TW_CALENDAR (calendar-data.js, written by
// scripts/build-review-site.mjs from review/program/linkedin/*.md and
// content/posts-drafts/*.md) and the registry in window.TW_REVIEW. All text is
// set with textContent.
(function () {
  "use strict";
  var cfg = window.TW_REVIEW || {};
  var model = window.TWReviewModel;
  var data = window.TW_CALENDAR || { linkedin: [], blog: [], linkedinMax: 3000 };
  var root = document.getElementById("calendar");
  if (!cfg.site || !model || !root) return;
  var items = (cfg.registry && cfg.registry.items) || [];

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { n[k] = props[k]; });
    (kids || []).forEach(function (k) { if (k) n.append(k); });
    return n;
  }

  /** The post text with yellow "to confirm" highlights, drawn safely. */
  function textWithGaps(text) {
    var box = el("div", { className: "post-text" });
    model.gapPieces(text).forEach(function (p) {
      if (p.q) {
        var a = el("a", { className: "rvd-gap", href: "/questions/#q" + p.q, textContent: p.text, title: "To confirm: question " + p.q });
        box.append(a);
      } else box.append(document.createTextNode(p.text));
    });
    return box;
  }

  function entries() {
    var out = [];
    items.forEach(function (item) {
      if (item.kind === "linkedin") {
        var post = (data.linkedin || []).filter(function (p) { return p.id === item.id; })[0];
        out.push({ item: item, post: post });
      } else if (item.kind === "blog") {
        out.push({ item: item });
      }
    });
    return out.sort(function (a, b) { return String(a.item.plannedDate).localeCompare(String(b.item.plannedDate)); });
  }

  function render(approvals) {
    root.replaceChildren();
    var list = entries();
    if (!list.length) { root.append(el("p", { textContent: "No posts planned yet." })); return; }
    list.forEach(function (e) {
      var item = e.item;
      var card = el("section", { className: "post", id: item.id });
      var kind = item.kind === "linkedin" ? "LinkedIn" : "Blog";
      card.append(el("p", { className: "post-head" }, [
        el("span", { className: "post-date", textContent: model.formatPlanned(item.plannedDate) || item.plannedDate }),
        el("span", { className: "post-kind " + item.kind, textContent: kind }),
      ]));
      if (item.kind === "blog") {
        card.append(el("h2", { className: "post-title" }, [el("a", { href: item.href, textContent: item.title })]));
        card.append(el("p", { textContent: "Read and approve the full post on its draft page." }));
      } else {
        card.append(el("h2", { className: "post-title", textContent: item.title }));
        if (e.post) {
          card.append(textWithGaps(e.post.text));
          var plain = model.plainText(e.post.text);
          var count = el("span", { textContent: plain.length + " of " + data.linkedinMax + " characters" });
          if (plain.length > data.linkedinMax) count.className = "over";
          var copy = el("button", { type: "button", textContent: "Copy text" });
          var copied = el("span", { textContent: "" });
          copied.setAttribute("role", "status");
          copy.addEventListener("click", function () {
            var done = function () { copied.textContent = "Copied."; };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(plain).then(done, function () { copied.textContent = "Couldn't copy; select the text instead."; });
            else copied.textContent = "Couldn't copy; select the text instead.";
          });
          card.append(el("div", { className: "post-tools" }, [count, copy, copied]));
        } else {
          card.append(el("p", { textContent: "This post's text is missing." }));
        }
      }
      var banner = el("div", {});
      banner.setAttribute("data-review-banner", "");
      card.append(banner);
      // LinkedIn posts carry their own highlights, so Approve checks this card's
      // questions. Blog posts are approved on their own draft page.
      if (window.TWApprovals) window.TWApprovals.drawBanner(banner, item, approvals, render, item.kind === "linkedin" ? card : false);
      root.append(card);
    });
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  function mount() {
    render({});
    if (window.TWApprovals) window.TWApprovals.load().then(render).catch(function () { /* keeps registry statuses */ });
  }
  if (document.documentElement.classList.contains("vr-locked")) document.addEventListener("vr-unlocked", mount, { once: true });
  else mount();
})();
