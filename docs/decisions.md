# Architecture decisions

One line per decision, newest at the bottom. Read this before changing how the
site is built, and add a line for each new decision. Dates marked "inferred"
were read from the code and `STATUS.md`, not from a written decision.

- Inferred: The site is built with Next.js but published as plain static files (`output: "export"`), so there is no server to run, pay for or secure. Anything that needs a server (forms, signups, booking) goes to an outside service instead: Web3Forms, Loops (Kit until 2026-12-02) and Calendly.
- Inferred: Hosting is GitHub Pages, deployed by `.github/workflows/deploy.yml` on every push to `main`. One build produces three sites: the staging site, calculator.theresewhite.com and book.theresewhite.com (`scripts/build-calculator-site.mjs`).
- Inferred: Any address other than https://www.theresewhite.com is treated as staging and ships `noindex` (`src/lib/site-config.ts`), so the copy cannot compete with the live Wix site in search.
- Inferred: The finished pages are checked before they ship (`scripts/verify-built-output.mjs`), because a 2026-08-11 link-preview failure was invisible in the source and only showed in the built output.
- 2026-10-18: The first build copies the live Wix site's design and words at the Wix addresses; a redesign is a later phase.
- Inferred: Reviewer comments use a separate Cloudflare Worker (`workers/review/`) with its own storage, kept apart from the site build. It was off on 2026-11-30 and has run the review copy at white.pasadenaworks.com since 2026-12-01.
- 2026-11-30: Adopted the Vibe Coding Playbook. Its rule "each feature in its own /features/<name> folder, shared code in /shared" was adapted to Next.js: page files stay where the router needs them, page files stay thin, and feature logic lives in `src/lib/`, `src/content/` and `src/components/`. Moving page files into a `/features` folder would change or break their public addresses.
- 2026-12-02: Email moved from Kit to Loops (team "L. Therese White", sending from therese@theresewhite.com); Kit was closed and its code removed.
