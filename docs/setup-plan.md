# Setup plan (2026-11-30)

Written as plans on 2026-11-30. Updated 2026-12-07: Playwright has since been installed (see Testing plan); the rest is still plans only.

## What the audit found

- Stack: Next.js 16 static export, React 19, Tailwind v4, TypeScript; GitHub Pages; a Cloudflare Worker for reviewer comments and approvals (live for the review copy at white.pasadenaworks.com, off for the book and calculator pages).
- Folders: `src/app/` (pages, in `(site)` and `(landing)` groups), `src/components/`, `src/content/` (the words), `src/lib/` (logic), `scripts/` (build and check scripts), `workers/review/`, `docs/`.
- Tests: 12 Vitest test files next to the code, plus `workers/review/test/`. CI runs typecheck, tests, build and the built-output check before every deploy.
- Playwright: not installed on 2026-11-30. Installed since (`npm run test:e2e`, `playwright.config.ts`, tests in `e2e/`).
- Secrets: none found in committed files. `.env*` is already ignored; `.env.example` holds only public identifiers by design.
- Logging: essentially none (one `console` call in `src/`), which is expected for a site with no server.

## Testing plan

Status (2026-12-07): `@playwright/test` is installed. The two existing test files (`e2e/production.spec.ts`, `e2e/review.spec.ts`) only check that review tools stay out of production and that the review copy works. None of the five checks below exist yet, and CI does not run Playwright.

Original plan: `@playwright/test` as a development tool, pointed at the
built site served by `npm run serve` (port 3160), using Playwright's
`webServer` setting so it starts the site itself. Run it in CI after
`npm run verify:build`, against the same `out/` folder that gets deployed.

The first five things to check, in order of how much a failure would cost:

1. Booking: the main "book a confidential assessment" buttons on the homepage, Services and Contact pages point at the current Calendly page. A dead booking link already happened once (2026-11-07).
2. Contact form: with the Web3Forms key set, the form shows and submits (intercept the request so no real email is sent); with it unset, the page shows phone and email instead of a form that goes nowhere.
3. Conflict calculator: entering typical numbers produces a total, and the result matches what `src/lib/conflict-cost.ts` computes.
4. Free-guide signup on book.theresewhite.com: the form submits to Loops (intercepted), and the thank-you state appears.
5. Locked pages: `/admin` and every page under `/stylebible` show only the password screen until the right password is entered.

Also worth adding cheaply: one check that every page in the sitemap loads
without console errors, and that old Wix addresses forward to their new pages.

## Module isolation plan

The code already mostly follows the shape the playbook wants; the work is to
keep it that way, not to reorganize. Page files never move.

How the current code maps to features:

- Calculator: `src/app/(landing)/calculator/`, `src/app/(site)/conflict-calculator/`, `src/components/conflict-calculator.tsx`, `src/components/calculator-intro.tsx`, `src/lib/conflict-cost.ts`.
- Blog: `src/app/(site)/blog/`, `src/app/(site)/post/`, `src/components/blog/`, `src/lib/blog.ts`, `src/lib/markdown.ts`.
- Book signup: `src/app/(landing)/book/`, `src/components/book-signup-form.tsx`, `src/content/book.ts`.
- Contact and forms: `src/components/contact-form.tsx`, `partner-form.tsx`, `form-field.tsx`.
- Admin and style bible lock: `src/app/(site)/admin/`, `src/app/(landing)/stylebible/`, `src/components/admin-gate.tsx`, `src/lib/admin-password.ts`, `src/lib/admin-session.ts`.
- Wix copy layer: `src/components/wix/`, `src/components/wix-pages/`, `src/content/wix*`.
- Shared: `src/lib/site-config.ts`, `src/lib/page-metadata.ts`, the site header and footer, `theme-toggle.tsx`, `consent.tsx`.

Order to tidy, lowest risk first (only where it pays off):

1. Calculator: already self-contained with a tested logic file. Group its two components under `src/components/calculator/`.
2. Blog: already grouped; nothing to do beyond keeping new blog code in `src/components/blog/`.
3. Forms: group the contact, partner and book forms with `form-field.tsx` under `src/components/forms/`.
4. Admin lock: last, because a mistake here could publish the style bible without its password screen. `scripts/verify-built-output.mjs` would catch that, but it is the riskiest area.

What could break: import paths in pages after a component moves (the
typecheck catches these); the Wix-copy pages, which share many small pieces;
the calculator and book subdomains, which `scripts/build-calculator-site.mjs`
assembles from specific built files, so moving a page there would break them.

## Logging plan

Honest summary: the public site has no server, so there is nothing to log on
a server and no reason to add one.

- Build time (already the strongest layer): keep `scripts/verify-built-output.mjs` and the CI steps as the record of what shipped. When a new feature has a way to fail silently, add a check there rather than adding logging.
- In the browser, at most: report JavaScript errors to an outside service. That would need a mention in the privacy policy and should sit behind the same cookie consent as analytics. Not recommended until there is a real problem to catch.
- Outside services already keep their own records: Web3Forms (form submissions), Loops (signups and email), Calendly (bookings). Check those first when something seems lost.
- Review Worker: when it is switched back on, log each rejected request (wrong origin, bad input) with `console.log`, which Cloudflare shows in `npx wrangler tail`. Never log the comment text or reviewer identity.
