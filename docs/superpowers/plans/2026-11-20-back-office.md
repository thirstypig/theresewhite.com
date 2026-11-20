# Therese White Back Office Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every lead (contact form, Cal.com booking, free-guide signup) lands automatically in Therese's own Twenty CRM, one record per person, and booking moves from Calendly to Cal.com.

**Architecture:** Twenty runs in a new Railway project. A new Cloudflare Worker, `theresewhite-leads`, is the only writer to Twenty: it verifies each caller (Turnstile for the website, a signature for Cal.com, a secret path for Kit), turns the input into one lead shape, and creates or updates the person by email. The contact form keeps posting to Web3Forms as its safety net and, when JavaScript runs, also sends a copy to the Worker.

**Tech Stack:** Twenty (self-hosted, `nomideusz/twenty-railway`), Railway, Cloudflare Workers + Turnstile + `wrangler`, Cal.com hosted free plan, Kit webhooks, Next.js 16 static site, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-20-back-office-design.md`

**Scope of this plan:** phases 1–3 of the spec (CRM, connector, Cal.com). The Today page with logins (`ops/`) and the blog editor get their own plans after Bill and Therese review the mockups; see "Later plans" at the end.

## Global Constraints

- Public site stays free static hosting on GitHub Pages; nothing in `src/` may need a server.
- Twenty is Therese's alone: new Railway project `theresewhite`, never the `pasadenaworks` project.
- Only `theresewhite-leads` holds the Twenty API key, as a Cloudflare secret `TWENTY_API_KEY`. Never in the repo, the page, or a commit.
- Stage values exactly: `NEW`, `ASSESSMENT_BOOKED`, `WORKING_TOGETHER`, `CLOSED`. Source values exactly: `CONTACT_FORM`, `BOOKING`, `GUIDE`, `REFERRAL`, `OTHER`.
- Email is the match key: `trim()` then lowercase.
- Stage only moves forward automatically, in the order above; `CLOSED` is never set or left automatically.
- The contact form's Web3Forms post must keep working with JavaScript off and with the Worker down.
- Allowed browser origins for `/form`: `https://www.theresewhite.com`, `https://theresewhite.com`, `https://book.theresewhite.com`, plus the staging origin in `wrangler.toml` `[vars]`.
- Comments, commits and docs follow CLAUDE.md: plain English, consequence first. Update `STATUS.md` (and its Last updated date) in the same commit as any shipped change.
- Workflow: branch → PR → rebase-merge.

## Review Focus

1. **One person through two doors within seconds** (guide signup, then a booking a minute later): expected one person with both events, never two records. Test in Task 3.
2. **Same email typed differently** (`Dana@Example.com ` vs `dana@example.com`): expected one person. Test in Task 2.
3. **Twenty is down or slow**: expected the visitor still sees the form's normal thank-you (from Web3Forms) and Therese still gets the email; the Worker answers 502 and logs, nothing hangs past 10 seconds. Test in Task 4.
4. **Cal.com cancellation or reschedule**: expected a note on the person, no stage change. Test in Task 4.
5. **Someone already "Working together" fills in the form or downloads the guide**: expected a note added, stage unchanged. Test in Task 2.

---

### Task 1: Therese's Twenty on Railway

No code; a set-up with a written check. Done by James with Claude, because it needs his Railway login.

**Files:**
- Modify: `DEPLOY.md` (new section "Back office: Twenty CRM")
- Modify: `STATUS.md`, `src/content/todos.ts`

**Interfaces:**
- Produces: Twenty base URL (Railway default domain, e.g. `https://server-production-xxxx.up.railway.app`, recorded as `TWENTY_URL`), an API key (stored only in Cloudflare in Task 5), three user logins, the custom fields and two views from the spec.

- [ ] **Step 1:** In Railway, create project `theresewhite` and deploy `nomideusz/twenty-railway` (server, worker, redis, postgres), matching the Pasadena Works services and variables, including `TRUST_PROXY=1` (Pasadena needed it for its address to be reported correctly).
- [ ] **Step 2:** Open Twenty, create the workspace "Therese White", invite Therese and Bill (emails per spec open question 3), James is the owner.
- [ ] **Step 3:** In Settings → Data model → People, add fields `stage`, `leadSource`, `nextStep`, `fieldNotes`, `organization` with the exact values in Global Constraints and labels from the spec.
- [ ] **Step 4:** Create view "Pipeline" (board grouped by `stage`) and view "People" (table columns: name, organization, leadSource, stage, updated, nextStep).
- [ ] **Step 5:** Create an API key named `theresewhite-leads`. Paste it straight into a password manager; it goes into Cloudflare in Task 5.
- [ ] **Step 6: Verify.** Create a test person by hand, move them across the board, confirm they appear in both views, then delete them. Check Railway usage after 24 hours: expect about $0.60 a day (Pasadena's measured $18.48 a month).
- [ ] **Step 7:** Write the DEPLOY.md section (where it runs, how to update Twenty, where the key lives, monthly cost), add a STATUS.md line, close or add the to-do. Commit: `docs: Therese's own Twenty CRM runs on Railway`.

### Task 2: The lead shape and the merge rules

**Files:**
- Create: `workers/leads/package.json` (copy the shape of `workers/review/package.json`), `workers/leads/src/lead.js`
- Test: `workers/leads/test/lead.test.js`

**Interfaces:**
- Produces:
  - `normalizeEmail(raw: string) → string | null` (null when not a plausible address)
  - `leadFromForm(fields: Record<string,string>) → Lead | {error}` using the contact form's field names `name`, `email`, `organization`, `role`, `phone`, `urgency`, `situation`
  - `leadFromCal(payload) → Lead | {error, ignore?: true}` for Cal.com events `BOOKING_CREATED`, `BOOKING_RESCHEDULED`, `BOOKING_CANCELLED`
  - `leadFromKit(payload) → Lead | {error}` for Kit's subscriber activate event
  - `Lead = { email, firstName, lastName, phone?, organization?, role?, source, stage?, fieldNotes?, note }`
  - `mergeStage(current: Stage|null, incoming: Stage|undefined) → Stage` and `STAGES` in order

- [ ] **Step 1: Write the failing tests**

```js
test("email is trimmed and lowercased; junk is rejected", () => {
  assert.equal(normalizeEmail("  Dana@Example.COM "), "dana@example.com");
  for (const bad of ["", "dana", "a@b", null, 42]) assert.equal(normalizeEmail(bad), null);
});
test("form becomes a NEW contact-form lead with the message as the note", () => {
  const l = leadFromForm({ name: "Dana Ortiz", email: "Dana@Example.com", organization: "Ridgeline", role: "HR Director", situation: "Two managers stopped speaking.", urgency: "This month" });
  assert.deepEqual([l.email, l.firstName, l.lastName, l.source, l.stage], ["dana@example.com", "Dana", "Ortiz", "CONTACT_FORM", "NEW"]);
  assert.match(l.note, /Two managers stopped speaking/); assert.match(l.note, /This month/);
});
test("a one-word name keeps it as the first name", () => {
  assert.deepEqual([leadFromForm({ name: "Cher", email: "c@x.com" }).firstName, leadFromForm({ name: "Cher", email: "c@x.com" }).lastName], ["Cher", ""]);
});
test("booking created moves to ASSESSMENT_BOOKED; cancelled and rescheduled only add a note", () => {
  assert.equal(leadFromCal(calFixture("BOOKING_CREATED")).stage, "ASSESSMENT_BOOKED");
  assert.equal(leadFromCal(calFixture("BOOKING_CANCELLED")).stage, undefined);
  assert.match(leadFromCal(calFixture("BOOKING_RESCHEDULED")).note, /Rescheduled/);
});
test("kit signup is a GUIDE lead subscribed to Field Notes", () => {
  const l = leadFromKit(kitFixture());
  assert.deepEqual([l.source, l.stage, l.fieldNotes], ["GUIDE", "NEW", true]);
});
test("stage never moves backward and never touches CLOSED automatically", () => {
  assert.equal(mergeStage(null, "NEW"), "NEW");
  assert.equal(mergeStage("NEW", "ASSESSMENT_BOOKED"), "ASSESSMENT_BOOKED");
  assert.equal(mergeStage("WORKING_TOGETHER", "NEW"), "WORKING_TOGETHER");
  assert.equal(mergeStage("WORKING_TOGETHER", "ASSESSMENT_BOOKED"), "WORKING_TOGETHER");
  assert.equal(mergeStage("CLOSED", "ASSESSMENT_BOOKED"), "CLOSED");
  assert.equal(mergeStage("ASSESSMENT_BOOKED", undefined), "ASSESSMENT_BOOKED");
});
```

`calFixture` and `kitFixture` live in `workers/leads/test/fixtures.js`, copied from a real Cal.com webhook test delivery and a real Kit webhook delivery (Cal.com and Kit both offer a "send test" button). Strip real personal data.

- [ ] **Step 2:** Run `npx vitest run workers/leads` → FAIL (module not found).
- [ ] **Step 3:** Implement `workers/leads/src/lead.js`. A rescheduled booking whose person is already past `ASSESSMENT_BOOKED` stays put through `mergeStage`; no special case.
- [ ] **Step 4:** Run `npx vitest run workers/leads` → PASS. Run `npm test` → all pass.
- [ ] **Step 5:** Commit: `feat: one lead shape for the form, Cal.com and Kit, with forward-only stages`.

### Task 3: Twenty client and the upsert

**Files:**
- Create: `workers/leads/src/twenty.js`, `workers/leads/src/upsert.js`
- Test: `workers/leads/test/upsert.test.js`

**Interfaces:**
- Consumes: `Lead`, `mergeStage` (Task 2).
- Produces:
  - `twentyClient({ baseUrl, apiKey, fetch, timeoutMs = 10000 })` returning `{ findPersonByEmail(email) → Person|null, createPerson(fields) → Person, updatePerson(id, fields) → Person, addNote(personId, markdown) → void }`. `Person = { id, email, stage, fieldNotes }`. Every call aborts after `timeoutMs` and throws `TwentyError`.
  - `upsertLead(lead, client) → { personId, created: boolean }`

- [ ] **Step 1: Write the failing tests** against an in-memory fake client (a `Map` keyed by email that records calls):

```js
test("new email creates one person with source, stage and a note", async () => { /* created === true; fake has 1 person; 1 note */ });
test("known email updates, never duplicates, and keeps a later stage", async () => {
  // seed dana@example.com at WORKING_TOGETHER; upsert a GUIDE lead → created false, stage still WORKING_TOGETHER, fieldNotes true, 1 note added
});
test("blank fields in the new lead never erase saved ones", async () => { /* seed phone; lead without phone → phone unchanged */ });
test("two leads for one email at the same moment end as one person", async () => {
  // Promise.all([upsertLead(kitLead, c), upsertLead(calLead, c)]) → 1 person, 2 notes, stage ASSESSMENT_BOOKED
});
```

For the race test: `upsertLead` creates, and on a duplicate-email error from Twenty re-reads and updates. The fake client throws that error on a second create for the same email, as Twenty does when the email field is unique. In Task 1, confirm Twenty's primary email is unique (Settings → Data model → People → Emails); if it isn't, make it unique.

- [ ] **Step 2:** `npx vitest run workers/leads` → FAIL.
- [ ] **Step 3:** Implement `upsert.js` (pure logic over the client) and `twenty.js` (HTTP calls to the installed Twenty's REST API for `people` and `notes` + `noteTargets`; read the API docs page of the installed version under Settings → APIs, since field shapes like `emails.primaryEmail` and `name.firstName` change between versions).
- [ ] **Step 4:** Add one `twenty.js` test with a fake `fetch` that never answers: expect `TwentyError` within `timeoutMs` (use `timeoutMs: 50`). Run → PASS.
- [ ] **Step 5:** Commit: `feat: create or update the person in Twenty by email, safely under races`.

### Task 4: The Worker's three doors

**Files:**
- Create: `workers/leads/src/index.js`, `workers/leads/src/verify.js`, `workers/leads/wrangler.toml`
- Test: `workers/leads/test/worker.test.js` (same style as `workers/review/test/worker.test.js`)

**Interfaces:**
- Consumes: Tasks 2–3.
- Produces: routes `POST /form` (JSON body = form fields + `turnstileToken`), `POST /cal/:secret`, `POST /kit/:secret`, `OPTIONS /form`. Env: `TWENTY_URL`, `TWENTY_API_KEY`, `TURNSTILE_SECRET`, `CAL_WEBHOOK_SECRET`, `CAL_PATH_SECRET`, `KIT_PATH_SECRET`, `ALLOWED_ORIGINS`.
- `verifyTurnstile(token, secret, ip, fetch) → boolean` (POST to `https://challenges.cloudflare.com/turnstile/v0/siteverify`), `verifyCalSignature(rawBody, header, secret) → Promise<boolean>` (HMAC SHA-256 hex of the raw body, compared in constant time, header `X-Cal-Signature-256`).

- [ ] **Step 1: Write the failing tests:**
  - `/form` from an origin not on the list → 403; with a failing Turnstile → 403; valid → 200 and one upsert.
  - `/form` with the `botcheck` honeypot filled → 200 and no upsert (bots see success).
  - `/cal/<wrong secret>` → 404; right path, bad signature → 401; good signature, `BOOKING_CREATED` → 200 and stage `ASSESSMENT_BOOKED`; `BOOKING_CANCELLED` → 200, note only.
  - `/kit/<wrong secret>` → 404; right → 200 and a GUIDE lead.
  - Twenty fake that throws `TwentyError` → 502 with a JSON error and a `console.error` line naming the door, never the person's data.
  - Body over 20 KB → 413. Unknown path → 404.
- [ ] **Step 2:** `npx vitest run workers/leads` → FAIL.
- [ ] **Step 3:** Implement. `wrangler.toml`: `name = "theresewhite-leads"`, `main = "src/index.js"`, `compatibility_date = "2026-09-01"`, `[vars] ALLOWED_ORIGINS` and `TWENTY_URL`; secrets set with `wrangler secret put`, listed in a comment by name only.
- [ ] **Step 4:** Run `npx vitest run workers/leads` and `npm test` → PASS.
- [ ] **Step 5:** Commit: `feat: theresewhite-leads Worker accepts leads only from the form, Cal.com and Kit`.

### Task 5: Deploy the Worker and connect Cal.com and Kit

Production set-up; James approves each step that changes a live account.

**Files:**
- Modify: `DEPLOY.md` (section "Back office: lead connector"), `STATUS.md`, `src/content/todos.ts`

- [ ] **Step 1:** In Cloudflare, create a Turnstile widget for the hostnames in `ALLOWED_ORIGINS`; keep the site key (public) and secret.
- [ ] **Step 2:** Generate `CAL_PATH_SECRET` and `KIT_PATH_SECRET` (`openssl rand -hex 24`) and `CAL_WEBHOOK_SECRET`; `wrangler secret put` each, plus `TWENTY_API_KEY` and `TURNSTILE_SECRET`. Deploy with `npx wrangler deploy` from `workers/leads`.
- [ ] **Step 3:** Cal.com (Therese's account, after Task 6 step 1): Settings → Developer → Webhooks → add `https://theresewhite-leads.<account>.workers.dev/cal/<CAL_PATH_SECRET>`, events created / rescheduled / cancelled, secret `CAL_WEBHOOK_SECRET`. Press "send test" → expect 200 in the Worker log.
- [ ] **Step 4:** Kit: create the subscriber-activated webhook pointing at `/kit/<KIT_PATH_SECRET>` (the Kit connector's `kit_create_webhook` can do it). Subscribe a test address through book.theresewhite.com → expect a GUIDE person in Twenty within a minute. Delete the test person and unsubscribe the address.
- [ ] **Step 5:** Write the DEPLOY.md section: what each secret is for (names only), how to rotate one, how to read the Worker log, and that it costs $0 on Workers Free. Commit: `docs: lead connector live; Cal.com and Kit send new people to Twenty`.

### Task 6: Calendly → Cal.com everywhere

**Files:**
- Modify: `src/content/site.ts` (one `BOOKING_URL` constant), `src/content/wix-home.ts`, `src/content/wix-home-current.ts`, and every other file the Step 1 grep finds
- Test: `src/content/booking-url.test.ts`

**Interfaces:**
- Produces: `export const BOOKING_URL: string` in `src/content/site.ts`, the only place the booking address is written.

- [ ] **Step 1:** Therese (with James) creates the Cal.com account on the free plan, connects her Google Calendar, and creates event "Confidential Conflict Assessment" with her availability. Record the public link.
- [ ] **Step 2: Write the failing test:**

```ts
test("no booking link outside site.ts points at Calendly", () => {
  // read every .ts/.tsx under src/ except src/content/todos.ts (history) and this test;
  // expect none to contain "calendly.com"
});
test("BOOKING_URL is the Cal.com event", () => {
  expect(BOOKING_URL).toMatch(/^https:\/\/cal\.com\/.+/);
});
```

- [ ] **Step 3:** `npm test` → FAIL (several files still say calendly.com).
- [ ] **Step 4:** Point every booking link at `BOOKING_URL`. The frozen Wix word files keep their words; only the `href` values change, because a link is not copy. The guide's PDF cheat sheet keeps its Calendly link until its design file is found (to-do `book-pdf-calendly`); leave Calendly running until then.
- [ ] **Step 5:** `npm test`, `npm run typecheck`, `npm run build`, `npm run verify:build` → all pass. Click one booking button on the staging site after deploy → lands on Cal.com.
- [ ] **Step 6:** Commit with STATUS.md updated: `feat: booking buttons go to Cal.com`.

### Task 7: The contact form also sends a copy to the connector

**Files:**
- Create: `src/lib/send-lead-copy.ts`
- Modify: `src/components/contact-form.tsx`, `.github/workflows/deploy.yml` (two new repo variables passed to the build)
- Test: `src/lib/send-lead-copy.test.ts`

**Interfaces:**
- Consumes: `/form` from Task 4.
- Produces: `sendLeadCopy(form: HTMLFormElement, opts: { url?: string, turnstileToken?: string, fetch?: typeof fetch }) → Promise<void>`. Never throws; resolves within 4 seconds whatever happens. Build variables `NEXT_PUBLIC_LEADS_URL`, `NEXT_PUBLIC_TURNSTILE_SITEKEY`; when either is missing the form behaves exactly as today.

- [ ] **Step 1: Write the failing tests:** posts the form's fields plus `turnstileToken` as JSON to `url`; leaves out `access_key`, `redirect`, `subject`, `from_name`; resolves (not rejects) when fetch rejects or never answers (fake timers); does nothing when `url` is undefined.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement. In `contact-form.tsx`, render the Turnstile widget only when both variables are set, and on submit `await sendLeadCopy(...)` before letting the normal Web3Forms submission continue, so the copy goes out before the page navigates away. The form's `action` and fields stay as they are.
- [ ] **Step 4:** `npm test`, `npm run typecheck`, `npm run build`, `npm run verify:build` → pass. On staging: submit once with JavaScript on → Therese's email arrives and a NEW person appears in Twenty; once with JavaScript off → email arrives, no Twenty record, no error.
- [ ] **Step 5:** Commit with STATUS.md: `feat: contact-form leads also land in Twenty`.

---

## Later plans (not in this one)

- **Today page and logins (`ops/`, Railway):** waits on Bill and Therese's review of the mockups and the "who gets a lead first" answer. Interfaces it will use: Twenty's API key (a second key, read-only use), Cal.com's API for upcoming bookings, Kit's API for subscriber counts.
- **Blog editor:** one real post edited in Pages CMS and in Tina; Therese picks; then a plan to wire the winner to `content/posts/`.
- **Our own People/Pipeline screens:** only if Bill finds Twenty too busy after two weeks of use.
- **Update Pasadena Works' Twenty** (last updated 2026-08-31) using Task 1's update steps.
