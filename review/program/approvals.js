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
// Approve waits for answers (2026-12-02): the buttons stay disabled, showing
// "N questions left", until every question that a "to confirm" highlight on
// that page (or LinkedIn post) points at has an answer.
//
// Also draws the answer form on the questions page: choices to tick (drawn by
// the page) and a box for her own words under each question, kept as a draft
// in this browser until "Send answers" saves each one as a comment "[Q3] ..."
// in the answers thread. No Worker change.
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
  /** How long "Yes, OK to post" ignores taps after it appears (see confirmStep). */
  var CONFIRM_DELAY_MS = 1000;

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
    "[data-review-banner] button:disabled{background:#d1d5db;border-color:#9ca3af;color:#374151;cursor:not-allowed}",
    "[data-review-banner] .rva-left a{color:inherit;font-weight:700}",
    // Phones: the banner sat above the page's own header and filled about a
    // fifth of the first screen (180px of 844). The sentence under the title
    // only repeats "Not published", so it goes; the buttons share one row and
    // grow to 44px, the usual minimum for a thumb.
    "@media (max-width:640px){[data-review-banner]{margin:0;padding:8px 12px;border-radius:0;border-width:0 0 2px;gap:6px 8px;font-size:14px}" +
      "[data-review-banner] strong{font-size:15px}" +
      "[data-review-banner] .rva-draftnote{display:none}" +
      "[data-review-banner] .rva-actions{flex:1 1 100%;gap:8px}" +
      "[data-review-banner] .rva-actions>span{flex:1 1 100%}" +
      "[data-review-banner] .rva-actions button{flex:1 1 0;min-height:44px}}",
    ".rvq-choices{margin:14px 0 0;padding:0;border:0;max-width:40rem}",
    ".rvq-choices legend{padding:0;margin:0 0 6px;font:700 15px/1.4 Arial,Helvetica,sans-serif;color:#1f2933}",
    // 44px rows: the usual minimum for a thumb.
    ".rvq-choice{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;min-height:44px;margin:0 0 6px;padding:8px 12px;box-sizing:border-box;border:1px solid #d1d5db;border-radius:6px;background:#fff;font:16px/1.4 Arial,Helvetica,sans-serif;color:#1f2933;cursor:pointer}",
    ".rvq-choice:has(input:checked){border-color:#0d63d1;background:#eef5ff}",
    ".rvq-choice input{width:20px;height:20px;margin:0;flex:none;accent-color:#0d63d1}",
    ".rvq-choice span:first-of-type{flex:1 1 14rem}",
    ".rvq-suggested{flex:none;font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.03em;text-transform:uppercase;color:#14532d;background:#dcfce7;border:1px solid #86efac;border-radius:999px;padding:4px 8px}",
    ".rvq-form{margin:12px 0 0;max-width:40rem}",
    ".rvq-form label{display:block;margin:0 0 6px;font:700 15px/1.4 Arial,Helvetica,sans-serif;color:#1f2933}",
    ".rvq-form textarea{box-sizing:border-box;width:100%;min-height:84px;padding:10px 12px;border:1px solid #9ca3af;border-radius:6px;font:16px/1.5 Arial,Helvetica,sans-serif;color:#1f2933;background:#fff}",
    ".rvq-form textarea:focus-visible{outline:3px solid #1f3864;outline-offset:1px}",
    ".rvq-state{margin:6px 0 0;font:14px/1.4 Arial,Helvetica,sans-serif;color:#4b5563}",
    ".rvq-answered{margin:10px 0 0;padding:10px 12px;border-left:4px solid #15803d;background:#ecfdf3;font:15px/1.5 Arial,Helvetica,sans-serif;color:#0b3d1f;white-space:pre-wrap}",
    ".rvq-send{position:sticky;bottom:0;z-index:5;margin:24px 0 0;padding:14px 0;background:#fff;border-top:1px solid #e3e3e3;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}",
    ".rvq-send button{font:700 16px/1 Arial,Helvetica,sans-serif;padding:12px 20px;border-radius:999px;border:0;background:#0d63d1;color:#fff;cursor:pointer}",
    ".rvq-send button:disabled{background:#9ca3af;cursor:not-allowed}",
    ".rvq-send button:focus-visible{outline:3px solid #1f3864;outline-offset:2px}",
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

  /**
   * Every answer so far, { 3: { text, at } }, from both places answers are
   * kept (see model.answerThreads). Kept in `answers` once loaded; null while
   * loading or if it failed, in which case Approve stays disabled.
   */
  var answers = null;
  function loadAnswers() {
    if (!api) return Promise.reject(new Error("no comment service"));
    return Promise.all(model.answerThreads(cfg.site).map(function (t) {
      return fetch(api + "/comments?thread=" + encodeURIComponent(t))
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (d) { return Array.isArray(d.comments) ? d.comments : []; });
    })).then(function (lists) {
      answers = model.answersByQuestion([].concat.apply([], lists));
      return answers;
    });
  }

  /** Approvals, after the answers have loaded too, so Approve can check them. */
  function loadAll() {
    return Promise.all([loadApprovals(), loadAnswers().catch(function () { return null; })])
      .then(function (r) { return r[0]; });
  }

  /** The questions the highlights inside `scope` point at that have no answer yet. */
  function openQuestions(scope) {
    if (!scope) return [];
    var hrefs = [].map.call(scope.querySelectorAll("a.rvd-gap"), function (a) { return a.getAttribute("href"); });
    return model.questionNumbers(hrefs).filter(function (n) { return !(answers && answers[n]); });
  }

  // Shared with the content calendar and the Review tab.
  window.TWApprovals = { load: loadAll, loadAnswers: loadAnswers, approve: approve, APPROVERS: APPROVERS };

  /**
   * Draws a status banner with Approve buttons into `box` for one registry
   * item. onChange(approvals) runs after a successful approval. `scope` is
   * the element holding that item's text (the page's main area, or one
   * LinkedIn post): Approve stays disabled until every question its
   * highlights point at has an answer. `false` means "approve this on its
   * own page" (blog posts on the calendar).
   */
  function drawBanner(box, item, approvals, onChange, scope) {
    var st = model.statusOf(item, approvals);
    box.replaceChildren();
    box.className = st.status === "posted" ? "rva-posted" : st.status === "approved" ? "rva-approved" : "rva-needs";
    box.setAttribute("data-status", st.status);
    box.append(el("strong", { textContent: model.statusLabel(st) }));
    if (st.status !== "needs-review") return;

    var note = el("span", { className: "rva-note rva-draftnote", textContent: "A draft on the review copy only. It isn't on the live site." });
    var actions = el("span", { className: "rva-actions" });
    var status = el("span", { className: "rva-note", textContent: "" });
    status.setAttribute("role", "status");
    box.append(note, actions, status);

    function showChoices() {
      actions.replaceChildren();
      // A blog post listed on the calendar is approved on its own page,
      // where its highlights are, so the calendar can't skip the check.
      if (scope === false) {
        status.replaceChildren(el("a", { href: String(item.href || "/"), textContent: "Open the post to approve it" }));
        return;
      }
      var left = scope ? openQuestions(scope) : [];
      if (scope && (answers === null || left.length)) {
        APPROVERS.forEach(function (who) {
          actions.append(el("button", { type: "button", disabled: true, textContent: "Approve as " + who }));
        });
        if (answers === null) {
          status.textContent = "Checking which questions are answered…";
        } else {
          status.replaceChildren(
            el("span", { className: "rva-left", textContent: left.length + (left.length === 1 ? " question" : " questions") + " left before this can be approved: " }),
          );
          left.forEach(function (n, i) {
            status.append(el("a", { href: "/questions/#q" + n, textContent: "Q" + n }), i < left.length - 1 ? ", " : ".");
          });
        }
        return;
      }
      status.textContent = "";
      APPROVERS.forEach(function (who) {
        var b = el("button", { type: "button", textContent: "Approve as " + who });
        b.addEventListener("click", function () { confirmStep(who); });
        actions.append(b);
      });
    }
    function confirmStep(who) {
      actions.replaceChildren();
      // "Yes" appears where "Approve as …" just was, so a quick double tap
      // used to land on it and approve by accident (found 2026-12-08). It
      // starts disabled and only accepts a tap after CONFIRM_DELAY_MS, long
      // enough to swallow the second tap of a double tap, short enough that
      // a deliberate "Yes" never notices.
      var yes = el("button", { type: "button", disabled: true, textContent: "Yes, OK to post (" + who + ")" });
      var no = el("button", { type: "button", className: "rva-secondary", textContent: "Cancel" });
      setTimeout(function () {
        if (!yes.isConnected) return;
        yes.disabled = false;
        yes.focus();
      }, CONFIRM_DELAY_MS);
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

  /**
   * The answer form on the questions page (multiple choice since 2026-12-19).
   * Each question has choices drawn by src/review/pages.tsx (pick one, or tick
   * all that apply), the last one "Something else", plus a box for her own
   * words added here. Ticking a choice is enough; the box is optional unless
   * she picks "Something else". Picks and words are kept as a draft in this
   * browser until "Send answers" saves each answered question as one comment
   * in the answers thread: "[Q3] Say "a six-figure check" instead", with
   * "\nNote: ..." added when she typed something. A question already answered
   * shows its latest answer; sending again replaces it (the newest counts).
   */
  function mountAnswerForm(root) {
    var sections = [].slice.call(root.querySelectorAll("section.rvd-q[id^='q']"));
    if (!sections.length) return;
    var KEY = "tw-review-answer-draft:";
    var store = {
      // Drafts are { picks: [labels], text }. Before 2026-12-19 a draft was the
      // box's plain text, so a value that isn't that shape becomes the text.
      get: function (k) {
        var raw = "";
        try { raw = localStorage.getItem(KEY + k) || ""; } catch { return { picks: [], text: "" }; }
        try {
          var d = JSON.parse(raw);
          if (d && Array.isArray(d.picks)) return { picks: d.picks.map(String), text: String(d.text || "") };
        } catch { /* older plain-text draft */ }
        return { picks: [], text: raw };
      },
      set: function (k, d) {
        try {
          if (d.picks.length || d.text.trim()) localStorage.setItem(KEY + k, JSON.stringify(d));
          else localStorage.removeItem(KEY + k);
        } catch { /* private mode */ }
      },
    };
    var boxes = [];
    sections.forEach(function (sec) {
      var n = Number(sec.id.slice(1));
      if (!n) return;
      var inputs = [].slice.call(sec.querySelectorAll(".rvq-choices input"));
      var id = "rvq-answer-" + n;
      var saved = store.get(n);
      var area = el("textarea", { id: id, value: saved.text, placeholder: sec.getAttribute("data-hint") || "" });
      inputs.forEach(function (i) { i.checked = saved.picks.indexOf(i.value) !== -1; });
      var state = el("p", { className: "rvq-state", textContent: "" });
      var shown = el("div", {});
      var b = { n: n, inputs: inputs, area: area, state: state, shown: shown };
      function changed() {
        store.set(n, { picks: picked(b).map(function (i) { return i.value; }), text: area.value });
        describe(b);
        refresh();
      }
      inputs.forEach(function (i) {
        i.addEventListener("change", function () {
          // "Don't name any" clears the other ticks, and any other tick clears it.
          if (i.checked && i.type === "checkbox") {
            inputs.forEach(function (o) {
              if (o !== i && (i.hasAttribute("data-alone") || o.hasAttribute("data-alone"))) o.checked = false;
            });
          }
          changed();
        });
      });
      area.addEventListener("input", changed);
      var form = el("div", { className: "rvq-form" }, [
        el("label", { htmlFor: id, textContent: "Your own words for Q" + n + " (optional)" }),
        area, state, shown,
      ]);
      sec.append(form);
      boxes.push(b);
      describe(b);
    });

    function picked(b) { return b.inputs.filter(function (i) { return i.checked; }); }
    function needsWords(b) {
      return picked(b).some(function (i) { return i.hasAttribute("data-else"); }) && !b.area.value.trim();
    }
    /** The answer as it will be saved, or "" if there's nothing to send yet. */
    function answerText(b) {
      if (needsWords(b)) return "";
      var picks = picked(b).filter(function (i) { return !i.hasAttribute("data-else"); }).map(function (i) { return i.value; });
      var words = b.area.value.trim();
      if (!picks.length) return words;
      return picks.join("; ") + (words ? "\nNote: " + words : "");
    }
    function describe(b) {
      var started = picked(b).length || b.area.value.trim();
      b.state.textContent = needsWords(b)
        ? "You picked \u201cSomething else\u201d: type your answer in the box to send this one."
        : started ? "Draft kept in this browser. Not sent yet." : "";
    }

    var send = el("button", { type: "button", textContent: "Send answers" });
    var note = el("span", { textContent: "" });
    note.setAttribute("role", "status");
    var bar = el("div", { className: "rvq-send" }, [send, note]);
    // After the questions, not in the gray title band at the top.
    var last = root.querySelectorAll(".rvd-wrap");
    last[last.length - 1].append(bar);

    function drafts() { return boxes.filter(function (b) { return answerText(b); }); }
    function refresh() {
      var d = drafts().length;
      send.disabled = d === 0;
      send.textContent = d ? "Send " + d + (d === 1 ? " answer" : " answers") : "Send answers";
    }
    function showAnswers() {
      boxes.forEach(function (b) {
        var a = answers && answers[b.n];
        b.shown.replaceChildren();
        if (a) b.shown.append(el("p", { className: "rvq-answered", textContent: "Answered " + (model.formatDay(a.at) || "") + ": " + a.text }));
      });
    }

    send.addEventListener("click", function () {
      var list = drafts();
      if (!list.length || !api) return;
      send.disabled = true;
      note.textContent = "Sending…";
      var failed = 0;
      // One comment per answer, one after another, so none is dropped.
      list.reduce(function (p, b) {
        return p.then(function () {
          return fetch(api + "/comments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ thread: model.answersThread(cfg.site), text: "[Q" + b.n + "] " + answerText(b) }),
          }).then(function (r) {
            if (!r.ok) throw r.status;
            b.area.value = "";
            b.inputs.forEach(function (i) { i.checked = false; });
            store.set(b.n, { picks: [], text: "" });
            b.state.textContent = "Sent.";
          }).catch(function () { failed++; b.state.textContent = "Couldn't send this one. It's still kept here; try again."; });
        });
      }, Promise.resolve()).then(function () {
        note.textContent = failed ? failed + " didn't send. They're still filled in." : "Sent. Thank you.";
        document.dispatchEvent(new CustomEvent("tw-answers-changed"));
        return loadAnswers().then(showAnswers).catch(function () {});
      }).then(refresh);
    });

    refresh();
    loadAnswers().then(showAnswers).catch(function () {
      note.textContent = "Couldn't load earlier answers. You can still pick, type and send.";
    });
  }

  function mount() {
    document.head.append(el("style", { textContent: STYLES }));
    var qroot = document.querySelector("[data-review-draft='questions']");
    if (qroot) { whenHydrated(qroot, function () { mountAnswerForm(qroot); }); return; }
    var item = model.itemForPath(items, location.pathname);
    if (!item) return;
    var main = document.getElementById("main") || document.querySelector("main");
    if (!main) return;
    whenHydrated(main, function () {
      var box = el("div", {});
      box.setAttribute("data-review-banner", "");
      box.setAttribute("aria-label", "Review status");
      main.prepend(box);
      function render(approvals) { drawBanner(box, item, approvals, render, main); }
      render({});
      loadAll().then(render).catch(function () { /* keeps the registry's status */ });
    });
  }

  function start() {
    if (document.documentElement.classList.contains("vr-locked")) document.addEventListener("vr-unlocked", mount, { once: true });
    else mount();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
