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

  /** How many different questions have an answer: "[Q3] ..." counts once for Q3. */
  function answeredCount(comments) {
    var seen = {};
    (comments || []).forEach(function (c) {
      var m = c && typeof c.text === "string" && /^\s*\[Q(\d+)\]/i.exec(c.text);
      if (m) seen[Number(m[1])] = true;
    });
    return Object.keys(seen).length;
  }

  /**
   * The Review tab's sections, in this order, leaving out empty ones. Each
   * item in review/registry.json names its kind; an unknown kind is listed
   * under "Other" so a typo can't make an item vanish.
   */
  var KINDS = [
    ["questions", "Questions to answer"],
    ["wording", "Proposed wording"],
    ["images", "Proposed images and logos"],
    ["draft", "Draft pages"],
    ["plan", "Plans"],
  ];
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
    reviewGroups: reviewGroups,
    KINDS: KINDS,
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TWReviewModel = api;
})(typeof window !== "undefined" ? window : this);
