// Name checks and sorting for the retired comment service. Kept apart from
// index.js because the Workers runtime accepts only handlers as named exports
// of the main module.

// "<site>:<lang>:<page>", lowercase slugs: book:en:home, calculator:en:home.
// On the review copy (white.pasadenaworks.com) the page part is the page's
// address with its folders joined by "_": "/blog/my-post/" is
// white:en:blog_my-post.
const SLUG = "[a-z0-9]+(?:-[a-z0-9]+)*";
const PAGE = `${SLUG}(?:_${SLUG})*`;
const THREAD_RE = new RegExp(`^${SLUG}:${SLUG}:${PAGE}$`);
const SITE_RE = new RegExp(`^${SLUG}$`);
const MAX_THREAD = 80;

export function validThread(t) {
  return typeof t === "string" && t.length <= MAX_THREAD && THREAD_RE.test(t);
}

/** The site part of a thread, for listing one site's comments: "white". */
export function validSite(s) {
  return typeof s === "string" && s.length <= 40 && SITE_RE.test(s);
}

export const newestFirst = list => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

/** One key per site for approvals. The "/" keeps it outside THREAD_RE, so the comment routes can't read it. */
export const approvalsKey = site => `approvals/${site}`;
