@AGENTS.md

# Write like a product manager, not an engineer — everywhere

James runs this project as a product owner. He is comfortable with software and
makes the calls on scope, cost and risk, but he is not writing the code, and he
should never have to decode jargon to answer a question, judge a result, or read
back what was done months later.

**This applies to everything written here**, not only to the conversation:
questions, options, recommendations, summaries, explanations of failures — and
equally commit messages, code comments, specs, plans, post-mortems, `DEPLOY.md`,
and the `detail` text in `src/content/todos.ts`.

## The rules

- **College-level English.** Plain, complete sentences. No shorthand, no
  abbreviations he would have to expand, no terms of art dropped in casually.
- **Lead with what it means, then what it is.** "The check could report all
  clear on a page that was actually broken" lands. "metaContent has first-match
  semantics" does not. Name the consequence first; add the mechanism only if
  someone needs it to act.
- **Explain a technical term the first time it appears**, in a few words, or
  find a plainer one. Some terms are genuinely the clearest option — say what
  they mean and move on.
- **When the decision is his, give him the tradeoff, not the implementation.**
  What it costs, what it protects against, what breaks if we skip it.
- **Say plainly when something is uncertain, unverified, or turned out wrong.**
  A confident summary that quietly papers over a bad assumption is worse than an
  honest one.

## Precision is not the thing being simplified

Plain language means plain **sentences**, not vague content. Exact file names,
function names, commands, numbers and values are the substance — keep every one
of them. A code comment that is easy to read but no longer true about the code
is a defect, and a worse one than a comment nobody enjoys reading.

So: keep `scripts/verify-built-output.mjs`, keep `--max-time 10`, keep the
twenty-page count. Drop the sentences that only another engineer could parse,
and replace them with sentences that say what those things do and why anyone
should care.

## The test

Before writing anything — a message, a commit, a comment — ask whether someone
who ships software for a living, but has not read this code, could act on it
without a follow-up question. If not, rewrite it.

## Status file

STATUS.md is read by Jimmy's claude.ai assistant as the source of truth. Whenever a change affects scope, stack, hosting, URLs, shipped features, open bugs, or next phases, update STATUS.md and its Last updated date in the SAME commit.

## Review copy (white.pasadenaworks.com)

Bill and Therese comment on and approve drafts on the review copy, built
with `SITE_MODE=review` and deployed by hand (`gh workflow run deploy-review.yml`).
They get in with Nodding's sign-in (since 2026-12-23), not a password: `/_review/gate.js`
(`review/site/signin-gate.js`) keeps each page hidden until Nodding unlocks it. Publish it only
while Nodding's Sign-in gate setting for `therese-white` is on, or the copy opens to anyone.
The staging build becomes the live site at cutover, and
`scripts/draft-guard.mjs` stops its deploy if any review tool is in it.

- Anything they must comment on or approve goes on the review copy, never
  as pins on the staging site. Doing it on staging would mean writing
  exceptions into that guard.
- Design samples go under `src/app/(landing)/design/` as `page.review.tsx`,
  re-exporting the `/stylebible` page, with a `draft` entry and a
  `reviewOnlyRoutes` entry in `review/registry.json` (PR #79).
  `review/program/proposals.js` skips `/design/` pages, because its proposed
  menus would otherwise redraw the design being judged.
- Questions for Therese (`/questions/`) are multiple choice (PR #87). Each
  question's choices live in `src/review/questions.ts`. A suggestion comes
  only from her live site or is the cautious option, never an invented fact,
  and is tagged "suggested" but never picked for her, so a quick Send can't
  record a guess as her answer. Question numbers never change; retire, don't
  remove.
- Comments, answers and approvals live in Nodding (nodding.pasadenaworks.com,
  site `therese-white`) since 2026-12-21. James reads and manages them in its
  admin. A question or item changed here must be changed there too.
- To check a review-copy page on your own machine, stand in for Nodding the
  way `fakeNodding` in `e2e/review.spec.ts` does. The real one only answers
  addresses listed for the site in its admin.
- `workers/review` is the retired comment service. Don't delete it or its
  storage; James decides.
- After merging a review-copy change, redeploy it by hand and look at the
  live page; the staging deploy doesn't update it.

## Email (Loops)

Therese's email runs on Loops (team "L. Therese White"), sending from
therese@theresewhite.com. Kit is retired. Setup and how to test:
DEPLOY.md, "Loops, step by step". Traps and working email settings:
`docs/solutions/email/loops-email-setup-and-formatting.md`.

- Writes reach real people. Never send, start a workflow, or email a list
  without James's explicit OK; send him a test (`/preview`) first.
- Only people who signed up go on a list. Past contacts are invited
  personally, never imported.
- To change an email in the running book-signup series, James pauses it in
  Loops, Claude edits and sends him a test, and James resumes it.
- The monthly Field Notes job (`scripts/field-notes/`) can only save drafts
  and send James a test. To replace its Claude token, James copies a fresh
  `claude setup-token` token and Claude runs `scripts/field-notes/save-token.sh`.

## Live Wix site (until cutover)

www.theresewhite.com is still on Wix, under Therese's name, and Claude can
change it through the Wix connection.

- Get James's OK before each change there, and never publish the site:
  publishing also puts Therese's unfinished edits live.
- Pages, and apps that have pages, can only be deleted by a person in the Wix
  editor.
- Create a forward before opening its old address. Wix keeps serving a "not
  found" it has already shown (more than nine minutes on 2026-12-11).
