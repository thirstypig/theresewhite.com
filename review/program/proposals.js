// Proposals on the review copy (white.pasadenaworks.com), shown only there.
//
// 1. Proposed menus, redesigned 2026-12-01 after a design review (James
//    approved: fewer items, plain text links, a lean footer, yellow marking).
//    - Top menu: Services ▾, How It Works, Resources ▾, About ▾, Contact, and
//      one filled "Book an Assessment" button that goes to Calendly, like the
//      live site's assessment button. Items are plain text links in the
//      site's Arial, so the button is the only thing that looks like a
//      button. Each ▾ opens on hover, keyboard focus, or a click or tap on the
//      arrow. On a phone the three lists start closed and open on tap.
//    - Footer (merged into one, 2026-12-01): under the existing "Schedule..."
//      band, the contact details plus three link columns (Services,
//      Resources, About), then a thin bar with the copyright and legal
//      links. It replaces the old contact and legal row, so nothing appears
//      twice. A "Serving Los Angeles and Southern California" line links to
//      the location page. On a phone the link groups open on tap.
//    - Font (changed 2026-12-01): Arial like the rest of the site, dark text
//      with a blue underline for the current page and on hover.
//    - Header and booking band (proposed 2026-12-01, James asked for a
//      senior designer's fixes): a white header with a thin line under it
//      instead of flat gray, the logo without its blue frame and heavy
//      shadow, sitting inside the header instead of hanging below it, and
//      the footer band's "Click Here" button renamed "Book your assessment"
//      in Arial and a darker, readable blue (the same for "Click Here"
//      booking buttons in the page, such as the homepage hero's). The whole
//      header bar carries
//      one PROPOSAL tag, replacing the menu's own tag on computers, and the
//      whole footer (band, links and bottom bar) carries one more.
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
  // Design samples under /design/ (the version 2 homepage, 2026-12-07) are
  // reviewed as they are. The proposed menus, header and booking buttons
  // would redraw the very design being judged, so none of them run there.
  // Planning notes under /plans/ (2026-12-11) are not site pages at all, so
  // they get no proposed menus either.
  if (/^\/(design|plans)\//.test(location.pathname)) return;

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
    "[data-proposed-menu]{outline:2px dashed #1A1A1A;outline-offset:6px}",
    "[data-proposed-menu]>.rvp-tag{position:absolute;top:-17px;left:-8px;z-index:61;display:block;line-height:0}",
    // The whole footer (band, links, bottom bar) is one proposal, one tag.
    "footer[data-proposed-footer-wrap]{position:relative;outline:2px dashed #1A1A1A;outline-offset:-5px}",
    "footer[data-proposed-footer-wrap]>.rvp-tag{position:absolute;top:2px;right:10px;z-index:61;display:block;line-height:0}",
    // Hide the live menus; the proposal is drawn in their place.
    "nav[aria-label='Main']>ul:not([data-proposed-menu]),#wix-phone-menu>ul:not([data-proposed-menu]){display:none!important}",
    "nav[aria-label='Main']{margin-left:auto}",
    // Top menu: plain text links in Arial, the font of almost all the site's
    // text (measured 2026-12-01: about 90% Arial; the serif "forum" font was
    // used only by the old menu, so it looked like a different site). Dark
    // text with blue only as the accent: blue text on the gray header was
    // about 3.4:1 contrast, under the 4.5:1 minimum for text this size.
    "nav[aria-label='Main']>[data-proposed-menu]{position:relative;display:flex;align-items:center;gap:2px;list-style:none;margin:0;padding:0;font:400 15px/1.2 Arial,Helvetica,sans-serif;letter-spacing:.01em}",
    "@media (min-width:1024px){nav[aria-label='Main']>[data-proposed-menu]{font-size:16px;gap:8px}}",
    "@media (min-width:1280px){nav[aria-label='Main']>[data-proposed-menu]{gap:14px}}",
    "[data-proposed-menu]>li{position:relative;display:flex;align-items:center}",
    "[data-proposed-menu] a.rvp-top{display:flex;align-items:center;height:43px;padding:0 6px;color:#1f2933;text-decoration:none;white-space:nowrap;border-bottom:3px solid transparent}",
    "[data-proposed-menu] a.rvp-top:hover,[data-proposed-menu] a.rvp-top:focus-visible,[data-proposed-menu] a.rvp-top[aria-current=page]{border-bottom-color:#0d63d1}",
    "[data-proposed-menu] .rvp-toggle{display:flex;align-items:center;justify-content:center;width:24px;height:43px;margin-left:-4px;padding:0;border:0;background:none;color:#1f2933;font-size:12px;cursor:pointer}",
    "[data-proposed-menu] .rvp-toggle:focus-visible{outline:2px solid #0d63d1;outline-offset:-2px}",
    "[data-proposed-menu] .rvp-toggle span{display:inline-block;transition:transform .15s}",
    "[data-proposed-menu] li.rvp-open>.rvp-toggle span{transform:rotate(180deg)}",
    // White on #0d63d1 is about 5.6:1; on the old light blue #2e92e5 it was 3.3:1.
    "[data-proposed-menu] a.rvp-cta{display:flex;align-items:center;height:43px;margin-left:10px;padding:0 20px;border-radius:999px;background:#0d63d1;color:#fff;font:700 15px/1 Arial,Helvetica,sans-serif;letter-spacing:.01em;text-decoration:none;white-space:nowrap}",
    "[data-proposed-menu] a.rvp-cta:hover,[data-proposed-menu] a.rvp-cta:focus-visible{background:#0a4fa8}",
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
    // Footer: one footer. Under the existing "Schedule..." band: contact
    // details plus three link columns, then a thin bottom bar with the
    // copyright and the legal links. It replaces the old contact and legal
    // row (hidden on the review copy), so nothing appears twice. On a phone:
    // contact first, the three link groups as tap-to-open sections with
    // 48px rows, and the bottom bar stacked.
    "footer>[data-replaced-by-proposal]{display:none!important}",
    "[data-proposed-footer]{position:relative;max-width:980px;margin:28px auto 16px;padding:0 16px;font:15px/1.5 Arial,Helvetica,sans-serif;color:#414141;box-sizing:border-box}",
    "[data-proposed-footer] a{color:#414141;text-decoration:none}",
    "[data-proposed-footer] a:hover,[data-proposed-footer] a:focus-visible{color:#000;text-decoration:underline;text-underline-offset:2px}",
    "[data-proposed-footer] .rvp-f-grid{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:32px;padding:8px 0 28px}",
    "[data-proposed-footer] .rvp-f-name{margin:0 0 4px;font-weight:700;color:#1f2933}",
    "[data-proposed-footer] .rvp-f-contact p{margin:0}",
    "[data-proposed-footer] .rvp-f-contact .rvp-f-gap{margin-top:12px}",
    "[data-proposed-footer] summary{list-style:none;margin:0 0 8px;font:700 13px/1.6 Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#1f2933;pointer-events:none}",
    "[data-proposed-footer] summary::-webkit-details-marker{display:none}",
    "[data-proposed-footer] details ul{margin:0;padding:0;list-style:none}",
    "[data-proposed-footer] details li{margin:0 0 6px}",
    "[data-proposed-footer] .rvp-f-bar{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 24px;padding:16px 0 4px;border-top:1px solid #c9c6c6;font-size:13px}",
    "[data-proposed-footer] .rvp-f-bar ul{display:flex;flex-wrap:wrap;gap:4px 18px;margin:0;padding:0;list-style:none}",
    "[data-proposed-footer] .rvp-f-bar a{text-decoration:underline;text-underline-offset:2px}",
    "@media (max-width:767px){" +
      "[data-proposed-footer]{margin:28px 6px 16px;padding:0 10px}" +
      "[data-proposed-footer] .rvp-f-grid{grid-template-columns:1fr;gap:0;padding-bottom:16px}" +
      "[data-proposed-footer] .rvp-f-contact{padding-bottom:20px}" +
      "[data-proposed-footer] details{border-top:1px solid #c9c6c6}" +
      "[data-proposed-footer] details:last-child{border-bottom:1px solid #c9c6c6}" +
      "[data-proposed-footer] summary{display:flex;justify-content:space-between;align-items:center;min-height:48px;margin:0;pointer-events:auto;cursor:pointer}" +
      "[data-proposed-footer] summary::after{content:'+';font-size:20px;font-weight:400}" +
      "[data-proposed-footer] details[open] summary::after{content:'−'}" +
      "[data-proposed-footer] details li{margin:0}" +
      "[data-proposed-footer] details li a{display:flex;align-items:center;min-height:44px}" +
      "[data-proposed-footer] details ul{padding-bottom:8px}" +
      "[data-proposed-footer] .rvp-f-bar{flex-direction:column;align-items:flex-start}" +
      "[data-proposed-footer] .rvp-f-bar a{display:inline-flex;align-items:center;min-height:36px}" +
    "}",
    "a.rvp-location::after{content:'';display:inline-block;width:8px;height:8px;margin-left:4px;vertical-align:super;background:#FFD60A;border:1px solid #1A1A1A}",
    // Header proposal: white bar, thin line, logo unframed and inside the bar.
    "header[data-proposed-header-wrap]{background:#fff!important;border-bottom:1px solid #e3e3e3}",
    "[data-proposed-header]{position:relative;outline:2px dashed #1A1A1A;outline-offset:-5px}",
    "[data-proposed-header]>.rvp-tag{position:absolute;top:2px;right:10px;left:auto;z-index:61;display:block;line-height:0}",
    "@media (min-width:768px){[data-proposed-header]{height:96px!important}}",
    "header[data-proposed-header-wrap] a[aria-label^='L. Therese White']{border:0!important;border-radius:0!important;box-shadow:none!important;margin-top:0!important;align-self:center!important}",
    "header[data-proposed-header-wrap] a[aria-label^='L. Therese White'] img{width:160px!important}",
    "@media (min-width:768px){header[data-proposed-header-wrap] a[aria-label^='L. Therese White'] img{width:176px!important}}",
    // One tag for the whole header bar on computers, so the menu drops its own.
    "[data-proposed-header] nav[aria-label='Main']>[data-proposed-menu]{outline:none}",
    "[data-proposed-header] nav[aria-label='Main']>[data-proposed-menu]>.rvp-tag{display:none}",
    // Footer band: a button that says what it does, readable, in Arial.
    "[data-proposed-band] a{font:700 16px/1.2 Arial,Helvetica,sans-serif!important;text-transform:none!important;letter-spacing:.01em!important;background:#0d63d1!important}",
    "[data-proposed-band] a:hover,[data-proposed-band] a:focus-visible{background:#0a4fa8!important}",
    "a[data-proposed-button]{position:relative;font:700 16px/1.2 Arial,Helvetica,sans-serif!important;text-transform:none!important;letter-spacing:.01em!important;background:#0d63d1!important;outline:2px dashed #1A1A1A;outline-offset:4px}",
    "a[data-proposed-button]:hover,a[data-proposed-button]:focus-visible{background:#0a4fa8!important}",
    "a[data-proposed-button]>.rvp-tag{position:absolute;top:-17px;left:-8px;z-index:61;display:block;line-height:0}",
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
   * Draws one merged footer under the footer's "Schedule..." band (its first
   * child): contact details and three link columns, then a bottom bar with
   * the copyright and legal links. The contact details and legal links are
   * copied from the existing contact and legal row, so they stay whatever the
   * live footer says; that row is then hidden. Copies, not moves: React owns
   * the original row, and moving its pieces can break React later.
   */
  function addFooter() {
    var footer = document.querySelector("footer");
    if (!footer || footer.querySelector("[data-proposed-footer]")) return;
    var band = footer.firstElementChild;
    var row = band && band.nextElementSibling;
    var contact = row && row.firstElementChild;
    var legal = row && row.lastElementChild;
    if (!contact || !legal || contact === legal) return;

    var box = el("div", {});
    box.setAttribute("data-proposed-footer", "");
    box.setAttribute("aria-label", "Proposed footer");

    // Contact column: the live lines, with the name in bold, then email and
    // phone, then the proposed location line. The copyright moves to the bar.
    var lines = [].slice.call(contact.children);
    var copyright = lines.pop();
    var col = el("div", { className: "rvp-f-contact" });
    lines.forEach(function (p, i) {
      var c = p.cloneNode(true);
      c.removeAttribute("class");
      if (i === 0) c.className = "rvp-f-name";
      if (c.querySelector("a[href^='mailto:']")) c.className = "rvp-f-gap";
      col.append(c);
    });
    var loc = el("a", { href: LOCATION.href, className: "rvp-location", textContent: LOCATION.label });
    loc.setAttribute("data-proposed-location", "");
    col.append(el("p", { className: "rvp-f-gap" }, [loc]));

    var grid = el("div", { className: "rvp-f-grid" }, [col]);
    FOOTER.forEach(function (c) {
      var d = el("details", {}, [
        el("summary", { textContent: c.title }),
        el("ul", {}, (c.href ? [{ label: "All " + c.title.toLowerCase(), href: c.href }] : []).concat(c.links).map(function (l) {
          return el("li", {}, [el("a", { href: l.href, textContent: l.label })]);
        })),
      ]);
      d.className = "rvp-col";
      grid.append(d);
    });

    // Bottom bar: copyright, then the legal links and Collaborate.
    var barLinks = [].slice.call(legal.querySelectorAll("a")).map(function (a) {
      return el("li", {}, [el("a", { href: a.getAttribute("href"), textContent: a.textContent.trim() })]);
    });
    var bar = el("div", { className: "rvp-f-bar" }, [
      el("span", { textContent: copyright ? copyright.textContent.trim() : "" }),
      el("ul", { "aria-label": "Legal" }, barLinks),
    ]);
    bar.querySelector("ul").setAttribute("aria-label", "Legal and more");

    box.append(grid, bar);
    footer.insertBefore(box, row);
    row.setAttribute("data-replaced-by-proposal", "");
    footer.setAttribute("data-proposed-footer-wrap", "");
    footer.append(tag("div"));

    // On a computer every group shows; on a phone they start closed.
    var phone = window.matchMedia("(max-width: 767px)");
    function sync() { box.querySelectorAll("details").forEach(function (d) { d.open = !phone.matches; }); }
    sync();
    if (phone.addEventListener) phone.addEventListener("change", sync);
  }

  /** Marks the header bar as a proposal: white background, unframed logo. */
  function addHeader() {
    var header = document.querySelector("header");
    var bar = header && header.firstElementChild;
    if (!bar || bar.hasAttribute("data-proposed-header")) return;
    header.setAttribute("data-proposed-header-wrap", "");
    bar.setAttribute("data-proposed-header", "");
    bar.append(tag("div"));
  }

  /** Renames the footer band's "Click Here" button and marks the band. */
  function addBand() {
    var footer = document.querySelector("footer");
    var band = footer && footer.firstElementChild;
    var inner = band && band.firstElementChild;
    var button = inner && inner.querySelector("a");
    if (!button || inner.hasAttribute("data-proposed-band")) return;
    inner.setAttribute("data-proposed-band", "");
    button.textContent = "Book your assessment";
  }

  /**
   * The same rename for "Click Here" booking buttons in the page itself (the
   * homepage hero has one): any link to Calendly whose whole text is "Click
   * Here". Each is outlined and tagged as a proposal.
   */
  function addBookingButtons() {
    var main = document.getElementById("main");
    if (!main) return;
    main.querySelectorAll("a[href^='https://calendly.com/']").forEach(function (a) {
      if (!/^click here$/i.test(a.textContent.trim()) || a.hasAttribute("data-proposed-button")) return;
      a.setAttribute("data-proposed-button", "");
      a.textContent = "Book your assessment";
      a.append(tag("span"));
    });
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
        // Skip large display text (20px and up), such as the homepage's
        // opening line: a link there changes its width, and on the homepage
        // that made the line wrap and push the paragraph into the stat
        // buttons (seen 2026-12-01). Body text is where these links belong.
        if (parseFloat(getComputedStyle(p).fontSize) >= 20) return NodeFilter.FILTER_REJECT;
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
      addHeader();
      addTopMenu();
      watchPhoneMenu();
      addBand();
      addFooter();
      addBookingButtons();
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
