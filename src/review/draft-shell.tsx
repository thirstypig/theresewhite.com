import { calendlyUrl } from "@/content/wix/chrome";
import { DRAFT_CSS } from "./draft-styles";

/**
 * The frame every review-only draft page uses (white.pasadenaworks.com).
 *
 * - data-review-draft carries the page's id from review/registry.json. The
 *   review scripts read it, and scripts/draft-guard.mjs fails the production
 *   deploy if it ever appears there.
 * - The status banner ("Not published — needs review", "Approved — OK to
 *   post", "Posted") and the Approve buttons are added by
 *   review/program/approvals.js, which reads the live approval from the
 *   comment service. The page itself holds no status, so it can never show
 *   a stale one.
 * - Structured data (schema.org) is optional, per page.
 * - Layout follows the live pages (2026-12-02): a gray title band, then the
 *   page's content in full-width <Band>s that alternate white, light gray
 *   and blue, with <Pull> quotes. Put every piece of content in a Band.
 *
 * No Tailwind classes: see src/review/draft-styles.ts.
 */
export function DraftShell({
  id,
  eyebrow,
  title,
  lede,
  structuredData,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  lede?: React.ReactNode;
  structuredData?: object | object[];
  children: React.ReactNode;
}) {
  const data = structuredData ? (Array.isArray(structuredData) ? structuredData : [structuredData]) : [];
  return (
    <article className="rvd" data-review-draft={id}>
      <style>{DRAFT_CSS}</style>
      <header className="rvd-hero">
        <div className="rvd-wrap">
          {eyebrow ? <p className="rvd-eyebrow">{eyebrow}</p> : null}
          <h1>{title}</h1>
          {lede ? <p className="rvd-lede">{lede}</p> : null}
        </div>
      </header>
      {children}
      {data.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\\u003c") }}
        />
      ))}
    </article>
  );
}

/** A full-width band, like the live pages' gray and blue bands. */
export function Band({
  tone = "white",
  center = false,
  children,
}: {
  tone?: "white" | "mist" | "blue";
  center?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={`rvd-band rvd-${tone}${center ? " rvd-center" : ""}`}>
      <div className="rvd-wrap">{children}</div>
    </section>
  );
}

/** A big italic pull quote, like "It's never about what they say it's about." on the homepage. */
export function Pull({ children }: { children: React.ReactNode }) {
  return <p className="rvd-pull">{children}</p>;
}

/**
 * A "to confirm" highlight: words that are only a draft until Therese answers
 * question n on /questions/. Yellow, and it links to the question.
 */
export function Gap({ q, children }: { q: number; children: React.ReactNode }) {
  return (
    <a className="rvd-gap" href={`/questions/#q${q}`} data-review-gap={`Q${q}`} title={`To confirm: question ${q}`}>
      {children}
    </a>
  );
}

/**
 * The closing line on each draft, linking to the assessment booking on
 * Calendly, as the live site's assessment buttons do. A plain line, not a
 * gray box: every page's footer already opens with the gray "Schedule Your
 * Confidential Conflict Assessment" band, and two boxes in a row read as a
 * repeat (2026-12-01 design review).
 */
export function DraftCta({ text = "Not sure which of these fits your situation? That's what the first conversation is for." }: { text?: string }) {
  return (
    <div className="rvd-cta">
      <div className="rvd-wrap">
        <p>
          {text} <a href={calendlyUrl}>Book a confidential conflict assessment</a>.
        </p>
      </div>
    </div>
  );
}
