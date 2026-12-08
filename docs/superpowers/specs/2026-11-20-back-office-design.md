# Therese White back office — design

Status: approved by James 2026-11-20 ("ok, write the build plan"). Bill and
Therese have not reviewed it yet; their answers may change phases 4 and 5.

Companion pages (private claude.ai artifacts, James can share them):
- Plan, style sheets and pricing: https://claude.ai/artifact/XB14dHWajFrfrQDrjme6cG
- Clickable mockups (7 screens): https://claude.ai/artifact/Hn41NU1yGid5LidLLZZYE9
- How-To for Therese and Bill: https://claude.ai/artifact/U5gEkBMe7312vECSRcSTY8

## Why

theresewhite.com is leaving Wix. Wix bundled forms, a contact list, a blog
editor and booking links; each needs a replacement. James wants one simple
place where Therese, Bill (who will do most of the follow-up) and James see
every new person, every call, the newsletter and the blog, modeled on
ops.pasadenaworks.com but built more carefully.

## Goals

1. Every lead lands in one customer list (CRM) automatically, matched by
   email address, whichever way they arrived: contact form, Cal.com booking,
   or free-guide signup in Kit.
2. Three logins (Therese, Bill, James) with identical access.
3. The CRM shows the same people two ways: a board with four stages and a
   searchable list.
4. A "Today" page that answers "what needs me?" in under a minute, with links
   to every tool.
5. Booking moves from Calendly to Cal.com.
6. A blog editor simpler than Tina.

## Non-goals

- No change to the public site's words or design here (that is version 2 of
  the homepage, a separate track).
- No automated email sequences (Kit's paid plan); Field Notes stays as it is.
- No case files: CRM notes are for follow-up, never confidential session
  content.
- No analytics or tracking of individual visitors.

## Anti-goals (would make this a failure even if it worked)

- A lead silently lost. The contact form must still email Therese if every
  new piece is down.
- Anyone on the internet able to write records into the CRM (the Pasadena
  Works mistake: its n8n address sat in the page source, and forged and blank
  records got in).
- Bill needing training to use it.

## Constraints

- Public site stays free static hosting on GitHub Pages.
- Back-office servers may run on Railway, in James's existing account
  (decided 2026-11-20). Everything else on free plans.
- Therese's data is separate from Pasadena Works: her own Railway project,
  her own Twenty.
- Write everything (code comments, commits, docs) the way CLAUDE.md asks:
  plain English, consequences first.

## Approaches considered

| | What | Cost | Verdict |
|---|---|---|---|
| A | Copy Pasadena Works: Twenty + n8n + self-hosted Cal.com on Railway | ~$37/mo | Rejected: n8n webhook is public and forgeable; self-hosted Cal.com costs $12.50/mo for no gain |
| B | Twenty on Railway + a Cloudflare Worker as the only way in + hosted Cal.com free plan | ~$19–23/mo | **Chosen** |
| C | Free only: HubSpot free CRM or Kit tags | $0 | Rejected by James: he wants Twenty |

## Decisions

- **CRM:** Twenty, self-hosted on Railway from the same starter kit Pasadena
  Works uses (`nomideusz/twenty-railway`), in a new Railway project
  `theresewhite`. Measured cost of Pasadena's copy: $18.48/month.
- **Pipeline lives on People**, not on Twenty's separate Opportunities
  object: one record per person is simpler for Bill. Custom fields on
  Person:
  - `stage` (select): `NEW`, `ASSESSMENT_BOOKED`, `WORKING_TOGETHER`, `CLOSED`
    — labels "New", "Assessment booked", "Working together", "Closed".
  - `leadSource` (select): `CONTACT_FORM`, `BOOKING`, `GUIDE`, `REFERRAL`, `OTHER`.
  - `nextStep` (text), `fieldNotes` (boolean), `organization` (text; kept
    as text rather than Twenty's Company records so the connector never has
    to match companies). Role goes in Twenty's built-in `jobTitle`.
  - Two saved views: "Pipeline" (board grouped by `stage`) and "People"
    (table: name, company, leadSource, stage, updated, nextStep).
- **Screens:** Twenty's own screens for People and Pipeline at first.
  Our own simplified screens only if Bill finds Twenty too busy (phase 6,
  not planned yet).
- **Lead connector:** one Cloudflare Worker, `theresewhite-leads`, is the
  only thing allowed to write to Twenty. It holds the Twenty key as a
  Cloudflare secret. Three doors:
  - `POST /form` from the website, protected by Cloudflare Turnstile (free
    bot check, verified server-side) and an origin check.
  - `POST /cal/<secret path>` from Cal.com, verified with Cal.com's
    signature header (HMAC SHA-256).
  - `POST /kit/<secret path>` from Kit's subscriber webhook (Kit does not
    sign webhooks, so the long random path is the protection).
- **The contact form keeps posting to Web3Forms exactly as now** (works
  without JavaScript and is the safety net). When JavaScript runs, it also
  sends a copy to the Worker's `/form`.
- **Matching:** lowercase, trimmed email is the key. An existing person is
  updated, never duplicated; stage only moves forward automatically (a new
  form from someone "Working together" never resets them to "New").
- **Booking:** Cal.com hosted free plan, Therese's own account, event
  "Confidential Conflict Assessment". All booking links change in one place.
- **Today page and logins:** a small Node server on Railway (`ops/` in this
  repo), server-side Basic Auth with three users, reading Twenty, Cal.com and
  Kit with keys held in Railway variables. Planned separately after Bill and
  Therese review the mockups.
- **Blog editor:** trial Pages CMS against Tina with one real post; Therese
  picks. Planned separately.

## Left to the builder

Exact Twenty API calls for the installed version (REST or GraphQL), the
Worker's internal structure, and the Railway resource settings, within the
interfaces the plan fixes.

## Open questions for Bill and Therese (do not block phases 1–3)

1. When a lead comes in, does it go to Bill first? (Sets the default owner.)
2. Anything missing from the seven screens?
3. Which email should Cal.com and Twenty accounts use for Therese?
