# STATUS — theresewhite.com
Last updated: 2026-11-30
TL;DR: The rebuilt site is on staging while the real site is still on Wix; the redesigned homepage is waiting for reviewers, and the first Field Notes newsletter is drafted for December 1 pending a test send and James's OK. The open pull request adding the working rules is waiting on review.

## What it is
- Static Next.js rebuild of the Wix marketing site for L. Therese White, employment mediator and workplace conflict coach, plus a calculator subdomain and a free-guide signup subdomain.
- One job: get an HR leader or general counsel with a live conflict to book a confidential assessment.
- First build copies the live Wix site's design and words at the Wix URLs; redesign is a later phase. Collaborate and landing copy are drafts awaiting Therese's own words.

## Stack & hosting
- Next.js 16 (static export), React 19, Tailwind v4, TypeScript, Vitest. GitHub Pages, deployed by `.github/workflows/deploy.yml` on push to `main`; CI typechecks first.
- Web3Forms (forms), Kit (guide signups and newsletter), Calendly (booking), consent-gated analytics.
- Cloudflare Worker (`workers/review`) for reviewer comments; currently off.

## URLs
- Staging: https://theresewhite.bahtzang.com (`noindex`). Production: https://www.theresewhite.com (still on Wix).
- https://calculator.theresewhite.com and https://book.theresewhite.com
- Repo: https://github.com/thirstypig/theresewhite.com

## Shipped recently
- 2026-11-21: Style bible locked: every `/stylebible` page opens only with the `/admin` password, and the deploy stops if one would publish without its password screen. Password now changeable via `scripts/set-admin-password.sh` (the deploy used to ignore the setting). Fixed blank space on `/stylebible/compare` after switching Phone then Desktop.
- 2026-11-20: Homepage comparison (`/stylebible/compare`) refreshed to Therese's November Wix changes; version 2 (`/stylebible/home`) redesigned to the style bible's second edition. After James's review: version 2's panel logos became one grey row and its calculator a two-part card; version 3's calculator band lists what the calculator adds up.
- 2026-11-19: Book signups also join "Therese's Field Notes" (monthly Kit newsletter) and get a separate welcome email from a second Kit form (10215781). Monthly draft job added on James's Mac.
- 2026-11-07: Booking buttons repointed to a new Calendly page after the old one died.
- 2026-10-29: Contact redesign drafted on staging.
- 2026-10-28: Deploys survive Google Fonts outages; test landing pages retired; "Triple Take Tuesdays" removed from the blog.
- 2026-10-26: Two reviewer rounds applied to the book and calculator pages; review gate switched off.
- 2026-10-22: book.theresewhite.com guide signup feeding Kit, with per-post source tagging.
- 2026-10-18: Word-for-word Wix copy (homepage, About, Endorsements, Case Studies, FAQ, Contact, legal, ten blog posts, header/footer), old URLs forwarded. Style bible at `/stylebible` with a redesign homepage sample.
- 2026-10-16: Calculator replaced with Therese's v2 at calculator.theresewhite.com in the live site's look.

## In progress
- PR #57, "docs: adopt the Vibe Coding Playbook": adds the playbook rules to CLAUDE.md, `docs/decisions.md`, a spec template and `docs/setup-plan.md` (plans only, nothing installed). This STATUS.md handoff rides on the same PR. Awaiting Jimmy's review.
- Version 2 homepage: next is turning on comment pins on `/stylebible` so the reviewers and Therese can approve it; they need a password first (undecided which). Once approved, the rest of the site gets built in that design.
- Field Notes issue #1 drafted in Kit for Tuesday 2026-12-01; awaiting a test send and James's approval. Untested: whether the welcome email reaches someone already on the list.
- Field Notes draft job (`scripts/field-notes/draft.sh`, Thursdays 9 a.m., acts only before a first Tuesday) saves a Kit draft and never sends. Needs a long-lived Claude Code token in the Keychain to keep working past 2026-11-22; whether that was done is unknown.
- Confirming the `/collaborate` form submission reached Therese. Contact redesign on hold until the move to Cal.com.

## Open issues / blockers
- Staging homepage still shows the October 18 Wix words; Therese has since changed the live homepage (new headline, free-guide section, price removed). Must update before cutover.
- Placeholders copied verbatim from Wix ("[NUMBER] business days", "Add subtitle."). Privacy and terms not lawyer-reviewed. Kit confirmation email likely never test-delivered.
- The `/admin` and `/stylebible` lock keeps out visitors and search engines but is not real security (browser-side, public repo). Nothing confidential belongs there. Its password is still the original one visible in the repo.

## Next up
1. Finish the form delivery check.
2. Content with Therese (About and `/collaborate` in her voice, book page, copy review, Kit emails); set aside for now.
3. Homepage video to her YouTube; the guide cheat sheet's Calendly link waits for Cal.com.
4. Launch the calculator with the ad campaign. 5. Cut over from Wix (unbuilt Wix URLs per DEPLOY.md). 6. Later: redesign; paid referrals and a referral-partner page.

## Recent decisions
- 2026-11-30: Playbook's `/features` folder rule adapted to Next.js. Why: moving page files would change or break public addresses.
- 2026-11-21: Style bible locked behind the admin password rather than taken down before cutover. Why: keeps the samples available for review while keeping visitors and search engines out.
- 2026-11-21: Therese's-own-words to-dos set aside; Calendly left alone. Why: a move to Cal.com is planned.
- 2026-11-19: Newsletter is "Therese's Field Notes," first Tuesday monthly; Triple Take Tuesdays dropped (name decided 2026-10-28). Every issue needs James's OK. Why: unknown.
- 2026-11-07: Calendly URL changed. Why: the old page died.
- 2026-10-28: Test landing pages retired. Why: calculator.theresewhite.com is the one in use.
- 2026-10-26: Review gate off; both subdomains public. Why: both pages were going public after the two review rounds.
- 2026-10-18: First build switched from a simplified rebuild to exact Wix copy. Why: Therese should not see design changes before she has agreed to leave Wix; the simplified design waits for phase two.
- 2026-10-17: Contact form removed from `/contact` in favor of Calendly; the redesign proposes restoring it. Why: unknown.
- 2026-10-16: Calculator v2 replaced v1; email gate removed. Why: unknown.

## Needs Jimmy
- Review and merge PR #57.
- Approve Field Notes issue #1 after a test send, before 2026-12-01.
- Change the admin password (`scripts/set-admin-password.sh`) and decide which password reviewers get.
- Confirm the Field Notes job's long-lived token is in the Keychain.
