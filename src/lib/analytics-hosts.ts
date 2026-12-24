/**
 * Where Google Analytics and Microsoft Clarity are allowed to run.
 *
 * Both report into Therese's real accounts. Every other copy of this site —
 * the staging site at theresewhite.bahtzang.com, the review copy at
 * white.pasadenaworks.com, and a developer's own machine (localhost, which is
 * also where the browser tests run) — would otherwise add its visits to her
 * numbers. So analytics load only when the page's address is one of these,
 * and only after the visitor accepts the cookie banner; this is an extra
 * condition on top of consent, never a replacement for it.
 *
 * book. and calculator. are live today. theresewhite.com and its www form are
 * still served by Wix, so nothing here runs on them yet: at cutover, when this
 * repo's CNAME changes to theresewhite.com, analytics switch on there by
 * themselves, with no code change.
 *
 * This is a separate list from PRODUCTION_HOSTS in site-config.ts, which
 * decides search-engine indexing and deliberately leaves out book. and
 * calculator.
 */
export const ANALYTICS_HOSTS = [
  "theresewhite.com",
  "www.theresewhite.com",
  "book.theresewhite.com",
  "calculator.theresewhite.com",
] as const;

/**
 * True when analytics may load on a page at this address. Compared exactly,
 * ignoring letter case, so look-alike addresses such as
 * theresewhite.com.example.org do not count.
 */
export function isAnalyticsHost(hostname: string): boolean {
  return (ANALYTICS_HOSTS as readonly string[]).includes(
    hostname.trim().toLowerCase(),
  );
}

/**
 * The one rule for whether any analytics tool may load on this page view:
 * the visitor accepted the cookie banner, this is a production build, and
 * the page is on one of Therese's real addresses. Google Analytics, Clarity
 * and the LinkedIn Insight Tag all go through it, so none of them can drift
 * to a looser rule than the others.
 */
export function analyticsAllowed({
  decision,
  isProduction,
  hostname,
}: {
  decision: "granted" | "denied" | null;
  isProduction: boolean;
  hostname: string;
}): boolean {
  return decision === "granted" && isProduction && isAnalyticsHost(hostname);
}
