# STATUS — theresewhite.com

**Last updated:** 2026-12-08

## One-line description
Static Next.js rebuild of the Wix marketing site for L. Therese White, employment mediator and workplace conflict coach, plus a calculator subdomain and a free-guide signup subdomain.

## Scope / positioning
- One job: get an HR leader or general counsel with a live conflict to book a confidential assessment.
- First build copies the live Wix site in design and words, at the Wix URLs (since 2026-10-18); redesign is a later phase.
- Collaborate and landing copy are drafts awaiting Therese's own words.

## Stack & hosting
- Next.js 16 (static export), React 19, Tailwind v4, TypeScript, Vitest.
- GitHub Pages via `.github/workflows/deploy.yml` on push to `main`.
- Web3Forms (forms), Loops (guide signups, welcome series and the Field Notes newsletter; Kit was retired on 2026-12-02), Calendly (booking), consent-gated analytics.
- Cloudflare Worker (`workers/review`) for reviewer comments and, from the content program, approvals: off on the book and calculator pages, live for the review copy. Approvals are deployed and saving.
- Review copy: the same code built with `SITE_MODE=review` (`.github/workflows/deploy-review.yml`, run by hand), published from `thirstypig/theresewhite-review`. `scripts/draft-guard.mjs` stops the production deploy if anything review-only reaches it.

## URLs
- Staging: https://theresewhite.bahtzang.com (`noindex`)
- Review copy for Bill and Therese: https://white.pasadenaworks.com (password screen, `noindex`; live since 2026-12-01)
- Production: https://www.theresewhite.com — still on Wix
- https://calculator.theresewhite.com
- https://book.theresewhite.com
- Repo: https://github.com/thirstypig/theresewhite.com

## Shipped (last 60 days)
- Calculator replaced with Therese's v2 and published at calculator.theresewhite.com in the live site's look (2026-10-16).
- CI typechecks before deploy; actions off Node 20.
- Word-for-word Wix copy: homepage, About, Endorsements, Case Studies, FAQ, Contact, legal, blog (ten posts), Wix header/footer, old URLs forwarded (2026-10-18).
- Style bible at `/stylebible` with a redesign homepage sample.
- book.theresewhite.com guide signup feeding Kit with per-post source tagging (2026-10-22).
- Two reviewer rounds applied to book and calculator pages; review gate then switched off (2026-10-26).
- Deploys survive Google Fonts outages; test landing pages retired; "Triple Take Tuesdays" removed from blog (2026-10-28).
- Contact redesign drafted on staging (2026-10-29).
- Booking buttons repointed to a new Calendly page after the old one died (2026-11-07).
- Book signups also join "Therese's Field Notes", the monthly Kit newsletter, and get a separate welcome email from a second Kit form (10215781) (2026-11-19).
- Homepage comparison at `/stylebible/compare` refreshed to Therese's November Wix changes; version 2 (`/stylebible/home`, same words) redesigned in the style bible's second-edition rules (2026-11-20). Same day, after James's review: version 2's panel logos became one grey row and its calculator a two-part card; version 3's calculator band now lists what the calculator adds up.
- Style bible locked (2026-11-21): every page under `/stylebible` opens only with the `/admin` password, and the deploy stops if one of those pages would be published without its password screen. The password can now be changed with `scripts/set-admin-password.sh`; before this, the deploy ignored the setting. Same change: on `/stylebible/compare`, switching Phone then Desktop no longer leaves blank space under columns 2 and 3.
- Site re-copied from the live Wix site (2026-12-01), which Therese had changed since October. Homepage `/` rebuilt to today's Wix page: new opening, free-guide section, no price, gray and blue bands. Header is gray with Case Studies out of the menu (the page itself stays). Every page now ends with the "Schedule Your Confidential Conflict Assessment" band in the footer, and every "Click Here" goes straight to Calendly, as on Wix. Contact has the new row of address, phone, email and LinkedIn and a blue "Schedule Your Assessment" button. FAQ has its new heading and introduction (the twelve answers were unchanged). The blog shows only the three posts Wix still publishes, with their cover pictures, in Wix's new look; the ten older posts Wix unpublished are kept unpublished in `content/posts-archive`.

## In progress
- Review copy at white.pasadenaworks.com, live since 2026-12-01: password screen, purple Feedback tab with instructions and a feedback log, green Review tab, and a check that stops the production deploy if any review piece would be published. The repository, deploy key, comment Worker update and `RESOLVE_TOKEN` secret are all done. Its contact form is live on purpose (James, 2026-12-01), and the Review tab warns reviewers that messages really reach Therese.
- Content program on the review copy (2026-12-01, PR "content program, batch 1"; review copy only, the production site is unchanged). Content first, design later (James). Twelve new draft pages: Services and one page per service (workplace mediation, one-on-one conflict coaching, facilitated team discussions, fact-finding interviews, prevention and resolution workshops), How it works, Who I help, Workplace mediator in Los Angeles, Resources, Mediation vs. investigation, Mediation vs. coaching. Two draft blog posts (planned Dec 15 and Dec 29) and eight LinkedIn posts (Tuesdays and Thursdays from Dec 8), from James's 50-angles document. Every page and post shows "Not published — needs review" until Therese or Bill approves it with its Approve button, then "Approved — OK to post", then "Posted" once James marks it. A content calendar (`/_review/calendar.html`) lists the posts by date with a copy button. The document's dollar figures and percentages are kept but highlighted yellow as "to confirm", each linked to one of 18 numbered questions for Therese at `/questions/`. The top and bottom menus show a proposed new structure, and the first mention of each service on a page links to its page, both marked as proposals. Waiting on: a Worker deploy so approvals save, and Therese's answers (most important: Q7, whether the five services are the full list).
- Menu redesign on the review copy (2026-12-01, after a design review James approved; review copy only). The proposed top menu is now five plain text links in the live menu's serif font (Services, How It Works, Resources, About, Contact; About moved to the right, three of them open a short list) and one filled "Book an Assessment" button that goes to Calendly. The proposed footer is one merged footer: under the "Schedule..." band, the contact details plus three link columns (Services, Resources, About), then a thin bar with the copyright and legal links; it replaces the old contact and legal row, so nothing appears twice, and on a phone the link groups open on tap. It adds a "Serving Los Angeles and Southern California" line. The menu uses Arial like the rest of the site (the serif font looked like a different site) with dark text, because the old blue-on-gray menu text was too faint (about 3.4:1 contrast), and a darker booking button for the same reason. Proposals are marked with a yellow "PROPOSAL" tag and dashed outline, and proposed links in the text with a small yellow square, deliberately unlike the pale yellow "to confirm" highlights. The new pages' text is narrower (about 70 characters a line) with a clearer heading scale and list bullets back. Moving from the live menu's blue boxes to plain links is a visible change Therese should agree to.
- Header proposal on the review copy (2026-12-01, James asked for a senior designer's fixes; review copy only): a white header with a thin line under it instead of flat gray, the logo without its blue frame and heavy shadow and sitting inside the header, and the footer band's "Click Here" button renamed "Book your assessment" in Arial and a darker, readable blue. The header and the footer each carry one yellow PROPOSAL tag. The homepage hero's "Click Here" booking button gets the same proposed change. Also fixed: a proposed service link in the homepage's large opening line made it wrap into the stat buttons; proposed links now skip text 20px and larger.
- Answers and approval counts on the review copy (2026-12-02; review copy only). The questions page now has an answer box under each question: drafts are kept in the browser until "Send answers", which saves each as "[Q3] ..." in the answers thread. Approve buttons stay disabled, showing "N questions left", until every question that page's highlights point at is answered (LinkedIn posts are checked per post; blog posts are approved on their own page). The Review tab shows "N of 18 answered", refreshed after sending, and "N of 23 approved" (22 until the version 2 homepage was added on 2026-12-07). `node scripts/review-comments.mjs answer 7 "..."` records an answer that came by email. Fixed: before this, the page told reviewers to answer with the Feedback tab, but the count read a different place, so answers would never have been counted; those older answers now count too.
- Draft pages and blog posts rewritten in Therese's voice and restyled like the live pages (2026-12-02, James; review copy only). Voice: a concrete moment first, short lines, first person, her own phrases from the live About page and homepage; spaced ellipses used sparingly and headings in sentence case. Look: a gray title band, then full-width bands alternating white, light gray and blue (a slightly deeper #1a73d4, so white text is readable), red section headings, and pull quotes. Every fact and every "to confirm" highlight is unchanged; the blog posts are shorter (about 4-minute reads) and their booking links go to Calendly.
- Review tab on the review copy now ends with "Past reviews, kept for reference" (2026-12-03; review copy only): links to the homepage comparison (`https://theresewhite.bahtzang.com/stylebible/compare/`), homepage versions 2 and 3, the style bible, the Contact redesign draft, and the live book and calculator pages. They open in a new tab, are not counted in the tab's "Review (N)" number, and may only point at the staging site, book. or calculator. (`scripts/build-review-site.mjs` refuses any other outside address).
- Version 2 homepage design moved to the review copy for Bill and Therese (2026-12-07, James): `/design/homepage-v2/` on white.pasadenaworks.com shows the exact page at `/stylebible/home`, with Feedback pins and an Approve button, and without the admin password. It is listed in the Review tab with the drafts, replacing its old past-reviews link. The review copy's proposed menus and buttons are switched off on pages under `/design/`, so they don't redraw the design being judged. Approving it means the rest of the site can be built in this design. It is not on the staging site: pins there would have needed exceptions in the check that keeps review tools off the future live site. Live since 2026-12-08 (PR #79), checked in a browser with one real pin, since marked addressed. The Contact redesign and the Collaborate and About drafts are still to be added to the review copy.
- Shorter review banner on phones (2026-12-08; review copy only). The "Not published — needs review" banner on draft pages took about 180px of a 844px phone screen. On screens under 640px it now drops the sentence that repeated the title and puts both Approve buttons on one row, 44px tall (the usual minimum for a thumb): 98px in all. Desktop is unchanged.
- Posting calendar on hold (James, 2026-12-07): as of 2026-12-07 none of the 18 questions were answered and none of the drafts approved, so the LinkedIn posts planned from Dec 8 won't go out on those dates. The dates move once approvals start; no reminder was sent.
- **Loops is live for book signups (2026-12-02).** book.theresewhite.com sends signups to Loops (team "L. Therese White", sending from therese@theresewhite.com; DNS verified, Therese's Google mail untouched). The repository variables NEXT_PUBLIC_LOOPS_FORM_ID and NEXT_PUBLIC_LOOPS_LIST_ID connect it. Emails send from therese@theresewhite.com (the sending domain moved from mail.theresewhite.com to the root on 2026-12-02, James's choice). Each signup joins the Field Notes list with its source tags and starts the running "Book download + Underneath Every Complaint" workflow: the book email at once, then the 7-email series on days 0, 2, 5, 8, 12, 16 and 21. A live test signup received the book email (confirmed by James). The 6 Kit contacts are on the Field Notes list. Field Notes #1 was sent from Loops on 2026-12-02 to the 6-contact list: 6 delivered, 0 bounces, 0 spam reports. The Kit account is being closed (James, 2026-12-02) and the Kit code is removed, so the book page always uses Loops and now says "A copy is on its way to your inbox too." There is no Kit fallback any more. All emails have a text header (name, title, series or issue label).
- Field Notes monthly draft job on James's Mac (`scripts/field-notes/draft.sh`, every Thursday; acts only before a first Tuesday) rewritten for Loops on 2026-12-02. Claude writes the issue with only the blog feed as a tool; `scripts/field-notes/loops.mjs` checks it, saves it as an unsent Loops draft for the Field Notes list, and sends James a test. Nothing in it can send or schedule. Both Keychain items are saved (the Claude token, item `field-notes-claude-token`, and a Loops API key, item `loops-api-key`), and a full dry run for January 5 succeeded on 2026-12-02 without saving anything. To replace the Claude token later: `claude setup-token`, copy the token, then `scripts/field-notes/save-token.sh`. Tokens from `claude setup-token` last a year and have no documented way to revoke them. First real run: Thursday, December 31, for the January 5 issue.
- Confirming the `/collaborate` form submission reached Therese.
- Contact redesign: needs wording approval, button names, field list, thank-you promises.

## Open bugs / known issues
- The version 2 design sample (`/stylebible/home`) still uses the Wix homepage words of 2026-11-20. One heading has changed on Wix since: the calculator heading is now "What's That / Unresolved Workplace Conflict / Actually Costing You?".
- The Wix copy can drift again whenever Therese edits Wix. Last full re-check: 2026-12-01 (captures in `docs/wix-capture/2026-12-01/`).
- Placeholders copied verbatim from Wix ("[NUMBER] business days", "Add subtitle.").
- Privacy and terms not lawyer-reviewed.
- The lock on `/admin` and `/stylebible` keeps visitors and search engines out, but it is not real security: it runs in the browser and this repo is public. Nothing confidential belongs on those pages.
- The `/admin` and `/stylebible` password is kept as the one the site was built with, on purpose (James, 2026-12-01), so Bill and Therese can type it easily. It is in the public repo's history and easy to guess, so it only keeps casual visitors out. James can change it at any time by running `scripts/set-admin-password.sh` in the Terminal app, then `gh workflow run deploy.yml`.

## Next phases (in order)
1. Finish the form delivery check. The Contact redesign is on hold until the move to Cal.com (James, 2026-11-21).
2. Content with Therese: About and `/collaborate` in her voice, book page, full copy review, welcome-series edits. Set aside for now (James, 2026-11-21).
3. Homepage video to her YouTube. The Calendly link in the guide's cheat sheet is on hold until the move to Cal.com.
4. Launch the calculator with the ad campaign.
5. Cut over from Wix (handle unbuilt Wix URLs per DEPLOY.md).
6. Later: redesign; paid referrals and referral-partner page.

## Decisions changed recently
- First build switched from simplified rebuild to exact Wix copy (2026-10-18).
- Calculator v2 replaced v1; email gate removed (2026-10-16).
- Monthly newsletter is "Therese's Field Notes" on the first Tuesday; Triple Take Tuesdays name dropped; every issue needs James's OK (2026-11-19).
- Contact form removed from `/contact` in favor of Calendly (2026-10-17); redesign proposes restoring it.
- Review gate off; both subdomains public (2026-10-26).
- Email moved from Kit to Loops, sending from the root domain theresewhite.com (James chose it over the safer mail. subdomain); Kit closed (2026-12-02). Past contacts get a personal note from Therese's Gmail, not a campaign, because Loops requires permission-based lists.
- Test landing pages retired for calculator.theresewhite.com (2026-10-28).
- Calendly URL changed (2026-11-07).
- Style bible locked behind the admin password instead of being taken down before cutover (2026-11-21).
- To-dos about Therese's own words set aside for now; Calendly left as it is until the planned move to Cal.com (2026-11-21).
- New content goes on the review copy first, each piece approved by Therese or Bill before it's posted; LinkedIn twice a week and the blog twice a month; figures from the 50-angles document kept but marked "to confirm"; content before design (2026-12-01).
