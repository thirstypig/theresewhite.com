// Shared logic for the review copy (white.pasadenaworks.com): the To do tab's
// groups, what a draft's banner says, and "to confirm" markers.
//
// No page drawing here, so scripts/review-model.test.ts can test all of it.
// In the browser it loads as a plain script and sets window.TWReviewModel;
// review-tab.js, banners.js and calendar.js read it from there.
(function (root) {
  "use strict";

  /** "Dec 1, 2026", in Pacific time (where Therese works), or "" for a bad date. */
  function formatDay(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric", timeZone: "America/Los_Angeles",
    });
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
   * The To do tab's sections, in this order, leaving out empty ones. Each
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
   * Where something stands, from review/registry.json. Live approvals are in
   * Nodding, which needs a sign-in, so they aren't shown on the page itself.
   * Returns { status: "needs-review" | "approved" | "posted", by, at, postedAt }.
   */
  function statusOf(item) {
    var s = item && (item.status === "approved" || item.status === "posted") ? item.status : "needs-review";
    return { status: s, by: (item && item.approvedBy) || null, at: (item && item.approvedAt) || null, postedAt: (item && item.postedAt) || null };
  }

  /**
   * An answer started in the old answer form and never sent, as text, or "".
   * The form kept { picks: [labels], text } as JSON, and before 2026-12-19
   * the plain text of its box.
   */
  function unsentAnswer(raw) {
    if (!raw) return "";
    try {
      var d = JSON.parse(raw);
      if (d && Array.isArray(d.picks)) return d.picks.map(String).concat(String(d.text || "").trim()).filter(Boolean).join("\n");
    } catch { /* older plain-text draft */ }
    return String(raw).trim();
  }

  /**
   * The words on a draft's banner and in the To do tab:
   *   "Draft — not published"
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
    return "Draft — not published";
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
    formatDay: formatDay,
    questionNumbers: questionNumbers,
    reviewGroups: reviewGroups,
    statusOf: statusOf,
    unsentAnswer: unsentAnswer,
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
