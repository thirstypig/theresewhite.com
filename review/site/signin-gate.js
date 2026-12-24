// The review copy's sign-in screen (white.pasadenaworks.com), served as
// /_review/gate.js since 2026-12-23. It replaces the shared review password:
// reviewers sign in with Nodding's emailed link instead (Nodding's "Sign-in
// gate" setting for therese-white), which unlocks the page and the Feedback
// tab together for 30 days.
//
// This file only keeps every page hidden until Nodding has confirmed the
// reviewer's session and set <html data-nodding-unlocked>. Nodding draws the
// "Sign in to view this review copy" screen itself. If Nodding can't be
// reached, the page stays hidden: a review copy fails shut.
//
// NOT SECURITY, like the password before it: the page's files can still be
// fetched directly. It keeps unfinished pages away from casual visitors and
// crawlers, per person instead of with one shared word.
//
// It loads without defer, so the rule is in place before the page is drawn.
// (book.theresewhite.com and calculator.theresewhite.com still use
// review/gate.js, the password screen; they aren't on Nodding.)
(() => {
  const style = document.createElement("style");
  style.textContent = "html:not([data-nodding-unlocked]) body{visibility:hidden!important}";
  document.head.appendChild(style);
})();
