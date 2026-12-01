/**
 * Which copy of the site this build is.
 *
 *  - Production (the default): the real site. Today it publishes to
 *    theresewhite.bahtzang.com, and at cutover to www.theresewhite.com.
 *  - Review (`SITE_MODE=review`): the copy Bill and Therese review at
 *    https://white.pasadenaworks.com. It adds the password screen, the purple
 *    Feedback tab, the green Review tab and anything still waiting for their
 *    approval. .github/workflows/deploy-review.yml builds it.
 *
 * Everything review-only must check `REVIEW` and render nothing when it is
 * false. scripts/draft-guard.mjs fails the production deploy if any of it
 * reaches the production build anyway.
 */
export const REVIEW = process.env.SITE_MODE === "review";

/** The address of the review copy. */
export const REVIEW_ORIGIN = "https://white.pasadenaworks.com";

/**
 * Whether search engines may index a page. Only the production build on the
 * real domain may be indexed. The review copy never is, even if someone
 * builds it with the real domain by mistake.
 */
export function allowIndexing(isProductionSite: boolean, review: boolean): boolean {
  return isProductionSite && !review;
}
