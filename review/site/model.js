// Shared logic for the review copy (white.pasadenaworks.com): which comment
// thread a page uses, which comments still show on a page, the rows of the
// feedback log, the Review tab's groups and the "N of M answered" count.
//
// No page drawing here, so scripts/review-model.test.ts can test all of it.
// In the browser it loads as a plain script and sets window.TWReviewModel;
// overlay.js, review-tab.js and comments-log.js read it from there.
//
// Comments are untrusted input. Nothing here builds HTML from them.
(function (root) {
  "use strict";

  // Same rule as the Worker (workers/review/src/lib.js): lowercase words
  // joined by single hyphens.
  var SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  /**
   * The comment thread for a page, one per page address:
   *   "/"               -> "white:en:home"
   *   "/about/"         -> "white:en:about"
   *   "/blog/my-post/"  -> "white:en:blog_my-post"
   * Folders are joined with "_" because the Worker allows no "/" in a thread.
   * Returns null for an address the Worker would refuse (capitals, dots,
   * spaces), so the panel says so instead of saving to the wrong place.
   */
  function threadFromPath(site, pathname) {
    var parts = String(pathname || "/")
      .replace(/index\.html?$/i, "")
      .split("/")
      .filter(Boolean);
    if (!parts.length) parts = ["home"];
    for (var i = 0; i < parts.length; i++) {
      if (!SLUG.test(parts[i])) return null;
    }
    return site + ":en:" + parts.join("_");
  }

  /** The page address a thread belongs to: "white:en:blog_my-post" -> "/blog/my-post/". */
  function pathFromThread(thread) {
    var page = String(thread || "").split(":")[2] || "";
    if (!page || page === "home") return "/";
    return "/" + page.split("_").join("/") + "/";
  }

  /**
   * The questions page's answers are saved as comments in this thread, one per
   * answer, each starting with its question number: "[Q3] The fee is ...".
   * They are answers, not feedback, so the feedback log leaves them out.
   */
  function answersThread(site) {
    return site + ":en:questions-answers";
  }

  function isAddressed(c) {
    return !!c && typeof c.resolvedAt === "string" && c.resolvedAt !== "";
  }

  /** What a page's panel and pins show: comments not yet addressed. */
  function openComments(comments) {
    return (comments || []).filter(function (c) { return !isAddressed(c); });
  }

  /** "Dec 1, 2026", in Pacific time (where Therese works), or "" for a bad date. */
  function formatDay(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric", timeZone: "America/Los_Angeles",
    });
  }

  /**
   * The feedback log's rows: every comment except answers, open ones first,
   * each group newest first. Addressed comments keep their row and say when.
   */
  function logRows(comments, site) {
    var answers = answersThread(site);
    var rows = (comments || [])
      .filter(function (c) { return c && typeof c.text === "string" && c.thread !== answers; })
      .map(function (c) {
        var addressed = isAddressed(c);
        return {
          thread: c.thread,
          href: pathFromThread(c.thread),
          text: c.text,
          pinned: typeof c.xPercent === "number" && typeof c.yPercent === "number",
          made: formatDay(c.createdAt),
          createdAt: String(c.createdAt || ""),
          addressed: addressed,
          addressedOn: addressed ? formatDay(c.resolvedAt) : "",
          note: addressed && typeof c.resolvedNote === "string" ? c.resolvedNote : "",
        };
      });
    var newest = function (a, b) { return b.createdAt.localeCompare(a.createdAt); };
    return rows.filter(function (r) { return !r.addressed; }).sort(newest)
      .concat(rows.filter(function (r) { return r.addressed; }).sort(newest));
  }

  function summary(rows) {
    var open = rows.filter(function (r) { return !r.addressed; }).length;
    return { total: rows.length, open: open, addressed: rows.length - open };
  }

  /**
   * The latest answer to each question, from comments that start with its
   * number: "[Q3] Say a six-figure check instead." Returns
   * { 3: { text: "Say a six-figure check instead.", at: "2026-12-02T..." } }.
   * The newest comment wins, whatever order the comments arrive in. An empty
   * answer ("[Q3]" and nothing else) doesn't count.
   */
  function answersByQuestion(comments) {
    var out = {};
    (comments || []).forEach(function (c) {
      var m = c && typeof c.text === "string" && /^\s*\[Q(\d+)\]\s*([\s\S]*)$/i.exec(c.text);
      if (!m || !m[2].trim()) return;
      var n = Number(m[1]);
      var at = String(c.createdAt || "");
      if (!out[n] || at > out[n].at) out[n] = { text: m[2].trim(), at: at };
    });
    return out;
  }

  /** How many different questions have an answer: "[Q3] ..." counts once for Q3. */
  function answeredCount(comments) {
    return Object.keys(answersByQuestion(comments)).length;
  }

  /**
   * Where answers are read from: the answers thread, which the questions
   * page's answer form writes to, and the questions page's own comments,
   * because before 2026-12-02 the page told reviewers to answer with the
   * Feedback tab there ("[Q3] ...").
   */
  function answerThreads(site) {
    return [answersThread(site), site + ":en:questions"];
  }

  /** "5 of 33 approved": content items approved or already posted. */
  function approvedSummary(items, approvals) {
    var content = (items || []).filter(function (i) { return i && CONTENT_KINDS.indexOf(i.kind) !== -1; });
    var done = content.filter(function (i) { return statusOf(i, approvals).status !== "needs-review"; }).length;
    return { approved: done, total: content.length };
  }

  /** The question numbers a set of "to confirm" highlights point at, each once, in order. */
  function questionNumbers(hrefs) {
    var seen = {};
    var out = [];
    (hrefs || []).forEach(function (h) {
      var m = /\/questions\/#q(\d+)$/.exec(String(h || ""));
      if (m && !seen[m[1]]) { seen[m[1]] = true; out.push(Number(m[1])); }
    });
    return out;
  }

  /**
   * The Review tab's sections, in this order, leaving out empty ones. Each
   * item in review/registry.json names its kind; an unknown kind is listed
   * under "Other" so a typo can't make an item vanish.
   */
  var KINDS = [
    ["questions", "Questions to answer"],
    ["plan", "Plans"],
    ["wording", "Proposed wording"],
    ["images", "Proposed images and logos"],
    ["draft", "Draft pages"],
    ["blog", "Blog posts"],
    ["linkedin", "LinkedIn posts"],
    ["reference", "Past reviews, kept for reference"],
  ];

  /** Kinds that carry an approval status: things that will be published. */
  var CONTENT_KINDS = ["draft", "blog", "linkedin"];

  /**
   * Where something stands: the reviewers' approval saved with the Worker if
   * there is one, otherwise the status written in review/registry.json.
   * Returns { status: "needs-review" | "approved" | "posted", by, at, postedAt }.
   */
  function statusOf(item, approvals) {
    var live = item && approvals && item.id ? approvals[item.id] : null;
    if (live && (live.status === "approved" || live.status === "posted")) {
      return { status: live.status, by: live.by || null, at: live.at || null, postedAt: live.postedAt || null };
    }
    var s = item && (item.status === "approved" || item.status === "posted") ? item.status : "needs-review";
    return { status: s, by: (item && item.approvedBy) || null, at: (item && item.approvedAt) || null, postedAt: (item && item.postedAt) || null };
  }

  /**
   * The words on a draft's banner and in the Review tab:
   *   "Not published — needs review"
   *   "Approved — OK to post (by Therese, Dec 3, 2026)"
   *   "Posted (Dec 8, 2026)"
   */
  function statusLabel(st) {
    if (st && st.status === "posted") {
      var day = formatDay(st.postedAt);
      return "Posted" + (day ? " (" + day + ")" : "");
    }
    if (st && st.status === "approved") {
      var parts = [];
      if (st.by) parts.push("by " + st.by);
      var on = formatDay(st.at);
      if (on) parts.push(on);
      return "Approved — OK to post" + (parts.length ? " (" + parts.join(", ") + ")" : "");
    }
    return "Not published — needs review";
  }

  /** "Tue, Dec 8, 2026" in Pacific time, for planned publishing dates written as "2026-12-08". */
  function formatPlanned(ymd) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(ymd || ""))) return "";
    var d = new Date(ymd + "T12:00:00-08:00");
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "America/Los_Angeles" });
  }

  /** The registry item for the page at this address, if it is a draft or blog post under review. */
  function itemForPath(items, pathname) {
    var p = String(pathname || "/").replace(/index\.html?$/i, "");
    if (p.charAt(p.length - 1) !== "/") p += "/";
    for (var i = 0; i < (items || []).length; i++) {
      var it = items[i];
      if (it && (it.kind === "draft" || it.kind === "blog") && it.href === p) return it;
    }
    return null;
  }

  /**
   * Splits text with "to confirm" markers, [[Q3: the words]], into pieces the
   * page can draw safely with textContent: { text } or { text, q }.
   */
  function gapPieces(text) {
    var out = [];
    var re = /\[\[Q(\d+):\s*([^\]]+?)\]\]/g;
    var last = 0;
    var m;
    var s = String(text || "");
    while ((m = re.exec(s))) {
      if (m.index > last) out.push({ text: s.slice(last, m.index) });
      out.push({ text: m[2], q: Number(m[1]) });
      last = re.lastIndex;
    }
    if (last < s.length) out.push({ text: s.slice(last) });
    return out;
  }

  /** The text as it would be posted: markers replaced by their words. */
  function plainText(text) {
    return gapPieces(text).map(function (p) { return p.text; }).join("");
  }
  function reviewGroups(items) {
    var known = {};
    KINDS.forEach(function (k) { known[k[0]] = true; });
    var groups = KINDS.map(function (k) {
      return { kind: k[0], label: k[1], items: (items || []).filter(function (i) { return i && i.kind === k[0]; }) };
    });
    groups.push({ kind: "other", label: "Other", items: (items || []).filter(function (i) { return i && !known[i.kind]; }) });
    return groups.filter(function (g) { return g.items.length; });
  }

  var api = {
    threadFromPath: threadFromPath,
    pathFromThread: pathFromThread,
    answersThread: answersThread,
    isAddressed: isAddressed,
    openComments: openComments,
    formatDay: formatDay,
    logRows: logRows,
    summary: summary,
    answeredCount: answeredCount,
    answersByQuestion: answersByQuestion,
    answerThreads: answerThreads,
    approvedSummary: approvedSummary,
    questionNumbers: questionNumbers,
    reviewGroups: reviewGroups,
    statusOf: statusOf,
    statusLabel: statusLabel,
    formatPlanned: formatPlanned,
    itemForPath: itemForPath,
    gapPieces: gapPieces,
    plainText: plainText,
    KINDS: KINDS,
    CONTENT_KINDS: CONTENT_KINDS,
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TWReviewModel = api;
})(typeof window !== "undefined" ? window : this);
