// The review copy's feedback log (/_review/comments.html): every comment on
// white.pasadenaworks.com from the Worker's GET /comments/all, open ones
// first, addressed ones with the date they were addressed. Behind the same
// password screen as the rest of the review copy.
//
// Comments are untrusted input: rendered with textContent only.
(function () {
  "use strict";
  var cfg = window.TW_REVIEW || {};
  var model = window.TWReviewModel;

  function cell(label, kids, cls) {
    var td = document.createElement("td");
    td.dataset.label = label;
    if (cls) td.className = cls;
    if (typeof kids === "string") td.textContent = kids;
    else kids.forEach(function (k) { td.append(k); });
    return td;
  }
  function span(text, cls) {
    var s = document.createElement("span");
    s.className = cls;
    s.textContent = text;
    return s;
  }

  function render(rows) {
    var body = document.getElementById("log-body");
    body.replaceChildren();
    rows.forEach(function (r) {
      var tr = document.createElement("tr");
      tr.dataset.status = r.addressed ? "addressed" : "open";
      if (r.addressed) tr.className = "addressed";
      var link = document.createElement("a");
      link.href = r.href;
      link.textContent = r.href;
      var page = [link];
      if (r.pinned) page.push(span("Pinned on the page", "pin"));
      var status = r.addressed
        ? [span("Addressed " + r.addressedOn, "badge done")].concat(r.note ? [span(r.note, "note")] : [])
        : [span("Open", "badge open")];
      tr.append(cell("Page", page), cell("Comment", r.text, "text"), cell("Made", r.made), cell("Status", status));
      body.append(tr);
    });
  }

  function load() {
    var state = document.getElementById("log-state");
    if (!cfg.api || !cfg.site || !model) {
      state.textContent = "The feedback log isn't connected to the comment service.";
      return;
    }
    fetch(cfg.api.replace(/\/$/, "") + "/comments/all?site=" + encodeURIComponent(cfg.site))
      .then(function (res) { return res.ok ? res.json() : Promise.reject(res.status); })
      .then(function (data) {
        var rows = model.logRows(Array.isArray(data && data.comments) ? data.comments : [], cfg.site);
        if (!rows.length) { state.textContent = "No comments yet."; return; }
        var s = model.summary(rows);
        var counts = document.getElementById("log-counts");
        counts.textContent = s.total + " comment" + (s.total === 1 ? "" : "s") + ": " + s.open + " open, " + s.addressed + " addressed";
        counts.hidden = false;
        render(rows);
        state.hidden = true;
        document.getElementById("log-table").hidden = false;
      })
      .catch(function () {
        state.textContent = "The comments could not be loaded. Please try again in a minute.";
      });
  }

  function start() {
    if (document.documentElement.classList.contains("vr-locked")) document.addEventListener("vr-unlocked", load, { once: true });
    else load();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
