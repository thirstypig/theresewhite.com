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
      <div className="rvd-wrap">
        {eyebrow ? <p className="rvd-eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {lede ? <p className="rvd-lede">{lede}</p> : null}
        {children}
      </div>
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

/** The closing call to action on each draft, pointing at the existing assessment booking. */
export function DraftCta({ text = "Not sure which of these fits your situation? That's what the first conversation is for." }: { text?: string }) {
  return (
    <div className="rvd-cta">
      <p>{text}</p>
      <a href="/contact/">Schedule your confidential conflict assessment</a>
    </div>
  );
}
