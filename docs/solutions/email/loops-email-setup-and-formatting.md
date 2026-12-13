---
title: 'Loops email for theresewhite.com: what broke on the way in, and the settings that work'
date: 2026-12-02
category: email
problem_type: integration_setup / rendering
component: loops / lmx / dns / book-signup-form / field-notes-job
severity: medium
symptoms:
  - 'a test email renders as an unspaced, right-shifted column with links that look like plain text'
  - 'DNS lookups for freshly added records come back empty even though Loops says Verified'
  - 'a scheduled job fails with "401 OAuth access token is invalid"'
  - 'security add-generic-password keeps answering "The specified item already exists in the keychain"'
stack:
  - Loops (campaigns, workflows, form endpoint, REST API)
  - Wix DNS
  - Claude Code headless (`claude -p`) with CLAUDE_CODE_OAUTH_TOKEN
  - macOS Keychain, launchd
recurrence_risk: 'medium: each trap looks like a broken service when the cause is a setting or a command'
tags: [loops, lmx, email, dns, keychain, setup-token]
---

# Loops email for theresewhite.com

Therese's email moved from Kit to Loops on 2026-12-02. The live pieces are
described in DEPLOY.md ("Loops, step by step"); this note records what went
wrong on the way, so the next change doesn't repeat it.

## 1. An email looked broken because its style settings were blank

**Symptom.** Field Notes #1's first test arrived as a narrow column pushed to
the right, with no space between paragraphs and links that looked like text.

**Cause.** The `<Style />` tag at the top of the email's LMX (Loops' email
markup) had empty colors and zero padding, copied from an older draft. Loops
renders exactly that.

**What works** (render with `POST /v1/email-messages/{id}/render` and look at
the HTML before sending a test):
- `<Style backgroundColor="#f3f4f6" bodyColor="#ffffff" bodyXPadding="32"
  bodyYPadding="32" backgroundXPadding="16" backgroundYPadding="24"
  textBaseFontSize="16" textBaseLineHeight="160" textLinkColor="#0d63d1"
  buttonBodyColor="#0d63d1" buttonTextColor="#ffffff" ... />`
- `paddingBottom="14"` on each `<Paragraph>`: Loops adds no gap between
  paragraphs by itself.
- Headings are `<H1>`/`<H2>`/`<H3>` (not `<Heading level>`); Loops renders them
  medium weight, so wrap the text in `<Strong>` for bold.
- `<UnorderedList>` takes no padding attribute (Loops drops it with a warning).
- `languageCode` is rejected unless the team has translations turned on.
- Every email starts with a text header: name, title, a blue `<Divider>`, and
  a label such as `UNDERNEATH EVERY COMPLAINT · 2 OF 7`. Readers couldn't tell
  who the email was from without it.

## 2. "The records are missing" was a broken lookup command

**Symptom.** After Loops showed the sending domain as Verified, a loop of
`dig` lookups returned nothing for all seven records.

**Cause.** The loop used `set -- $r` to split "TYPE NAME" pairs. This Mac's
shell is zsh, which does not split words that way, so every `dig` got a
malformed query. Asked one at a time, Wix's servers and Google's both
returned every record.

**Lesson.** When a check contradicts a service's own green status, test the
check first: one plain `dig +short TXT name @8.8.8.8` before concluding
anything.

## 3. The job's Claude token: wrong text saved, then "already exists"

**Symptom.** The Field Notes job's dry run failed with "401 OAuth access token
is invalid". Re-saving the token then failed four times with "already exists".

**Causes.**
- The token copied from `claude setup-token` carried a leading space, which
  was saved as part of it.
- `security add-generic-password` cannot replace an existing item without
  `-U`, and pressing the up arrow in Terminal kept bringing back the old
  command without it.

**Fix.** `scripts/field-notes/save-token.sh` reads the token from the
clipboard, strips spaces and line breaks, refuses anything that isn't a whole
token, deletes any old item, saves the new one, clears the clipboard, and
never prints it. Claude can run it after the token is copied. Checking that a
Keychain item exists (without `-w`) is allowed; reading its value is not.

**Also.** Tokens from `claude setup-token` last a year and have no documented
way to be listed or revoked (GitHub issues #48373 and #57400). Don't put them
in screenshots.

## 4. Things that are not obvious about Loops

- The connector and API cannot start a workflow, send a campaign, create a
  mailing list, or delete a campaign. Those are clicks in Loops.
- The form endpoint only adds people to **public** lists, and a repeat signup
  returns `200 {"success": true}`.
- "Contact added" workflows start only for contacts created after the
  workflow starts, so importing existing contacts doesn't send them the
  welcome series.
- **Changing an email in a running workflow.** Loops refuses the edit (409,
  "Workflow must not be sending") until James pauses the workflow in Loops;
  the API cannot pause it. Check that `GET /v1/workflows/{id}` says
  `PausedAndQueueing` before editing, because a click on Pause may not save.
  New signups wait in line during the pause and are not lost. After the edit,
  send a test (`POST /v1/email-messages/{id}/preview`, body field `emails`),
  then James resumes and the status goes back to `Sending`.
- A campaign's delivery stats answer "Campaign has not been sent yet" until it
  really is; a click on Send that wasn't confirmed leaves it a draft.
- Purchased or non-consented lists break Loops' terms. Past contacts are
  invited personally (a note from Therese's Gmail linking to the book page),
  not imported.
