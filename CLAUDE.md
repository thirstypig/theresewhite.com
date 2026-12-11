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

Also at the end of any session where code, decisions or plans changed, check STATUS.md is current and commit it with the session's other changes (`/status` does this). Never put secrets, API keys, settings values, passwords, or personal details about clients in STATUS.md: treat it as public, because the repository is public.

## Email (Loops)

Therese's email runs on Loops (team "L. Therese White"), sending from
therese@theresewhite.com. Kit is retired. Setup and how to test:
DEPLOY.md, "Loops, step by step". Traps and working email settings:
`docs/solutions/email/loops-email-setup-and-formatting.md`.

- Writes reach real people. Never send, start a workflow, or email a list
  without James's explicit OK; send him a test (`/preview`) first.
- Only people who signed up go on a list. Past contacts are invited
  personally, never imported.
- The monthly Field Notes job (`scripts/field-notes/`) can only save drafts
  and send James a test. To replace its Claude token, James copies a fresh
  `claude setup-token` token and Claude runs `scripts/field-notes/save-token.sh`.

## Vibe Coding Playbook (added 2026-11-30)

The sections below come from James's Vibe Coding Playbook. Everything above
this heading predates it and still applies, including the rule to write like a
product manager: these sections follow it too.

### Project
- What it is: a Next.js 16 site (React 19, Tailwind v4, TypeScript) exported as plain static files (`output: "export"` in `next.config.ts`) and published to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`. The same build also produces calculator.theresewhite.com and book.theresewhite.com. A small Cloudflare Worker in `workers/review/` stores reviewer comments, answers and approvals for the review copy at white.pasadenaworks.com (built with `SITE_MODE=review` by `.github/workflows/deploy-review.yml`); it is off for the book and calculator pages.
- Run it locally: `npm install`, then `npm run dev` and open http://localhost:3160.
- Run the checks: `npm run typecheck`, `npm test` (Vitest, the test files sit next to the code they test), `npm run build`, then `npm run verify:build` (checks the finished pages before they ship). CI runs all four, in that order.
- Browser tests: Playwright is installed (`npm run test:e2e`, tests in `e2e/`). Today they only check that the review copy's tools never reach the production site and that the review copy's own tools work. CI does not run them yet, and the site's main flows (booking, contact form, calculator, signup, locked pages) are not covered; see `docs/setup-plan.md`.

### Communication rules
- End every task with a summary of 5 lines or fewer: what changed, what was tested and how, what is NOT tested, risks, and decisions needed from me.
- Don't dump long logs or full files unless I ask.
- When you need my input, ALWAYS use the AskUserQuestion tool. Never ask open-ended questions in chat.
- Before any non-trivial change, state your assumptions in one line. Ask first if a wrong guess would waste real time.
- Start bigger tasks in plan mode.

### Testing rules
- Before building a feature, turn each acceptance criterion in the spec into a test, and show me the test list first.
- Tests must fail before the feature exists and pass after it's built.
- Never edit a test just to make it pass without telling me why.
- Every user-facing feature or page change needs a Playwright check of its main flow, in `e2e/`.
- Run the full test suite and show me the results before saying a task is done.

### Architecture rules
Adapted for Next.js, which decides a page's web address from where its file sits (see `docs/decisions.md`):
- Page files stay where the router needs them: `src/app/(site)/<page>/page.tsx` and `src/app/(landing)/<page>/page.tsx`. Never move a page file to tidy the code; that changes or breaks its public address.
- Keep page files thin. A feature's logic lives in `src/lib/<name>.ts` (with its test beside it), its words in `src/content/`, and its building blocks in `src/components/` (a subfolder such as `src/components/blog/` when it has several parts).
- Don't reach into another feature's internal pieces; use what that feature's main file offers.
- Code more than one feature uses goes in `src/lib/` or `src/components/` as one shared copy, never pasted into a second place.
- Ask me before changing anything outside the current feature, especially `src/app/layout.tsx`, the `(site)`/`(landing)` layouts, `src/lib/site-config.ts`, `next.config.ts`, the build scripts and the deploy workflow, since those affect every page.
- New features get a new module (a new file or folder), not more code added to an existing one.

### Workflow rules
- Commit after every working step with a clear message.
- Before finishing, list the files you touched and what else could be affected.
- Never put secrets in code. Use .env, and make sure it's in .gitignore. (It is: `.env*` is ignored, with `.env.example` as the one allowed exception. The values in `.env.example` are public by design; keep it that way.)
- Add logging to new features. (The site has no server, so for pages this means build-time checks and, at most, client-side error reporting. The review Worker is the one place server logs exist. See `docs/setup-plan.md`.)
- Read /docs/decisions.md before changing architecture, and add a line for each new decision.

### Second-opinion review
- When I ask for a review, review as if you didn't write the code. Report only bugs, security holes, or data-loss risks, each tied to a spec requirement or a failing test. No style nitpicks.
- External reviewers (like Codex) are read-only. Only Claude Code edits code.

### Lessons learned
- 2026-11-30: Asked an open-ended question in chat instead of using AskUserQuestion. Every question goes through the tool.
