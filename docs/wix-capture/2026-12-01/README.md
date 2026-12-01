# Wix capture, 2026-12-01

The visible text of the pages on www.theresewhite.com that Therese changed
between 2026-10-18 and 2026-12-01, captured in Chrome at 1,440 pixels wide.
The site was re-copied from these on 2026-12-01. The October capture in the
folder above stays as the record of what the site said then.

Each file holds `url`, `capturedOn` and `text` (the page's visible text, in
the order Wix stores it, which is not always the order a visitor reads it).
`services-3.json` also holds `answers`: the twelve FAQ answers, opened one at
a time because they are collapsed on the page.

Pages here: the homepage, Contact, FAQ (`services-3`), the blog page, and the
three posts Wix publishes. Every other page was compared word for word the
same day and had not changed, apart from the shared header and footer.

The blog checks in `src/lib/blog.test.ts` compare the posts in
`content/posts` against these files.
