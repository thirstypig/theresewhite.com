# Deploying to theresewhite.bahtzang.com

Static site on GitHub Pages. The live Wix site at `theresewhite.com` is
untouched by everything below — no DNS record for `theresewhite.com` changes at
any point.

---

## Before you start

### DNS is managed in Squarespace — same as your other subdomains

`bahtzang.com`'s nameservers are `ns-cloud-b1..b4.googledomains.com` and its
SOA hostmaster is `cloud-dns-hostmaster.google.com`. That looks like Google
Cloud DNS, but it isn't a separate console you need to find: Squarespace
acquired Google Domains, and migrated domains kept those nameservers.
Squarespace operates the zone behind them. **Add the record in Squarespace,
exactly as you did for the others.**

The proof is already live — this is the identical setup we're about to repeat:

```
$ dig +short CNAME shengchangmd.bahtzang.com
thirstypig.github.io.

$ dig +short CNAME tip.bahtzang.com
fr52vqis.up.railway.app.
```

Do not change nameservers. `bahtzang.com` has live MX records on
`privateemail.com`; switching nameservers without recreating them stops your
email.

### The repo has to be public (or you need GitHub Pro)

GitHub Pages only serves from **private** repositories on paid plans (Pro,
Team, Enterprise). On the free plan the repo must be public.

This repo contains her business copy, draft About text, and legal pages — no
credentials, since everything sensitive is an environment variable. A public
repo is defensible, but it is a real decision. GitHub Pro is $4/month if you'd
rather keep it private.

---

## Step 1 — Push to GitHub

```bash
git add -A
git commit -m "Rebuild theresewhite.com as a static Next.js site"
```

Public repo (free Pages):

```bash
gh repo create theresewhite.com --public --source=. --remote=origin --push
```

Private repo (needs GitHub Pro):

```bash
gh repo create theresewhite.com --private --source=. --remote=origin --push
```

Check nothing sensitive shipped: `git ls-files | grep env` should return only
`.env.example`.

---

## Step 2 — Turn on Pages

1. Repo → **Settings** → **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.

That's all. `.github/workflows/deploy.yml` is already in the repo and runs on
every push to `main`. It builds the static export and publishes `out/`.

Watch the first run under the **Actions** tab. It takes about two minutes.

### What the build checks before it publishes

Six gates. The first five run before anything is uploaded and any of them
failing stops the deploy, which is the point — each exists because the
corresponding failure is otherwise silent. The sixth runs after publish and can
only raise the alarm.

1. **Pages source is `workflow`.** Queries the Pages API and fails if the
   source has been switched to "Deploy from a branch". Without this, that
   change breaks nothing until the *next* push, which then republishes the
   repo source as a Jekyll site while still returning 200.
2. **`npm run typecheck`.** Runs `tsc --noEmit` over the whole project. The
   tests and the build both pass straight through type errors — on 2026-08-12
   a manual run caught one that all 66 tests had missed — so this is the only
   automatic check on types. It takes about three seconds.
3. **`npm test`.** The unit suite. The calculator figures are pinned to a
   golden vector, the staging `noindex` switch is covered in both directions,
   every route is asserted to build its metadata through `pageMetadata()`, and
   the built-output auditor is itself tested against the broken shapes it has
   to catch.
4. **Asset paths.** Confirms `out/index.html` still addresses `/_next/*` from
   the site root. A stray `basePath` would 404 every stylesheet and script
   while the HTML kept returning 200.
5. **Link-preview cards, and locked pages.** `npm run verify:build` walks the
   built HTML and checks that every page names `/og.png`, advertises its own
   `og:url`, and carries its own `og:title` rather than the homepage's. A page
   that sets only a title and description inherits the whole homepage card,
   and nothing else in the toolchain notices. Since 2026-11-21 the same step
   checks that every page under `/admin` and `/stylebible` ships only its
   password screen, so a page that lost its lock stops the deploy instead of
   being published open (see "The password on /admin and the style bible").
6. **The served image header** *(post-deploy)*. Fetches `og.png` from the live
   URL and fails unless it comes back as `image/png`. Next emits the generated
   image with no file extension and GitHub Pages types files by extension, so
   it was served as `application/octet-stream` — a valid PNG that every
   scraper drops. This one runs after the artifact is live, so it reports
   rather than prevents.

Gate 5 is runnable locally: `npm run build && npm run verify:build`.

Background: `docs/solutions/deployment-issues/nextjs-static-export-github-pages-source-and-subpath.md`
and `docs/solutions/deployment-issues/link-previews-open-graph-inheritance-and-image-content-type.md`

---

## Step 3 — Point the subdomain at it

**In Squarespace** → Domains → `bahtzang.com` → DNS Settings → Add record.
Your `gh` CLI is authenticated as **thirstypig**, so this is byte-for-byte the
same record shape as `shengchangmd`:

```
Type:   CNAME
Host:   theresewhite
Data:   thirstypig.github.io.
TTL:    300 (or leave default)
```

The value is your GitHub **username**, not the repo name — always
`<owner>.github.io.` regardless of what the repo is called.

**In GitHub:** Settings → Pages → Custom domain → `theresewhite.bahtzang.com`.

This has to be set in Settings (or via the API). A `CNAME` file in the built
artifact does **not** set it — GitHub's docs are explicit that with a custom
Actions workflow, "no `CNAME` file is created, and any existing `CNAME` file is
ignored and is not required." The widespread `touch out/CNAME` advice applies to
branch-based deploys only.

`public/CNAME` is committed anyway, alongside `public/.nojekyll`: both are
harmless, and both are the safety net if the Pages source is ever flipped to
"Deploy from a branch", where the legacy pipeline *does* read them.

Wait for the DNS check to go green, then tick **Enforce HTTPS**. The
certificate is issued automatically and can take up to an hour.

```bash
dig +short theresewhite.bahtzang.com
```

---

## Step 4 — Verify

```bash
curl -sI https://theresewhite.bahtzang.com/ | head -3
curl -s  https://theresewhite.bahtzang.com/robots.txt
```

`robots.txt` **must** read `User-Agent: *` / `Disallow: /`. If it doesn't,
`NEXT_PUBLIC_SITE_URL` in the workflow is wrong and the staging site is
indexable — fix that before sharing the link anywhere.

Then click through by hand: all five nav links, the FAQ accordion, the video,
the cookie banner (accept, then reload, then reset it from the footer link),
and the legal pages.

---

## Step 5 — How the forms are wired

Already done — this section is reference, not a task.

A static site has no server to receive a POST, so its one remaining form submits
directly to **Web3Forms** (<https://web3forms.com>). The calculator used to
have a fourth, an email gate in front of its projections; the version that
replaced it on 2026-10-16 collects nothing.

| Form | Submits as | Subject line it sends |
|---|---|---|
| `/collaborate` | plain HTML POST | Partner inquiry from theresewhite.com |

It needs no JavaScript at all: it works before hydration and with JS disabled,
then redirects to a thank-you page. The contact form came off `/contact` on
2026-10-17 (Contact now leads with Calendly; `src/components/contact-form.tsx`
is kept, unused), and the `/lp/a` and `/lp/b` landing pages and their form
were deleted on 2026-10-28, because calculator.theresewhite.com is the landing
page in use.

The `fetch` form confirms in place instead. It sits on pages with no
navigation, where leaving ends the visit.

The subjects differ on purpose: all three land in the same inbox, and a peer
making an introduction should be distinguishable from an organization in
crisis without opening the mail. The landing form also stamps which variant
produced the lead, which is the only reason to run two.

### The access key

One repository variable, `NEXT_PUBLIC_WEB3FORMS_KEY`, read by all three forms.

Repo → Settings → Secrets and variables → **Actions** → **Variables** tab.
Changing it needs a re-run (Actions → Deploy → Run workflow) because it is
baked in at build time.

**The key is public by design.** It ships in the page HTML and only identifies
which verified inbox to deliver to — it is not a secret. It lives in a repo
variable so it can be rotated without a code change. Rotate it if it ever
starts attracting spam.

With the variable unset, the forms render contact details instead of a form
that silently goes nowhere. That fallback is deliberate; if you ever see phone
and email where a form should be, the key is missing.

### Things worth knowing

- The `redirect` field must be an **absolute** `https` URL ending in a slash —
  a relative path is ignored and the visitor lands on Web3Forms' own success
  page. It is built from `SITE_URL`, so it follows whichever domain the build
  targets. Only the two plain-HTML forms use it; the `fetch` ones never
  navigate.
- The honeypot field must be named exactly `botcheck`. A differently named
  decoy is submitted as ordinary form data and ignored.
- The free tier is **250 submissions/month, shared across all three forms**.
- Web3Forms is already listed as a processor in `src/content/legal.ts`.
  Changing providers means updating that disclosure too.

---

## The calculator's own address: calculator.theresewhite.com

theresewhite.com is still on Wix, and its DNS is run by Wix (its name servers
are `ns2.wixdns.net` and `ns3.wixdns.net`). So until the cutover, the conflict
calculator has its own address on a subdomain, served free by GitHub Pages
from a second repository, **thirstypig/theresewhite-calculator**.

Nothing is maintained in that repository by hand. Every deploy of this one
also runs the `calculator-site` job in `.github/workflows/deploy.yml`, which:

1. builds the site a second time with
   `NEXT_PUBLIC_SITE_URL=https://calculator.theresewhite.com`;
2. keeps only the calculator page (`src/app/(landing)/calculator/page.tsx`),
   its scripts and styles, the link-preview image and the tab icon, using
   `scripts/build-calculator-site.mjs`;
3. runs the same link-preview audit as the main site on that one page; and
4. replaces that repository's `gh-pages` branch with the result.

It runs after the main build's checks, so a type error or failing test stops
both. If it fails, the main site still deploys; only the subdomain stays on its
previous version.

Two differences from the main site, both deliberate:

- **That repository publishes from a branch**, not from GitHub Actions — the
  opposite of what gate 1 enforces here. A branch is simpler to push to from
  another repository. The cost is that GitHub runs Jekyll over it, which drops
  the `_next` folder holding every script and stylesheet unless a `.nojekyll`
  file is present. The assembly script always writes one, and
  `scripts/build-calculator-site.test.ts` fails if it ever stops.
- **It wears the live Wix site's look, not the rebuild's**: Arial with
  black Arial Bold headlines, the Wix gray and blues, pill buttons, and the
  live site's own header (her logo, `public/brand/therese-white-logo.webp`,
  and its menu) and footer, every link going to the live page of that name.
  It sits beside the Wix site until the cutover, so it should look like part
  of it. The colors are the `.lp-wix` theme in `globals.css`; the header and footer are `src/components/live-site-chrome.tsx`.
  The one thing not matched exactly is the button lettering: the live site
  uses Lulo Clean, a font Wix licenses only for its own sites, so the buttons
  use bold capitals in Arial with wide spacing instead.
- **The page is `noindex`.** The subdomain is for links in ads and messages,
  not search; after the cutover, `/conflict-calculator` on the main site is the
  page meant to be found.

### One-time setup

| Step | Where | Who |
|---|---|---|
| Create the public repository `thirstypig/theresewhite-calculator` | GitHub | Done 2026-10-16 |
| Add a deploy key that can write to that repository only, and store its private half as the `CALCULATOR_DEPLOY_KEY` secret here | GitHub | Done 2026-10-16 |
| After the first deploy creates the `gh-pages` branch: Settings → Pages → Deploy from a branch → `gh-pages`, `/ (root)`; custom domain `calculator.theresewhite.com`; Enforce HTTPS | That repository | Done 2026-10-16 |
| Add a DNS record: type **CNAME**, host **`calculator`**, value **`thirstypig.github.io`** | Therese's Wix account → Domains → theresewhite.com → DNS records | Done 2026-10-16 |
| Point the Wix home page's "Click To See Your Numbers" button at `https://calculator.theresewhite.com` (it opens the claude.ai artifact today) | Wix editor | Done 2026-10-16; the link was gone again by 2026-10-22, so nothing on Wix links here now |

**If the security certificate stalls.** On 2026-10-16 GitHub went 40 minutes
without requesting one, even though its own domain check (the API's
`/pages/health`) reported the domain valid and eligible. Removing the custom
domain and adding it back got a certificate issued within a minute. In that
repository: Settings → Pages → Remove the custom domain, then enter
`calculator.theresewhite.com` again and Save. It adds two commits to
`gh-pages` (Delete CNAME, Create CNAME), which the next deploy replaces.
The full story, with three other ways this setup can look finished and not
be, is in `docs/solutions/deployment-issues/second-pages-site-from-one-static-export.md`.

Without the DNS record the page has no working address. It is not usable
at `thirstypig.github.io/theresewhite-calculator/` either, because the page
loads its files from the root of whatever domain serves it.

If the deploy key is ever lost or rotated: create a new key pair, add the public
half under that repository's Settings → Deploy keys with **write access**, and
replace the `CALCULATOR_DEPLOY_KEY` secret here with the private half.

### At cutover

The subdomain must keep working, because ads and messages will have linked to
it. Replace its contents with a page that redirects to
`https://www.theresewhite.com/conflict-calculator/`, then delete the
`calculator-site` job, the `(landing)/calculator` route and the assembly
script. Change the calculator's "Schedule Your Free Confidential Assessment"
button, which now goes to the Wix home page, only once the main site is live.

---

## The free book's own address: book.theresewhite.com

A one-page site that gives away Therese's guide, *From Meltdown to
Resolution* (24 pages, PDF), in exchange for a first name and an email, so
that LinkedIn posts have somewhere to send people. It is built and published
exactly like the calculator above, from a third repository,
**thirstypig/theresewhite-book**, by the `book-site` job in
`.github/workflows/deploy.yml`. The page's source is
`src/app/(landing)/book/page.tsx`; its words are `src/content/book.ts`.

What happens when someone signs up:

1. Their first name and email go to **Therese's Kit account**, through the
   Kit form whose number is the `NEXT_PUBLIC_KIT_FORM_ID` repository
   variable. The page needs no Kit password or API key to do this.
2. **Where they came from goes with them**, into four Kit custom fields:
   `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`. These are read
   from the link they clicked (see "Tagging LinkedIn links" below). With no
   tags, `utm_source` holds the site that sent them (`linkedin.com`, say) or
   `direct`.
3. The page swaps the form for a **Download** button and a link to her
   booking calendar. The PDF is `public/book/from-meltdown-to-resolution.pdf`,
   compressed from the 8.4 MB original to 0.8 MB.
4. If they accepted the cookie banner, Google Analytics records a
   `generate_lead` event carrying the same four values.

Why the Kit fields matter more than Google Analytics here: Analytics only
counts visitors who click Accept on the cookie banner, so it misses everyone
who ignores it. The Kit record has the source for every person who signs up.

What anyone can do with the PDF: its address is public, so someone could pass
the direct link around without filling in the form. That was accepted in
exchange for an instant download.

### Tagging LinkedIn links

Every post should link to the page with tags on the end, so each signup
records which post produced it:

```
https://book.theresewhite.com/?utm_source=linkedin&utm_medium=social&utm_campaign=meltdown-launch&utm_content=2026-10-28-post
```

- `utm_source`: where the link is posted (`linkedin`, `newsletter`, `email`).
- `utm_medium`: the kind of channel (`social`, `email`, `paid`).
- `utm_campaign`: the push this belongs to (`meltdown-launch`).
- `utm_content`: which post. Use the date it went out, or a short name, so
  two posts in the same campaign can be told apart.

Use lowercase and hyphens, and reuse the exact same words every time, because
`LinkedIn` and `linkedin` count as two different sources.

### Kit, step by step

Therese's Kit account is on the free plan and sends from
therese@theresewhite.com. Before the book it had two forms, "Newsletter" and
"New landing page"; the book gets its own, so book signups can be told apart
from newsletter signups. Kit does not let outside tools create forms, so this
part is done by hand, logged in as Therese at kit.com.

Steps 1–5 were done on 2026-10-22. The email's words (step 3, first bullet) were rewritten on 2026-10-28, and James's own signup that day confirmed the email arrives. `NEXT_PUBLIC_KIT_SENDS_COPY` was left off on purpose (see step 5).

1. **Create the four source fields.** Done through Kit's API. These are four
   blank boxes on every subscriber's record that the page fills in with the
   post that sent each person; nobody types into them. The names must be
   exactly `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, or the
   page's values are silently dropped. (With an empty list, Kit's
   Subscribers page is an onboarding screen with no way to add a field; the
   form editor's "Add Custom Field" or the API are the ways in.)
2. **Create the book's form.** Done: **"From Meltdown to Resolution", form
   10084320.** A Kit "form" here is only an inbox that receives signups;
   Kit does **not** build the landing page, which is book.theresewhite.com.
   The path was **Audience growth → Landing pages & forms → Forms tab → New
   form → Inline → "Clare" template**, renamed with the pencil, then **Save &
   Publish**. Its look does not matter: visitors never see it.
3. **Attach the PDF and set how people are added.** Open the form
   (`app.kit.com/forms/designers/10084320/edit`), click **Settings** in the
   top bar, then the **Confirmation email** tab:
   - Leave **Send confirmation email** checked. Click **Edit Email
     Contents** to change the subject and words; then **Save**, and **Save &
     Publish** on the form. Done 2026-10-28 with James's copy. In the
     editor, write the reader's first name as
     `{{ subscriber.first_name | default: "there" }}`; Kit leaves
     `{{first_name}}` unfilled. Kit will not let anyone delete the blue
     button or the footer's "Unsubscribe | Update your profile" line; the
     button's label can change (it says "Download book") but not where it
     goes.
   - Check **Auto-confirm new subscribers**. Without it, Kit holds each
     person off her list until they click the email. With it, they join
     immediately and still get the email.
   - Under **After confirming redirect to**, choose **Download** and upload
     `public/book/from-meltdown-to-resolution.pdf`. The email's button then
     downloads the book.
   - **Save**, then **Save & Publish**.
   - On the **General** tab the success message does not matter: the page
     shows its own.
   - Kit cannot attach files to emails; it sends a download link instead,
     which is what the **Download** setting does. That is also kinder to
     work inboxes, which often block attachments.
   - The sender name and the footer's postal address are account-wide, set
     under Kit → Settings → Email (`app.kit.com/account_settings/email`).
     Since 2026-10-28 they are "Therese White" and 10736 Jefferson Blvd,
     #363, Culver City, CA 90230, copied from the live site. Before that the
     footer showed Kit's own Seattle address. US law requires a postal
     address in marketing email.
4. **The form's number** is 10084320, the digits in the editor's address.
5. **Connect the page to the form.** `NEXT_PUBLIC_KIT_FORM_ID` = `10084320`
   is set (this repository → Settings → Secrets and variables → Actions →
   Variables). A second variable, `NEXT_PUBLIC_KIT_SENDS_COPY` = `true`,
   would add the thank-you line "A copy is on its way to your inbox too."
   James chose on 2026-10-28 to leave it unset: the thank-you message
   already offers the download, so the line adds nothing.
6. **Test it once the page is live.** Sign up with your own address through a
   tagged link. In Kit, the subscriber should appear under the form,
   confirmed, with the four fields filled in, and the email with the PDF
   should arrive. Step 3's combination (auto-confirm on, email still sent)
   was confirmed on 2026-10-28, when James signed up and got the email.
7. **Field Notes, the monthly newsletter (since 2026-11-19).** Every book
   signup is also posted to a second Kit form, "Therese's Field Notes"
   (number 10215781), through the repository variable
   `NEXT_PUBLIC_KIT_NEWSLETTER_FORM_ID` = `10215781`. That form has
   auto-confirm on, and its confirmation email is the welcome to Field Notes
   (edited in the form's Settings → Confirmation email). Its required button,
   "Read my field notes", goes to https://www.theresewhite.com/blog. So a new
   signup gets two emails: the guide, then the welcome. Kit's free plan has
   no automations, which is why a second form does this job. If the variable
   is empty, signups still work and still join the list; they just get no
   welcome email. Kit's built-in "Newsletter site" form (9955240) was
   considered and rejected: its confirmation email cannot be edited.
   Issues go out on the first Tuesday of each month as Kit broadcasts,
   drafted by Claude and sent only after James approves.

### One-time setup

| Step | Where | Who |
|---|---|---|
| Steps 1–2 above: four source fields and the book's form | Therese's Kit account | Done 2026-10-22 |
| Step 3 above: auto-confirm on and the PDF attached under Download (done 2026-10-22); the email rewritten in James's copy (done 2026-10-28) | Therese's Kit account | Done 2026-10-28 |
| Step 5 above: `NEXT_PUBLIC_KIT_FORM_ID` set to 10084320 (2026-10-22); `NEXT_PUBLIC_KIT_SENDS_COPY` left unset by choice (2026-10-28) | This repository → Settings → Secrets and variables → Actions → Variables | Done 2026-10-22 |
| Step 7 above: the "Therese's Field Notes" form (10215781) with its welcome email, and `NEXT_PUBLIC_KIT_NEWSLETTER_FORM_ID` set to 10215781 | Therese's Kit account; this repository's Variables | Done 2026-11-19 |
| Create the public repository `thirstypig/theresewhite-book` | GitHub | Done 2026-10-22 |
| Add a deploy key that can write to that repository only, and store its private half as the `BOOK_DEPLOY_KEY` secret here. Until it exists the `book-site` job skips publishing with a warning | GitHub | Done 2026-10-22 |
| After the first deploy creates the `gh-pages` branch: Settings → Pages → Deploy from a branch → `gh-pages`, `/ (root)`; custom domain `book.theresewhite.com`; Enforce HTTPS. (GitHub turned Pages on by itself when the branch arrived; the domain and HTTPS were then set through its API, and the certificate was issued within a minute.) | That repository | Done 2026-10-22 |
| Add a DNS record: type **CNAME**, host **`book`**, value **`thirstypig.github.io`** | Therese's Wix account → Domains → theresewhite.com → DNS records | Done 2026-10-22 |

If the security certificate stalls, the fix in the calculator's section above
(remove the custom domain and add it back) applies here too.

### At cutover

Like the calculator, the address must keep working, because LinkedIn posts
will have linked to it. The page can move to `/book` on the main site and the
subdomain become a redirect to it, keeping the tags on the link.

---

## The password on /admin and the style bible

One password opens `/admin`, `/admin/todo` and every page under
`/stylebible`: the style bible, the two sample homepages (`/stylebible/home`
and `/stylebible/home-new`) and the comparison page (`/stylebible/compare`).
The style bible pages were locked on 2026-11-21. They are for James, Therese
and Bill; the bible criticizes the current design in plain terms and the
samples are unapproved drafts, so none of it should be readable by a visitor
who finds the address.

Entering the password once opens all of those pages for as long as the
browser tab stays open. A new tab asks again.

What it is, and is not:

- **It is not security.** The lock runs in the visitor's browser. The page a
  visitor receives shows only the password screen, but the page's words still
  travel with it as data, and this repository is public on GitHub. It keeps
  visitors and search engines out. Nothing confidential belongs on these
  pages.
- **It is not the review password.** The next section describes a separate
  password screen with a Feedback tab, used on book.theresewhite.com and
  calculator.theresewhite.com while they were under review. The two share
  nothing.
- **New pages are locked without anyone remembering to.** The lock for the
  style bible lives in one file, `src/app/(landing)/stylebible/layout.tsx`,
  which covers everything in that folder. Pages under `/admin` wrap
  themselves in `<AdminGate>` (`src/components/admin-gate.tsx`).
- **The deploy checks it.** `npm run verify:build` reads the built pages and
  fails if any page under `/admin` or `/stylebible` would be published
  showing more than its password screen.

### Changing the password

Until it is changed, the password is the one the site was built with. That
password is written in this project's public history, so treat it as known.

In your own terminal (not through Claude, so the password is never written
into a chat log), from the project folder, run:

```
scripts/set-admin-password.sh
```

It asks for the new password twice without showing it and saves only a
scrambled copy (a SHA-256 hash) as the `NEXT_PUBLIC_ADMIN_PASSWORD_HASH`
repository variable. Then push to `main`, or run the deploy
(`gh workflow run deploy.yml`). Once that deploy finishes, the new password
works and the old one stops working. Two delays to expect: a browser can
hold the previous copy of the site for up to ten minutes, and a tab that was
already unlocked stays open until it is closed.

- **The match is exact.** Capital letters and spaces count.
- **Pick a few random words, not one short word.** The scrambled copy ships
  in the page, and a short or common password can be worked out from it.
- **To go back to the built-in password,** delete the variable (GitHub →
  Settings → Secrets and variables → Actions → Variables) and run the deploy.
- **If the variable is ever set to something that is not a hash,** the build
  fails with a message naming it. That is deliberate: the alternative is to
  keep the old password quietly while you believe it changed.
- **Never write the password itself** in a file in this project, a to-do, a
  commit message or a chat.

---

## Reviewer feedback: a password screen and a Feedback tab

While book.theresewhite.com and calculator.theresewhite.com are unannounced,
both can be put behind a **review password**, and reviewers get a yellow
**Feedback** tab on the right edge of the window, at mid-height. It opens a
panel where they leave comments on the page, or use **Pin on page** to click
a spot and leave a comment pinned there. Everyone with the password sees all
comments, with the time each was left. Adapted from the same tool on
1234.pasadenaworks.com and vipok.pasadenaworks.com (the vipok project's
version).

What it is, and is not:

- **The password screen is not security.** It runs in the visitor's browser
  and the page's code is public, so a determined person can get past it. It
  keeps casual visitors and search engines out of an unfinished page. Nothing
  confidential should go on either page or in a comment.
- **It only touches the two subdomains.** It is added when the deploy
  assembles them (`addReviewOverlay` in `scripts/build-calculator-site.mjs`),
  never to the main site. The scripts are `review/gate.js` (password screen)
  and `review/overlay.js` (Feedback tab and pins).
- **Pins are placed by position on the whole page**, so a pin left on a
  desktop can sit off target on a phone, where the page is laid out
  differently. Each page has one comment thread: `book:en:home` and
  `calculator:en:home`.

### Turning it on, changing the password, turning it off

**Currently off** (since 2026-10-26, when both pages were declared ready to
launch). Both pages are open to anyone, with no Feedback tab.

- **On, or a new password:** in your own terminal (not through Claude, so the
  password is never written into a chat log), from the project folder, run
  `scripts/set-review-passphrase.sh`. It asks twice without showing what you
  type and saves only a scrambled version (a SHA-256 hash) as the
  `REVIEW_PASSPHRASE_HASH` repository variable. Then run the deploy
  (`gh workflow run deploy.yml`, or push to `main`). Capital letters and
  spaces at either end are ignored. A new password locks everyone out until
  they enter it.
- **Off:** delete `REVIEW_PASSPHRASE_HASH` (GitHub → Settings → Secrets and
  variables → Actions → Variables) and run the deploy. Both pages then
  publish open, with no Feedback tab. Do this before the book page goes on
  LinkedIn or the calculator is linked from anywhere.

### Where comments are stored

A small Cloudflare service, **theresewhite-review**, at
`https://theresewhite-review.jimmyc316.workers.dev`, on James's Cloudflare
account (free plan), with its own storage, `theresewhite-review-COMMENTS`.
Source: `workers/review/`. It answers only the two pages' addresses; other
websites get "Origin not allowed". Its address is a public endpoint all the
same (the limit stops other websites, not scripts), so treat comments as
readable by anyone who looks.

- **Reading the comments:**
  `curl -H 'Origin: https://book.theresewhite.com' 'https://theresewhite-review.jimmyc316.workers.dev/comments?thread=book:en:home'`
  (and `calculator:en:home` for the calculator).
- **Clearing handled comments:** the service has no delete. From
  `workers/review/`, either delete a whole thread with
  `npx wrangler kv key delete "book:en:home" --namespace-id a422a6b15df142ef8229dba0f39199de --remote`,
  or save the comments to keep as a JSON list (oldest first) and replace the
  thread with
  `npx wrangler kv key put "book:en:home" --path=keep.json --namespace-id a422a6b15df142ef8229dba0f39199de --remote`.
  Save a copy of the thread first.
- **Working out what a pin points at:** pins are numbered oldest first,
  counting only pinned comments, and a reviewer's "pin #14" means that
  number in the Feedback tab at the time. Numbers shift once older comments
  are cleared. Each pin is stored as a percentage across and down the whole
  page, so open the live page at desktop width (1440 pixels wide worked on
  2026-10-25), unlock it, and look at where the pins land. On the
  calculator, the results column on the right stays on screen while the
  reviewer scrolls, so a pin there can look like it is in empty space; it
  belongs to whatever in that column was beside it when they clicked.
- **If a save to the store fails** with "Authentication error [code:
  10000]", run the same command again. On 2026-10-25 and 2026-10-26 the
  first write of the session failed this way and the retry worked. Always
  read the thread back afterwards to confirm.
- **Changing the service:** edit `workers/review/`, run its tests
  (`npx vitest run workers`), then `npx wrangler deploy` from that folder.
  Deploying is a production action.
- **Comments don't work on a local copy** of the page: the service only
  answers the two real addresses. To try the whole thing locally, run a local
  copy of the service:
  `(cd workers/review && npx wrangler dev --local --port 8787 --var ALLOWED_ORIGINS:http://localhost:4324)`,
  build the page with `REVIEW_API=http://localhost:8787` and a
  `REVIEW_PASSPHRASE_HASH`, and serve it on port 4324.

---

## Review staging site (white.pasadenaworks.com)

A second copy of the whole site, for Bill and Therese to review things
before they go live, modeled on the 1234 Ortho-K review copy
(1234.pasadenaworks.com). It is the same code as the production site, built
with one switch turned on, `SITE_MODE=review`. In the code that switch is
the single `REVIEW` value in `src/lib/site-mode.ts`. With it on, every page
gets:

- **A password screen.** Reviewers type the password once per browser.
  Capitals don't matter. Only a scrambled copy of the password is in this
  repository, in `review/site/passphrase.json`; the password itself is never
  written here. To change it, run `scripts/set-review-site-passphrase.sh` in
  the Terminal app, commit the file, and rebuild. **This is not security:**
  it keeps casual visitors and search engines out, and nothing more. Never
  put anything confidential on the review copy.
- **A noindex tag**, so search engines leave it alone even if they find it.
- **A purple Feedback tab** on the right edge, just above the middle. It
  opens a panel with instructions, a box for comments on the whole page,
  and "Pin on page" for comments on one spot. Each page has its own
  comments. At the bottom, a link to the **feedback log**
  (`/_review/comments.html`), which lists every comment with its page, the
  date it was made, and whether it has been addressed.
- **A green Review tab** just below it, listing everything waiting for
  review, each with a link to its page. The list comes from
  `review/registry.json` (see that file's own notes for how to add an item).

Nothing review-only is in `public/`, so none of it can reach the production
build by accident. The files live in `review/` and
`scripts/build-review-site.mjs` copies them in after the review build.

### How the production site is protected

The production deploy (`.github/workflows/deploy.yml`) runs
`scripts/draft-guard.mjs` after the build. It **stops the deploy** if the
production build contains anything from the review copy: its files, the
password screen or either tab, "to confirm" highlights, a page listed as
review-only in `review/registry.json`, a link to one, or a sentence listed
there as proposed wording.

For every pull request that changes the review copy, also prove the
production site didn't change at all: build production on `main` and on the
branch, then run `node scripts/compare-dist.mjs <main's out> <branch's out>`.
It must print `identical`. It ignores only the random build number Next.js
gives every build; any other difference is a real change to the live site.

The browser tests check both builds: `npm run e2e:build` (two full builds,
a few minutes), then `npm run test:e2e`. The production tests check none of
the review tools are there; the review tests check they all work, with the
comment service faked. To also test the real password, run
`REVIEW_PASSPHRASE=<the password> npm run test:e2e` (it stays in your
terminal, not in a file).

### Rebuilding the review copy

The review copy is not rebuilt on every push. Start it by hand:
`gh workflow run deploy-review.yml`, or Actions → "Deploy the review copy"
→ Run workflow. **Always start a fresh run; don't press Re-run on an old
one.** An old run builds the code as it was then, and repeated reruns pile
up old copies of the site on GitHub.

### Comments: reading them and marking them addressed

Comments go to the same Cloudflare service as the book and calculator pages
(theresewhite-review, above), one thread per page: `white:en:home` for `/`,
`white:en:about-therese` for `/about-therese/`, `white:en:blog_my-post` for
`/blog/my-post/`.

- `node scripts/review-comments.mjs list` shows open comments, each with
  its page, date, thread and id. Add `--all` to include addressed ones.
- `node scripts/review-comments.mjs resolve <thread> <id> --note "What we changed"`
  marks one addressed. It disappears from its page and its pin goes away,
  and the feedback log shows it as "Addressed" with the date. Nothing is
  deleted. `reopen <thread> <id>` undoes it.
- Marking comments addressed needs the service's `RESOLVE_TOKEN` secret.
  The script reads it from `~/.config/theresewhite/resolve-token` (one line,
  nothing else). It is never stored in this repository.

### One-time setup

| Step | Where | Who |
|---|---|---|
| DNS record: type **CNAME**, host **`white`**, value **`thirstypig.github.io`**. Leave the email records (MX, SPF) alone. | Squarespace → Domains → pasadenaworks.com → DNS | James, done 2026-12-01 |
| Create the public repository `thirstypig/theresewhite-review` | GitHub | Done 2026-12-01 |
| Add a deploy key that can write to that repository only, and store its private half as the `REVIEW_DEPLOY_KEY` secret here | GitHub | Done 2026-12-01 |
| After the first run creates the `gh-pages` branch: Settings → Pages → Deploy from a branch → `gh-pages`, `/ (root)`; custom domain `white.pasadenaworks.com`; Enforce HTTPS | That repository | Done 2026-12-01 |
| Deploy the updated comment service, which adds the review copy's address, the feedback log's listing and "mark addressed": `npx wrangler deploy` from `workers/review/` | Cloudflare | Done 2026-12-01 |
| Create the `RESOLVE_TOKEN` secret (`npx wrangler secret put RESOLVE_TOKEN` from `workers/review/`) and save the same value in `~/.config/theresewhite/resolve-token` | Cloudflare, and James's Mac | Done 2026-12-01 |
| Deploy the comment service again for approvals (`/approvals`, `/approvals/set`): `npx wrangler deploy` from `workers/review/` | Cloudflare | Waiting for James's OK (production action) |

Until that last deploy, the Approve buttons show but can't save an
approval: the service doesn't know the approvals routes yet. Everything
else works.

### New content: drafts, approval, and posting

New pages, blog posts and LinkedIn posts are written on the review copy
first, and nothing is posted until Therese or Bill approves it (James,
2026-12-01). Content first; design comes later.

**Where things live**

- **Draft pages** are real pages at their future addresses, built only in
  the review build. A file named `page.review.tsx` (for example
  `src/app/(site)/how-it-works/page.review.tsx`) is a page only when
  `SITE_MODE=review` (see `next.config.ts`); in production it doesn't exist.
  Their words are in `src/review/` (`services.tsx`, `pages.tsx`). The one
  exception is `/services/`, which already exists in production as an
  older unlinked page: `src/app/(site)/services/page.tsx` shows the draft
  only in the review build.
- **Draft blog posts** are in `content/posts-drafts/`. Only the review
  build reads that folder. Going live means moving the file into
  `content/posts/`.
- **LinkedIn drafts** are in `review/program/linkedin/`, one file each,
  with a planned date. They appear only on the content calendar
  (`/_review/calendar.html`), in full, with a character count and a "Copy
  text" button that copies the post exactly as it would be posted.
- **Everything is listed** in `review/registry.json` with an id, a status
  and, for posts, a planned date. That list feeds the green Review tab, the
  status banners and the calendar. A draft page or blog post must also be
  listed under `reviewOnlyRoutes`, or the review build refuses to finish.
- **"To confirm" highlights.** Anything Therese hasn't said herself (a
  figure, a fact, a service) is highlighted yellow and links to a numbered
  question on `/questions/` (from `src/review/questions.ts`). In a post it
  is written `[[Q3: the words]]`; in a page, `<Gap q={3}>the words</Gap>`.
  Question numbers never change once used.
- **Styling.** Draft pages don't use Tailwind classes. Tailwind builds the
  production stylesheet from every word in the project, so draft prose
  would quietly change the live site. `src/app/globals.css` tells it to
  skip `src/review/`, every `page.review.tsx`, `content/posts-drafts/` and
  `review/program/`; drafts use `src/review/draft-styles.ts` instead.

**Status, approval, and posting**

1. Every draft shows **"Not published — needs review"** at the top (on the
   calendar, under each post), with **Approve as Therese** and **Approve as
   Bill** buttons. Clicking one asks once more before saving.
2. Once approved it shows **"Approved — OK to post (by Therese, Dec 3,
   2026)"**, on the page, in the Review tab and on the calendar.
3. **A person posts it.** For LinkedIn: copy the text from the calendar and
   schedule it in LinkedIn for its planned date. For a blog post or page:
   it goes live on the site (on Wix until cutover) by James, in a normal
   pull request.
4. **Then mark it posted:** `node scripts/review-comments.mjs posted <id>`.
   It then shows **"Posted (date)"**. Other commands:
   `approvals` (what's approved or posted), `approve <id> <Therese|Bill>`
   (record an approval given by email or phone), `unapprove <id>` (back to
   needs review). All but `approvals` need the resolve token.

The approval buttons are on the review copy, behind its password, so
anyone with the password could press them. That's acceptable for two
reviewers; it is not a signature.

**Proposals shown on the review copy only**

- **Menus.** The top menu shows the proposed structure (Services with each
  service under it, How It Works, About, Case Studies, Insights, Resources,
  FAQ, Book an Assessment) and the footer gains four columns. Both carry a
  purple "Proposed menu" badge. The live menus in
  `src/content/wix/chrome.ts` are untouched.
- **Service links.** The first mention of each service on a page links to
  its service page, with a dotted purple underline. First mention only, the
  usual SEO practice.
- Both are drawn by `review/program/proposals.js` after the page loads, so
  the production pages are byte-for-byte unchanged.

---

## Step 6 — Later: cutting over to theresewhite.com

Not yet — only when the design is approved.

1. Change `NEXT_PUBLIC_SITE_URL` in `.github/workflows/deploy.yml` to
   `https://www.theresewhite.com`. This flips indexing on and restores the
   sitemap.
2. Update `public/CNAME` to `www.theresewhite.com`.
3. `theresewhite.com`'s nameservers are `ns2/ns3.wixdns.net` today. Move DNS
   off Wix, or point the records at GitHub Pages. **Check for MX records
   first** — if her email runs through Wix, those must be recreated before the
   switch or her email stops.
4. **Restore the redirects.** Since 2026-10-18 the site uses the Wix
   addresses for every page it rebuilt (`/about-therese`, `/team-1-1`,
   `/case-studies`, `/services-3`, `/blog`, `/post/*`, `/privacy-policy` and
   the rest), so those links keep working with no redirect at all. What is
   left are Wix addresses for pages that were not rebuilt. GitHub Pages can't
   issue 301s, so these need either a host that supports redirects or static
   forwarding pages like `src/components/moved-page.tsx`. Either way they must
   be handled, or those links and their search rankings break:

   | Old | New |
   |---|---|
   | `/general-8`, `/newsletterontheway` | `/contact` |
   | `/book-online`, `/service-page/*` | `/contact` |
   | `/newsletterarchive`, `/copy-of-newsletter` | `/blog` |
   | `/tripletaketuesdays*` (five dated newsletter pages) | `/blog` |
   | `/frommeltdowntoresolution`, `/product-page/*` | `/` |
   | `/cost-of-concflict-calculator` (misspelled on Wix) | `https://calculator.theresewhite.com` |
   | `/pricing-plans/*`, `/challenges`, `/challenge-page/*` | `/` |

   The first rebuild's own tidy addresses (`/about`, `/endorsements`,
   `/faq`, `/privacy`, `/terms`) already forward to the Wix ones.

5. Submit the site to Google Search Console and confirm the redirects resolve.
6. **Change the admin password before the switch**, if it is still the
   built-in one (`scripts/set-admin-password.sh`). `/admin` and the style
   bible move to theresewhite.com along with everything else, and the
   built-in password is in this project's public history.
