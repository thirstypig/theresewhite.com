/**
 * LinkedIn Insight Tag: prepared, and switched off until the real Partner ID
 * is put in below.
 *
 * What it is for: once on, LinkedIn shows Therese, in aggregate, which
 * companies, industries and job functions her LinkedIn-member visitors come
 * from, and how many people arrive from her LinkedIn posts. No ads run.
 *
 * TO SWITCH IT ON, change this one line to the Partner ID from LinkedIn
 * Campaign Manager (Analyze → Insight Tag; it is a number such as 1234567):
 */
export const LINKEDIN_PARTNER_ID = "PLACEHOLDER";
/*
 * The Partner ID is public (it appears in every page that runs the tag), so
 * it lives here in the code rather than in a secret. It is a code constant,
 * not an environment variable like NEXT_PUBLIC_GA_ID, because the site is
 * built three times in .github/workflows/deploy.yml (main site, book.,
 * calculator.): an environment variable would have to be added to all three
 * jobs, and forgetting one would leave that site silently without the tag.
 *
 * Even with a real ID, the tag loads only where Google Analytics does: after
 * the visitor accepts the cookie banner, in a production build, on one of
 * Therese's real addresses (src/lib/analytics-hosts.ts). It never loads in
 * the review copy (SITE_MODE=review). There is deliberately no <noscript>
 * image pixel: it would fire before, and without, the visitor's consent.
 */

/** LinkedIn's script, from its standard Insight Tag snippet. */
export const LINKEDIN_INSIGHT_SRC =
  "https://snap.licdn.com/li.lms-analytics/insight.min.js";

/** The id given to the script tag, so it is never added twice. */
export const LINKEDIN_SCRIPT_ID = "linkedin-insight";

/** Values that mean "not set yet" and switch the tag off without a warning. */
const NOT_SET = new Set(["", "PLACEHOLDER"]);

/**
 * The Partner ID to use, or null when the tag must stay off.
 *
 * A real LinkedIn Partner ID is 5 to 10 digits. The placeholder (or an empty
 * value) quietly means off. Anything else, such as a pasted URL or an ID with
 * letters, also means off, with a warning printed during the build or in the
 * developer's console, so a typo switches the tag off rather than sending a
 * broken ID to LinkedIn.
 */
export function validLinkedInPartnerId(raw: string): string | null {
  const id = raw.trim();
  if (NOT_SET.has(id.toUpperCase())) return null;
  if (/^\d{5,10}$/.test(id)) return id;
  console.warn(
    `LinkedIn Insight Tag is off: "${raw}" is not a LinkedIn Partner ID (expected 5 to 10 digits). Fix LINKEDIN_PARTNER_ID in src/lib/linkedin-insight.ts.`,
  );
  return null;
}

/**
 * The Partner ID this build should use: null in the review copy, whatever
 * the ID, and null while the ID is the placeholder or invalid.
 */
export function linkedInPartnerIdForBuild(
  raw: string,
  review: boolean,
): string | null {
  if (review) return null;
  return validLinkedInPartnerId(raw);
}

/** The pieces of `window` and `document` the loader touches. */
export type InsightWindow = {
  _linkedin_partner_id?: string;
  _linkedin_data_partner_ids?: string[];
  lintrk?: ((action: string, data: unknown) => void) & { q?: unknown[] };
};
type ScriptLike = { id: string; type: string; async: boolean; src: string };
export type InsightDocument = {
  getElementById(id: string): unknown;
  createElement(tag: "script"): ScriptLike;
  head: { appendChild(node: ScriptLike): unknown };
};

/**
 * Adds LinkedIn's Insight Tag to the page, as LinkedIn's standard snippet
 * does: records the Partner ID on `window`, sets up the `lintrk` queue, and
 * adds insight.min.js as an asynchronous script. Doing nothing a second
 * time. The caller decides whether it may run at all (consent, production
 * build, real address); this function only does the adding.
 */
export function loadLinkedInInsight(
  partnerId: string,
  win: InsightWindow,
  doc: InsightDocument,
): void {
  if (doc.getElementById(LINKEDIN_SCRIPT_ID)) return;

  win._linkedin_partner_id = partnerId;
  win._linkedin_data_partner_ids = win._linkedin_data_partner_ids ?? [];
  if (!win._linkedin_data_partner_ids.includes(partnerId)) {
    win._linkedin_data_partner_ids.push(partnerId);
  }
  if (!win.lintrk) {
    const queue: unknown[] = [];
    const lintrk = ((action: string, data: unknown) => {
      queue.push([action, data]);
    }) as NonNullable<InsightWindow["lintrk"]>;
    lintrk.q = queue;
    win.lintrk = lintrk;
  }

  const script = doc.createElement("script");
  script.id = LINKEDIN_SCRIPT_ID;
  script.type = "text/javascript";
  script.async = true;
  script.src = LINKEDIN_INSIGHT_SRC;
  doc.head.appendChild(script);
}
