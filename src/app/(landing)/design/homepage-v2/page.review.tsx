// Review copy only (page.review.tsx is a page only when SITE_MODE=review; see next.config.ts).
//
// The version 2 homepage design, put on the review copy so Bill and Therese
// can pin comments on it and approve it with the same Feedback tab and
// Approve button as the content program (James, 2026-12-07). It is the exact
// page at /stylebible/home, not a copy, so the two can never drift apart.
//
// Why here and not on the staging site: the staging build becomes the live
// site at cutover, and scripts/draft-guard.mjs stops that deploy if any
// review tool is in it. Putting pins on /stylebible/home would have meant
// writing exceptions into that check.
//
// No admin password here: the review copy's own password screen covers it.
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import HomepageVersion2 from "../../stylebible/home/page";

export const metadata: Metadata = pageMetadata({
  title: "Homepage Design, Version 2",
  description:
    "The theresewhite.com homepage, word for word, in the proposed new design. For review by Bill and Therese.",
  path: "/design/homepage-v2",
  noindex: true,
});

export default HomepageVersion2;
