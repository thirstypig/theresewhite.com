// Proposals on the review copy (white.pasadenaworks.com), shown only there.
//
// 1. Proposed menus. The top menu becomes: Services (with each service under
//    it), How It Works, About, Case Studies, Insights, Resources, FAQ, and a
//    "Book an Assessment" button. The footer gains four columns: Services,
//    Resources, About and contact, Legal. Both carry a "Proposed menu" badge.
//    The live menus (src/content/wix/chrome.ts) are untouched; this script
//    hides them on the review copy and draws the proposal in their place.
// 2. Service links. Where a page first mentions a service ("mediation",
//    "one-on-one coaching", ...), that mention links to the service's page,
//    with a dotted underline so the reviewer can see it's a proposal. Only
//    the first mention of each service on a page, which is the usual SEO
//    practice: linking every mention reads as spam to people and to Google.
//
// Review copy only (see approvals.js for how it is loaded and guarded).
// Everything is drawn after React has taken over the page, so React doesn't
// undo it, and with textContent only.
(function () {
  "use strict";
  var cfg = window.TW_REVIEW || {};
  if (!cfg.site) return;

  var SERVICES = [
    { label: "Workplace mediation", href: "/services/workplace-mediation/" },
    { label: "One-on-one conflict coaching", href: "/services/conflict-coaching/" },
    { label: "Facilitated team discussions", href: "/services/team-facilitation/" },
    { label: "Fact-finding interviews", href: "/services/fact-finding-interviews/" },
    { label: "Prevention and resolution workshops", href: "/services/conflict-prevention-workshops/" },
  ];
  var TOP = [
    { label: "Services", href: "/services/", children: SERVICES },
    { label: "How It Works", href: "/how-it-works/" },
    { label: "About", href: "/about-therese/" },
    { label: "Case Studies", href: "/case-studies/" },
    { label: "Insights", href: "/blog/" },
    { label: "Resources", href: "/resources/" },
    { label: "FAQ", href: "/services-3/" },
  ];
  var CTA = { label: "Book an Assessment", href: "/contact/" };
  var FOOTER = [
    { title: "Services", links: [{ label: "All services", href: "/services/" }].concat(SERVICES) },
    { title: "Resources", links: [
      { label: "Workplace Conflict Cost Calculator", href: "https://calculator.theresewhite.com" },
      { label: "Free guide", href: "https://book.theresewhite.com" },
      { label: "Mediation vs. investigation", href: "/resources/mediation-vs-investigation/" },
      { label: "Mediation vs. coaching", href: "/resources/mediation-vs-coaching/" },
      { label: "Insights (blog)", href: "/blog/" },
      { label: "FAQ", href: "/services-3/" },
    ] },
    { title: "About and contact", links: [
      { label: "About Therese", href: "/about-therese/" },
      { label: "Who I help", href: "/who-i-help/" },
      { label: "How it works", href: "/how-it-works/" },
      { label: "Case studies", href: "/case-studies/" },
      { label: "Endorsements", href: "/team-1-1/" },
      { label: "Workplace mediator in Los Angeles", href: "/workplace-mediator-los-angeles/" },
      { label: "Contact", href: "/contact/" },
    ] },
    { title: "Legal", links: [
      { label: "Privacy policy", href: "/privacy-policy/" },
      { label: "Terms of use", href: "/terms-of-use/" },
      { label: "Accessibility", href: "/accessibility/" },
      { label: "Cookie preferences", href: "/cookie-preferences/" },
    ] },
  ];

  // Longest phrases first, so "workplace mediation" wins over "mediation".
  // (?<![\w-]) and (?![\w-]) keep whole words only: "pre-mediation" and
  // "mediations" aren't a mention of the service.
  var MENTIONS = [
    [/(?<![\w-])(?:workplace mediation|employment mediation|mediation)(?![\w-])/i, "/services/workplace-mediation/"],
    [/(?<![\w-])(?:one-on-one coaching|conflict coaching|individual coaching|coaching)(?![\w-])/i, "/services/conflict-coaching/"],
    [/(?<![\w-])facilitated team discussions?(?![\w-])/i, "/services/team-facilitation/"],
    [/(?<![\w-])fact-finding(?: interviews?)?(?![\w-])/i, "/services/fact-finding-interviews/"],
    [/(?<![\w-])(?:prevention(?: and |\/| & )resolution|conflict prevention(?:\/resolution)?|team) workshops?(?![\w-])/i, "/services/conflict-prevention-workshops/"],
  ];

  var STYLES = [
    ".rvp-badge{display:inline-block;margin:0 8px;padding:3px 8px;border-radius:999px;background:#7c3aed;color:#fff;font:700 11px/1.4 system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}",
    "nav[aria-label='Main']>ul:not([data-proposed-menu]),#wix-phone-menu>ul:not([data-proposed-menu]){display:none!important}",
    "[data-proposed-menu]{display:flex;align-items:center;gap:4px;list-style:none;margin:0;padding:0;font:15px/1.2 Arial,Helvetica,sans-serif}",
    "[data-proposed-menu]>li{position:relative}",
    "[data-proposed-menu] a{display:flex;align-items:center;height:43px;padding:0 10px;color:#fff;background:#0d63d1;border:1px solid #0d63d1;text-decoration:none;white-space:nowrap}",
    "[data-proposed-menu] a:hover,[data-proposed-menu] a:focus-visible{background:#fff;color:#0d63d1}",
    "[data-proposed-menu] a.rvp-cta{background:#2e92e5;border-color:#2e92e5;border-radius:999px;font-weight:700}",
    "[data-proposed-menu] a.rvp-cta:hover{background:#ed4545;border-color:#ed4545;color:#fff}",
    "[data-proposed-menu] .rvp-sub{display:none;position:absolute;top:100%;left:0;z-index:60;min-width:280px;margin:0;padding:6px 0;list-style:none;background:#fff;border:1px solid #c9c9c9;box-shadow:0 6px 18px rgba(0,0,0,.15)}",
    "[data-proposed-menu] li:hover>.rvp-sub,[data-proposed-menu] li:focus-within>.rvp-sub{display:block}",
    "[data-proposed-menu] .rvp-sub a{height:auto;padding:10px 14px;background:#fff;color:#0d63d1;border:0}",
    "[data-proposed-menu] .rvp-sub a:hover{background:#eef4fd}",
    "#wix-phone-menu>[data-proposed-menu]{flex-direction:column;justify-content:center;min-height:100%;padding:80px 0;gap:0}",
    "#wix-phone-menu>[data-proposed-menu] a{justify-content:center;height:56px;background:none;border:0;color:#22495a;font-size:20px}",
    "#wix-phone-menu>[data-proposed-menu] .rvp-sub{display:block;position:static;box-shadow:none;border:0;background:none;min-width:0;padding:0}",
    "#wix-phone-menu>[data-proposed-menu] .rvp-sub a{font-size:16px;height:40px;color:#3e569e}",
    "[data-proposed-footer]{max-width:980px;margin:0 auto;padding:24px 16px 8px;display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));font:15px/1.5 Arial,Helvetica,sans-serif;color:#414141}",
    "[data-proposed-footer] p{margin:0 0 6px;font-weight:700}",
    "[data-proposed-footer] ul{margin:0;padding:0;list-style:none}",
    "[data-proposed-footer] a{color:#414141;text-decoration:underline}",
    "[data-proposed-footer] .rvp-head{grid-column:1/-1}",
    "a[data-proposed-link]{color:inherit!important;text-decoration:underline dotted #7c3aed!important;text-decoration-thickness:2px!important;text-underline-offset:3px}",
  ].join("\n");

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { n[k] = props[k]; });
    (kids || []).forEach(function (k) { if (k) n.append(k); });
    return n;
  }
  function badge(text) {
    var b = el("span", { className: "rvp-badge", textContent: text || "Proposed menu" });
    b.setAttribute("data-proposed-badge", "");
    return b;
  }

  function menuList() {
    var ul = el("ul", {});
    ul.setAttribute("data-proposed-menu", "");
    ul.setAttribute("aria-label", "Proposed menu");
    TOP.forEach(function (item) {
      var li = el("li", {}, [el("a", { href: item.href, textContent: item.label })]);
      if (item.children) {
        li.append(el("ul", { className: "rvp-sub" }, item.children.map(function (c) {
          return el("li", {}, [el("a", { href: c.href, textContent: c.label })]);
        })));
      }
      ul.append(li);
    });
    ul.append(el("li", {}, [el("a", { href: CTA.href, className: "rvp-cta", textContent: CTA.label })]));
    ul.append(el("li", {}, [badge()]));
    return ul;
  }

  function addTopMenu() {
    var nav = document.querySelector("nav[aria-label='Main']");
    if (nav && !nav.querySelector("[data-proposed-menu]")) nav.append(menuList());
  }

  // The phone menu exists only while open, so add the proposal each time it opens.
  function watchPhoneMenu() {
    var header = document.querySelector("header");
    if (!header) return;
    new MutationObserver(function () {
      var dialog = document.getElementById("wix-phone-menu");
      if (dialog && !dialog.querySelector("[data-proposed-menu]")) dialog.append(menuList());
    }).observe(header, { childList: true, subtree: true });
  }

  function addFooter() {
    var footer = document.querySelector("footer");
    if (!footer || footer.querySelector("[data-proposed-footer]")) return;
    var box = el("div", {});
    box.setAttribute("data-proposed-footer", "");
    box.append(el("div", { className: "rvp-head" }, [badge("Proposed footer menu")]));
    FOOTER.forEach(function (col) {
      box.append(el("div", {}, [
        el("p", { textContent: col.title }),
        el("ul", {}, col.links.map(function (l) { return el("li", {}, [el("a", { href: l.href, textContent: l.label })]); })),
      ]));
    });
    footer.prepend(box);
  }

  /** Links the first mention of each service in the page's main text. */
  function addServiceLinks() {
    var main = document.getElementById("main");
    if (!main) return;
    var here = location.pathname;
    var todo = MENTIONS.filter(function (m) { return m[1] !== here; });
    var walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentElement;
        if (!p || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (p.closest("a,button,h1,h2,h3,h4,label,summary,script,style,[data-review-banner],[data-review-draft='questions'],[contenteditable]")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    // A text node can name several services; after each link, the rest of the
    // text goes back in the queue to be checked for the others.
    while (nodes.length && todo.length) {
      var node = nodes.shift();
      for (var i = 0; i < todo.length; i++) {
        var m = todo[i][0].exec(node.nodeValue);
        if (!m) continue;
        var after = node.splitText(m.index);
        after.nodeValue = after.nodeValue.slice(m[0].length);
        var a = el("a", { href: todo[i][1], textContent: m[0], title: "Proposed link to the service page" });
        a.setAttribute("data-proposed-link", "");
        node.parentNode.insertBefore(a, after);
        todo.splice(i, 1);
        nodes.unshift(after);
        break;
      }
    }
  }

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
    var anchor = document.getElementById("main") || document.querySelector("header") || document.body;
    whenHydrated(anchor, function () {
      addTopMenu();
      watchPhoneMenu();
      addFooter();
      addServiceLinks();
    });
  }

  function start() {
    if (document.documentElement.classList.contains("vr-locked")) document.addEventListener("vr-unlocked", mount, { once: true });
    else mount();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
