// Proposals on the review copy (white.pasadenaworks.com), shown only there.
//
// 1. Proposed menus, redesigned 2026-12-01 after a design review (James
//    approved: fewer items, plain text links, a lean footer, yellow marking).
//    - Top menu: Services ▾, How It Works, Resources ▾, About ▾, Contact, and
//      one filled "Book an Assessment" button that goes to Calendly, like the
//      live site's assessment button. Items are plain text links in the live
//      menu's serif font, so the button is the only thing that looks like a
//      button. Each ▾ opens on hover, keyboard focus, or a click or tap on the
//      arrow. On a phone the three lists start closed and open on tap.
//    - Footer: three link columns (Services, Resources, About) between the
//      existing "Schedule..." band and the existing contact and legal row, so
//      the legal links appear once. A "Serving Los Angeles and Southern
//      California" line, linking to the location page, joins the contact
//      details.
//    - Marking: the menus are drawn as they would look after launch. Only a
//      yellow "PROPOSAL" tag with a black border and a dashed outline mark
//      them as proposals. That is deliberately unlike the "to confirm"
//      highlights (pale yellow fill, dotted gold line), so the two can't be
//      confused.
//    The live menus (src/content/wix/chrome.ts) are untouched; this script
//    hides them on the review copy and draws the proposal in their place.
// 2. Service links. Where a page first mentions a service ("mediation",
//    "one-on-one coaching", ...), that mention links to the service's page,
//    shown in the normal link style followed by a small yellow square, so the
//    reviewer can see it's a proposal. Only the first mention of each service
//    on a page, and none at all when the page already links to that service
//    (for example a card whose title is the link): linking every mention
//    reads as spam to people and to Google.
//
// Review copy only (see approvals.js for how it is loaded and guarded).
// Everything is drawn after React has taken over the page, so React doesn't
// undo it, and with textContent only.
(function () {
  "use strict";
  var cfg = window.TW_REVIEW || {};
  if (!cfg.site) return;

  // Same address as calendlyUrl in src/content/wix/chrome.ts.
  var CALENDLY = "https://calendly.com/therese-white-meeting/assessment";
  var SERVICES = [
    { label: "Workplace mediation", href: "/services/workplace-mediation/" },
    { label: "One-on-one conflict coaching", href: "/services/conflict-coaching/" },
    { label: "Facilitated team discussions", href: "/services/team-facilitation/" },
    { label: "Fact-finding interviews", href: "/services/fact-finding-interviews/" },
    { label: "Prevention and resolution workshops", href: "/services/conflict-prevention-workshops/" },
  ];
  var RESOURCES = [
    { label: "Blog", href: "/blog/" },
    { label: "Workplace Conflict Cost Calculator", href: "https://calculator.theresewhite.com" },
    { label: "Free guide", href: "https://book.theresewhite.com" },
    { label: "FAQ", href: "/services-3/" },
  ];
  var TOP = [
    { label: "Services", href: "/services/", children: [{ label: "All services", href: "/services/" }].concat(SERVICES) },
    { label: "How It Works", href: "/how-it-works/" },
    { label: "Resources", href: "/resources/", children: RESOURCES.concat([{ label: "All resources", href: "/resources/" }]) },
    { label: "About", href: "/about-therese/", children: [
      { label: "About Therese", href: "/about-therese/" },
      { label: "Who I Help", href: "/who-i-help/" },
      { label: "Case Studies", href: "/case-studies/" },
      { label: "Endorsements", href: "/team-1-1/" },
    ] },
    { label: "Contact", href: "/contact/" },
  ];
  var CTA = { label: "Book an Assessment", href: CALENDLY };
  var FOOTER = [
    { title: "Services", href: "/services/", links: SERVICES },
    { title: "Resources", href: "/resources/", links: [
      { label: "Blog", href: "/blog/" },
      { label: "Cost Calculator", href: "https://calculator.theresewhite.com" },
      { label: "Free guide", href: "https://book.theresewhite.com" },
      { label: "FAQ", href: "/services-3/" },
    ] },
    { title: "About", links: [
      { label: "About Therese", href: "/about-therese/" },
      { label: "How it works", href: "/how-it-works/" },
      { label: "Who I help", href: "/who-i-help/" },
      { label: "Case studies", href: "/case-studies/" },
      { label: "Contact", href: "/contact/" },
    ] },
  ];
  var LOCATION = { label: "Serving Los Angeles and Southern California", href: "/workplace-mediator-los-angeles/" };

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

  // Yellow #FFD60A with near-black #1A1A1A text and border (12.3:1). The
  // border matters: yellow alone nearly vanishes on the gray header (#ccc)
  // and footer (#e8e6e6).
  var STYLES = [
    ".rvp-badge{display:inline-block;padding:2px 6px;background:#FFD60A;color:#1A1A1A;border:1px solid #1A1A1A;border-radius:0;font:700 11px/1.4 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}",
    "[data-proposed-menu],[data-proposed-footer]{outline:2px dashed #1A1A1A;outline-offset:6px}",
    "[data-proposed-menu]>.rvp-tag,[data-proposed-footer]>.rvp-tag{position:absolute;top:-17px;left:-8px;z-index:61;display:block;line-height:0}",
    // Hide the live menus; the proposal is drawn in their place.
    "nav[aria-label='Main']>ul:not([data-proposed-menu]),#wix-phone-menu>ul:not([data-proposed-menu]){display:none!important}",
    "nav[aria-label='Main']{margin-left:auto}",
    // Top menu: plain text links in the live menu's serif, one filled button.
    "nav[aria-label='Main']>[data-proposed-menu]{position:relative;display:flex;align-items:center;gap:2px;list-style:none;margin:0;padding:0;font-family:var(--wix-forum),Georgia,serif;font-size:15px;letter-spacing:.05em}",
    "@media (min-width:1024px){nav[aria-label='Main']>[data-proposed-menu]{font-size:17px;gap:6px}}",
    "@media (min-width:1280px){nav[aria-label='Main']>[data-proposed-menu]{font-size:19px;gap:10px}}",
    "[data-proposed-menu]>li{position:relative;display:flex;align-items:center}",
    "[data-proposed-menu] a.rvp-top{display:flex;align-items:center;height:43px;padding:0 6px;color:#0d63d1;text-decoration:none;white-space:nowrap;border-bottom:2px solid transparent}",
    "[data-proposed-menu] a.rvp-top:hover,[data-proposed-menu] a.rvp-top:focus-visible,[data-proposed-menu] a.rvp-top[aria-current=page]{border-bottom-color:#0d63d1}",
    "[data-proposed-menu] .rvp-toggle{display:flex;align-items:center;justify-content:center;width:24px;height:43px;margin-left:-4px;padding:0;border:0;background:none;color:#0d63d1;font-size:13px;cursor:pointer}",
    "[data-proposed-menu] .rvp-toggle:focus-visible{outline:2px solid #0d63d1;outline-offset:-2px}",
    "[data-proposed-menu] .rvp-toggle span{display:inline-block;transition:transform .15s}",
    "[data-proposed-menu] li.rvp-open>.rvp-toggle span{transform:rotate(180deg)}",
    "[data-proposed-menu] a.rvp-cta{display:flex;align-items:center;height:43px;margin-left:8px;padding:0 18px;border-radius:999px;background:#2e92e5;color:#fff;font:700 14px/1 Arial,Helvetica,sans-serif;letter-spacing:.04em;text-decoration:none;white-space:nowrap}",
    "[data-proposed-menu] a.rvp-cta:hover,[data-proposed-menu] a.rvp-cta:focus-visible{background:#ed4545}",
    "[data-proposed-menu] .rvp-sub{display:none;position:absolute;top:100%;left:0;z-index:60;min-width:280px;margin:0;padding:6px 0;list-style:none;background:#fff;border:1px solid #c9c9c9;box-shadow:0 6px 18px rgba(0,0,0,.15);font:16px/1.3 Arial,Helvetica,sans-serif;letter-spacing:0}",
    "nav[aria-label='Main'] [data-proposed-menu] li:hover>.rvp-sub,nav[aria-label='Main'] [data-proposed-menu] li:focus-within>.rvp-sub,[data-proposed-menu] li.rvp-open>.rvp-sub{display:block}",
    "[data-proposed-menu] .rvp-sub a{display:block;padding:10px 16px;color:#0d63d1;text-decoration:none}",
    "[data-proposed-menu] .rvp-sub a:hover,[data-proposed-menu] .rvp-sub a:focus-visible{background:#eef4fd}",
    // Phone menu: the three lists start closed and open on tap; the button
    // is full width at the bottom.
    "#wix-phone-menu>[data-proposed-menu]{position:relative;display:flex;flex-direction:column;align-items:stretch;list-style:none;margin:80px 20px 24px;padding:0;font:20px/1.2 Arial,Helvetica,sans-serif}",
    "#wix-phone-menu>[data-proposed-menu]>li{flex-wrap:wrap;justify-content:center;border-bottom:1px solid #e2d8d0}",
    "#wix-phone-menu>[data-proposed-menu] a.rvp-top{height:56px;color:#22495a;border:0}",
    "#wix-phone-menu>[data-proposed-menu] .rvp-toggle{width:48px;height:56px;color:#22495a;font-size:16px}",
    "#wix-phone-menu>[data-proposed-menu] .rvp-sub{position:static;flex-basis:100%;min-width:0;box-shadow:none;border:0;background:none;padding:0 0 8px;text-align:center}",
    "#wix-phone-menu>[data-proposed-menu] .rvp-sub a{min-height:44px;display:flex;align-items:center;justify-content:center;color:#3e569e;font-size:17px}",
    "#wix-phone-menu>[data-proposed-menu]>li.rvp-cta-item{border:0;padding-top:20px}",
    "#wix-phone-menu>[data-proposed-menu] a.rvp-cta{flex:1;justify-content:center;height:52px;margin:0;font-size:16px}",
    // Footer: three columns between the band and the contact/legal row.
    "[data-proposed-footer]{position:relative;max-width:948px;margin:28px auto 8px;padding:8px 0;display:grid;gap:8px 24px;grid-template-columns:repeat(3,1fr);font:15px/2 Arial,Helvetica,sans-serif;color:#414141}",
    "[data-proposed-footer] .rvp-col-head{margin:0 0 4px;font:700 13px/1.6 Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase}",
    "[data-proposed-footer] .rvp-col-head a{color:#414141;text-decoration:none}",
    "[data-proposed-footer] ul{margin:0;padding:0;list-style:none}",
    "[data-proposed-footer] a{color:#414141;text-decoration:none}",
    "[data-proposed-footer] a:hover,[data-proposed-footer] a:focus-visible{text-decoration:underline;color:#000}",
    "@media (max-width:640px){[data-proposed-footer]{grid-template-columns:1fr 1fr;margin:28px 16px 8px}[data-proposed-footer] li a{display:inline-flex;align-items:center;min-height:44px;line-height:1.3}}",
    "p.rvp-location{margin-top:12px}",
    "p.rvp-location a{text-decoration:underline;text-underline-offset:2px}",
    "p.rvp-location a::after{content:'';display:inline-block;width:8px;height:8px;margin-left:4px;vertical-align:super;background:#FFD60A;border:1px solid #1A1A1A}",
    // Service links in the text: the normal link style plus a yellow square.
    "a[data-proposed-link]{color:#0d63d1!important;text-decoration:underline!important;text-underline-offset:2px}",
    "a[data-proposed-link]::after{content:'';display:inline-block;width:8px;height:8px;margin-left:3px;vertical-align:super;background:#FFD60A;border:1px solid #1A1A1A}",
  ].join("\n");

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { n[k] = props[k]; });
    (kids || []).forEach(function (k) { if (k) n.append(k); });
    return n;
  }
  /** The yellow "PROPOSAL" tag on the outline's corner (an li inside a list). */
  function tag(tagName) {
    var box = el(tagName, { className: "rvp-tag" }, [el("span", { className: "rvp-badge", textContent: "Proposal" })]);
    box.setAttribute("data-proposed-badge", "");
    box.setAttribute("aria-hidden", "true");
    return box;
  }
  function isHere(href) {
    return href.charAt(0) === "/" && location.pathname === href;
  }
  function closeAll(except) {
    document.querySelectorAll("[data-proposed-menu] li.rvp-open").forEach(function (li) {
      if (li === except) return;
      li.classList.remove("rvp-open");
      var b = li.querySelector(".rvp-toggle");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  }

  function menuList() {
    var ul = el("ul", {});
    ul.setAttribute("data-proposed-menu", "");
    ul.setAttribute("aria-label", "Proposed menu");
    TOP.forEach(function (item) {
      var a = el("a", { href: item.href, className: "rvp-top", textContent: item.label });
      if (isHere(item.href)) a.setAttribute("aria-current", "page");
      var li = el("li", {}, [a]);
      if (item.children) {
        var btn = el("button", { type: "button", className: "rvp-toggle" }, [el("span", { textContent: "▾" })]);
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "Show " + item.label + " pages");
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          var open = !li.classList.contains("rvp-open");
          closeAll(li);
          li.classList.toggle("rvp-open", open);
          btn.setAttribute("aria-expanded", String(open));
        });
        li.append(btn, el("ul", { className: "rvp-sub" }, item.children.map(function (c) {
          return el("li", {}, [el("a", { href: c.href, textContent: c.label })]);
        })));
      }
      ul.append(li);
    });
    ul.append(el("li", { className: "rvp-cta-item" }, [el("a", { href: CTA.href, className: "rvp-cta", textContent: CTA.label })]));
    ul.append(tag("li"));
    return ul;
  }

  function addTopMenu() {
    var nav = document.querySelector("nav[aria-label='Main']");
    if (nav && !nav.querySelector("[data-proposed-menu]")) nav.append(menuList());
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("[data-proposed-menu] li.rvp-open")) closeAll(null);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(null); });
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

  /**
   * Puts the three proposed columns between the footer's "Schedule..." band
   * (its first child) and its contact and legal row, and adds the location
   * line under the contact details, above the copyright line.
   */
  function addFooter() {
    var footer = document.querySelector("footer");
    if (!footer || footer.querySelector("[data-proposed-footer]")) return;
    var box = el("div", {});
    box.setAttribute("data-proposed-footer", "");
    box.setAttribute("aria-label", "Proposed footer menu");
    box.append(tag("div"));
    FOOTER.forEach(function (col) {
      var head = el("p", { className: "rvp-col-head" }, [col.href ? el("a", { href: col.href, textContent: col.title }) : document.createTextNode(col.title)]);
      box.append(el("div", {}, [
        head,
        el("ul", {}, col.links.map(function (l) { return el("li", {}, [el("a", { href: l.href, textContent: l.label })]); })),
      ]));
    });
    var band = footer.firstElementChild;
    if (band && band.nextElementSibling) footer.insertBefore(box, band.nextElementSibling);
    else footer.append(box);
    var row = box.nextElementSibling;
    var contact = row && row.firstElementChild;
    if (contact) {
      var p = el("p", { className: "rvp-location" }, [el("a", { href: LOCATION.href, textContent: LOCATION.label })]);
      p.setAttribute("data-proposed-location", "");
      // Above the copyright line, which is the column's last line.
      contact.insertBefore(p, contact.lastElementChild);
    }
  }

  /** Links the first mention of each service in the page's main text. */
  function addServiceLinks() {
    var main = document.getElementById("main");
    if (!main) return;
    var here = location.pathname;
    // Skip this page's own service, and any service the page already links
    // to (a card title, a link written into the text): one link per target.
    var todo = MENTIONS.filter(function (m) {
      return m[1] !== here && !main.querySelector('a[href="' + m[1] + '"]');
    });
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
