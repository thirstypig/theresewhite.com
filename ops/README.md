# Ops panel for Therese White's business

A private, password-protected page with one link card for every service the
business runs on, the logins for the services we host ourselves, and
read-only copies of this repo's docs. It runs on Railway at
https://ops.theresewhite.com (live since 2026-12-20).

**This repo is public.** Nothing private is ever written here: no passwords,
no login emails, and no internal addresses. Those live only as Railway
variables on the ops service. The panel shows them after you sign in.

## What runs where

| Piece | What it does | Where it runs | Status |
|---|---|---|---|
| Ops panel (this folder) | Links, logins, docs | Railway project `theresewhite`, service `ops`, built from `ops/` on `main` | Live at ops.theresewhite.com since 2026-12-20 |
| Twenty CRM | One list of every lead and client | Railway, services `server`, `worker`, `postgres`, `redis` and a bucket, from the `twenty-crm-production` template pinned to commit `190a466` (v2.74.0) | Live at crm.theresewhite.com since 2026-12-20, with its API key and lead fields. Email still to do |
| n8n | Automations between the website, Calendly, Apollo, the CRM and Loops | Railway, service `n8n`, official image `n8nio/n8n:3.6.8`, data on disk `n8n-data` | Live at n8n.theresewhite.com since 2026-12-20; no automations yet |
| Calendly (free plan) | Bookings | Calendly | Live. n8n will check it every 15 minutes, because the free plan has no instant booking alerts (to be confirmed against Calendly's docs before building) |
| Web3Forms | Emails Therese each website message | Web3Forms | Live |
| Loops | Welcome series and Field Notes | Loops | Live |
| Apollo | Prospects. They never go on a Loops list | Apollo | Not started |
| Google Analytics | Visits | Google | Live |

Decisions behind this list (James, 2026-12-20): no Cal.com (Calendly stays),
no Formspree (Web3Forms stays), all code in this repo, and the addresses are
subdomains of theresewhite.com, added in Wix only with James's OK each time.

## Who owns each account

Recorded in Railway variables, not here, because this repo is public. Each
one shows on its card in the panel:
`CRM_LOGIN_EMAIL`, `N8N_LOGIN_EMAIL`, `CALENDLY_LOGIN_EMAIL`,
`APOLLO_LOGIN_EMAIL`, `LOOPS_LOGIN_EMAIL`, `WEB3FORMS_LOGIN_EMAIL`,
`WIX_LOGIN_EMAIL`.

## Railway variables on the ops service

| Variable | What it is | Required |
|---|---|---|
| `OPS_USERNAME`, `OPS_PASSWORD` (both generated at random and never shown outside Railway) | The panel's own sign-in. If either is missing, the panel refuses everyone (error 503) | Yes |
| `CRM_URL`, `CRM_LOGIN_EMAIL`, `CRM_PASSWORD` | Twenty CRM card | After Phase 3 |
| `N8N_URL`, `N8N_LOGIN_EMAIL`, `N8N_PASSWORD` | n8n card | Set 2026-12-20 |
| `*_LOGIN_EMAIL` above | Which email owns each outside account | As each is decided |
| `RAILWAY_PROJECT_URL`, `GA4_URL`, `WIX_DASHBOARD_URL`, `CLOUDFLARE_WORKER_URL` | Dashboard links that contain account numbers | Optional |

A card whose variable isn't set shows "not set". To show a new value, add a
`{{NAME}}` placeholder to `index.html`, add `NAME` to `PANEL_VARIABLES` in
`lib.mjs`, and set it on Railway. The panel only fills names on that list, so
typing `{{OPS_PASSWORD}}` into the page shows that text as is, never the
password.

## Security rules, and why each one exists

- **The password check happens on the server** (HTTP Basic Auth, compared in
  constant time). A password check written in page JavaScript keeps no one
  out.
- **The panel shuts when its password isn't set.** An unset password would
  otherwise compare empty with empty, which counts as a match, and let
  everyone in. A test pins this (`lib.test.mjs`).
- **Nothing is saved by the browser.** Every response, including the "wrong
  password" and "not found" pages, says `Cache-Control: no-store`.
- **No outside fonts or scripts**, so no third party learns when the panel is
  opened.
- **Docs are served only from a list built at startup**, so a web address can
  never reach the server's disk.

## Twenty CRM settings worth knowing

- **Template:** `twenty-crm-production`, not the official "Twenty - the #1
  Open-Source CRM" template, whose image leaves the database half-built (see
  Pasadena Works' `docs/solutions/database-issues/twenty-crm-railway-migration-never-completes.md`).
- **Pinned:** all four services build from commit `190a466` of the template's
  repo (`two-workspaces/twenty`). To upgrade, read the template's notes, back
  up the `postgres` volume (upgrades rewrite the database and can't be undone),
  then repin to the new commit, database and queue first.
- **`SERVER_URL=https://crm.theresewhite.com`** on `server` and `worker`, and
  **`TRUST_PROXY=1`** on `server`. Without the second, Twenty gives out
  `http://` links behind Railway's proxy, which breaks its sign-in links for
  tools such as Claude.
- **Single workspace:** after the first workspace exists, nobody can sign up;
  people join only by invitation.
- **API key:** made in the CRM under **Settings → Developer** (older Twenty
  docs say "APIs & Webhooks"; that menu no longer exists in v2.74). Stored only
  in Railway, as `TWENTY_API_KEY` on the `server` service; n8n will refer to it
  from there. Requests send it as `Authorization: Bearer <key>`.
- **Lead fields on People:** `leadSource` (a choice of `WEBSITE_FORM`,
  `CALENDLY_BOOKING`, `APOLLO_PROSPECT`, `MANUAL_ENTRY`), `marketingConsent`
  (yes or no, defaults to no) and `consentDate`. Twenty requires choice values
  in capitals with one underscore. Anyone with `APOLLO_PROSPECT` never goes to
  Loops, and `marketingConsent` is set to yes only when the separate, unticked
  signup box was ticked.
- **Finding a person by email:** `GET /rest/people?filter=emails.primaryEmail[eq]:"name@example.com"`.
  Tested 2026-12-20: it returns the one match or none, and a misspelled field
  name is refused with an error instead of matching everyone.
- **Email:** entered in the CRM itself (Settings → Admin Panel → Configuration
  Variables → Email), so the app password never touches Railway or this repo.
  Gmail settings: host `smtp.gmail.com`, port `465`, driver `smtp`, and a
  Google app password created while signed in as the sending account.

## n8n settings worth knowing

- **Locked version:** `n8nio/n8n:3.6.8`, not `latest`. To upgrade, back up
  the `n8n-data` disk (or export the workflows), then change the image tag.
- **Where its data lives:** the disk is attached at `/home/node/.n8n`. The
  service runs as the server's administrator (`RAILWAY_RUN_UID=0`) so it can
  write to the disk, and that alone would make n8n save to `/root/.n8n`
  instead, off the disk, losing everything on each restart.
  `N8N_USER_FOLDER=/home/node` keeps it on the disk. Don't remove either one.
- **Address settings:** `N8N_HOST`, `N8N_EDITOR_BASE_URL` and
  `N8N_WEBHOOK_URL` all point at n8n.theresewhite.com (n8n 3 uses
  `N8N_WEBHOOK_URL`; the older `WEBHOOK_URL` is deprecated), plus
  `N8N_PROXY_HOPS=1` because Railway sits in front of it.
- **Encryption key:** `N8N_ENCRYPTION_KEY` scrambles the logins n8n stores for
  other services. If it's lost, every stored login has to be entered again.
  It's only in Railway.
- **Owner:** made right after the first start, so nobody else could claim the
  setup screen. n8n can't send password-reset email (no email set up), so the
  password in Railway is the way back in.
- **Run history:** kept for 14 days (`EXECUTIONS_DATA_MAX_AGE=336` hours).

## Run it on your own computer

```
cd ops
npm install        # only needed for docs:sync
npm run dev        # http://localhost:3161, sign in with ops / ops
```

Port 3161 is from this project's block (3160–3169) in
`~/Projects/MASTER-PORTS.md`.

Tests run with the rest of the site's tests (`npm test` at the repo root),
so every deploy runs them too.

## Refresh the docs section

```
cd ops
npm run docs:sync
```

This renders `README.md`, `STATUS.md`, `DEPLOY.md`, `CLAUDE.md`, this file
the guides in `ops/guides/` that the script lists, and every note under
`docs/solutions/` into `ops/docs/`. It refuses to run
while any of those files has edits that aren't committed, and it stamps each
page with the commit and date it came from. Commit the result: Railway
deploys only what is in git.

PDFs in `ops/files/` are served at `/files/<name>.pdf`, behind the same
password. `apollo-guide.pdf` is a printed copy of `ops/guides/apollo.md`: when
that guide changes, print it to PDF again.

## Deploying

The Railway service builds from this repo's `main` branch, with its root
directory set to `/ops` and its watch pattern set to `/ops/**`, so changes
elsewhere in the repo don't redeploy it. (Railway reads watch patterns from
the top of the repo even when a root directory is set.) Start command:
`node server.mjs`.

The address `ops.theresewhite.com` comes from two records in Wix DNS: a
CNAME `ops` pointing at the Railway address Railway gave, and a TXT
`_railway-verify.ops` that proves ownership. A Mac that looked the address
up before the records existed can keep answering "not found" for a while;
`curl --resolve` with Railway's IP address gets around that when checking.
Work goes branch → pull request → merge; the merge deploys.

To check that a deploy is live, sign in and look for the new content.
Reading the login values from Railway into the shell keeps them off the
screen:

```
OPS_USERNAME=$(railway variables --service ops --kv | sed -n 's/^OPS_USERNAME=//p')
OPS_PASSWORD=$(railway variables --service ops --kv | sed -n 's/^OPS_PASSWORD=//p')
curl -s -u "$OPS_USERNAME:$OPS_PASSWORD" https://ops.theresewhite.com/ | grep -c 'Therese White'
```

A "401" from a check without signing in proves nothing about which version
is live.
