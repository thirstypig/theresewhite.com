// Review copy only (page.review.tsx is a page only when SITE_MODE=review; see next.config.ts).
//
// James asked on 2026-12-11 whether book.theresewhite.com and
// calculator.theresewhite.com could move to theresewhite.com/book and
// theresewhite.com/calculator while the main site is still on Wix. Claude
// researched it; James decided to change nothing for now and to put the
// findings here, in the Review tab, for Bill to read and comment on.
//
// The facts below were checked against Wix's Help Center on 2026-12-11.
// Styled like the other review pages (src/review/draft-styles.ts), not with
// Tailwind: see the note at the top of src/app/globals.css. It doesn't use
// DraftShell, because that marks a page as a draft to approve, and this one
// records a decision instead.
//
// If Wix's offer changes, this page goes out of date: it is a record of a
// decision, not a live document.
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { Band } from "@/review/draft-shell";
import { DRAFT_CSS } from "@/review/draft-styles";

export const metadata: Metadata = pageMetadata({
  title: "Where the Book and Calculator Pages Live",
  description:
    "Options for giving the free book and the conflict cost calculator theresewhite.com addresses while the site is on Wix. For review by Bill.",
  path: "/plans/book-and-calculator-addresses",
  noindex: true,
});

const options = [
  {
    letter: "A",
    name: "Forward the short address",
    what: "Wix forwards theresewhite.com/book to book.theresewhite.com, and theresewhite.com/calculator to calculator.theresewhite.com.",
    bar: "Shows theresewhite.com/book for a moment, then book.theresewhite.com.",
    effort: "About 5 minutes in Wix's redirect settings. Nothing is rebuilt.",
    downside:
      "The address changes while the page loads. Otherwise visitors see exactly the same pages as today. Easy to undo.",
  },
  {
    letter: "B",
    name: "Show our page in a window on a Wix page",
    what: "A Wix page at /book shows the book page inside a frame, using Wix's “Embed a site” element.",
    bar: "Stays theresewhite.com/book.",
    effort: "About an hour in the Wix editor, per page.",
    downside:
      "Google gives the credit for the words to the book.theresewhite.com address, not to theresewhite.com, so there is no search benefit. The frame has a fixed height, so the page gets a second scroll bar inside it, which is worst on phones. Visitor counting (analytics) inside a frame often misses people.",
  },
  {
    letter: "C",
    name: "Rebuild the pages with Wix's own tools",
    what: "Remake the book page with Wix Forms, and the calculator with Wix's coding tool (called Velo).",
    bar: "Stays theresewhite.com/book.",
    effort: "Several days, and from then on two copies of each page to keep the same.",
    downside:
      "Wix Forms can't add people to Loops, the email service, by itself, so Wix code would have to do it. The calculator's math would be written a second time and could drift from Therese's own figures. All of this work is thrown away when the site moves off Wix.",
  },
  {
    letter: "D",
    name: "Wait for the move off Wix",
    what: "When the whole site moves off Wix, theresewhite.com/book and theresewhite.com/conflict-calculator become real pages of the site.",
    bar: "theresewhite.com/book, as a real page.",
    effort: "Already built. Both pages exist on the new site that is waiting to replace Wix.",
    downside: "It doesn't happen until the move off Wix.",
  },
];

export default function BookAndCalculatorAddresses() {
  return (
    <article className="rvd">
      <style>{DRAFT_CSS}</style>
      <header className="rvd-hero">
        <div className="rvd-wrap">
          <p className="rvd-eyebrow">For Bill to review · December 11, 2026</p>
          <h1>Where the book and calculator pages live</h1>
          <p className="rvd-lede">
            Could the free book and the calculator move to theresewhite.com addresses while the site is on Wix?
          </p>
        </div>
      </header>

      <Band tone="blue">
        <h2>Decision (James, December 11): option A</h2>
        <p>
          <strong>theresewhite.com/book and theresewhite.com/calculator now forward to the two pages</strong>, which
          stay where they are, at book.theresewhite.com and calculator.theresewhite.com. A link with tracking tags keeps
          them on the way through. When the site moves off Wix, both addresses become real pages of the site. Leave a
          comment with the purple Feedback tab if you see it differently.
        </p>
      </Band>

      <Band>
        <h2>The question</h2>
        <p>
          The free book page and the conflict cost calculator each have their own address today: book.theresewhite.com
          and calculator.theresewhite.com. Could they live at <strong>theresewhite.com/book</strong> and{" "}
          <strong>theresewhite.com/calculator</strong> instead, while the main site is still on Wix? And can Wix run the
          pages we built, or would they have to be rebuilt with Wix&apos;s tools?
        </p>
        <h2>The short answer</h2>
        <p>
          <strong>Wix can&apos;t run our pages at those addresses.</strong> Every page on a Wix site has to be made in
          the Wix editor. Wix has no way to show a page from somewhere else at one of its own addresses, except inside a
          window (a frame) on a Wix page. So there are four real choices, below. When the whole site moves off Wix, both
          addresses come with it at no extra work.
        </p>
      </Band>

      <Band tone="mist">
        <h2>The four options</h2>
        <div className="rvd-cards">
          {options.map((o) => (
            <section key={o.letter} className="rvd-card">
              <h3>
                {o.letter}. {o.name}
              </h3>
              <p>{o.what}</p>
              <p>
                <strong>Address bar shows:</strong> {o.bar}
              </p>
              <p>
                <strong>Work:</strong> {o.effort}
              </p>
              <p>
                <strong>Drawbacks:</strong> {o.downside}
              </p>
            </section>
          ))}
        </div>
      </Band>

      <Band>
        <h2>One thing that must not break, whatever we choose</h2>
        <p>
          <strong>book.theresewhite.com has to keep working.</strong> The book email that every new subscriber receives
          links to the book&apos;s PDF at book.theresewhite.com, and everyone who has signed up already has that link.
          The LinkedIn posts and the planned ads link to both addresses too, with tracking tags that tell us where each
          visitor came from.
        </p>
        <p>
          So any change means <em>adding</em> the new address and keeping the old one working, never replacing it. The
          plan for the move off Wix already does this: the old addresses will forward to the new pages and keep the
          tracking tags.
        </p>

        <h2>Recommendation</h2>
        <p>
          If a short theresewhite.com address is wanted before the move off Wix, use <strong>option A</strong>: it takes
          minutes, changes nothing for visitors, and is easy to undo. Then <strong>option D</strong> at the move, when
          the pages become part of the site for real.
        </p>
        <p>
          Options B and C cost real work for little in return: B gets no search credit and is awkward on phones, and C
          is days of work that gets thrown away at the move, with a second copy of the calculator&apos;s math that could
          go wrong.
        </p>

        <h2>How sure we are</h2>
        <ul>
          <li>
            <strong>Certain:</strong> Wix has no setting to serve one address, like /book, from somewhere else while
            keeping the address. That feature (&ldquo;routing&rdquo;) exists only for Wix&apos;s large-business
            (enterprise) customers. A go-between service such as Cloudflare can&apos;t do it either: Wix&apos;s help
            pages say Wix doesn&apos;t work behind one.
          </li>
          <li>
            <strong>Certain:</strong> Wix&apos;s &ldquo;Embed a site&rdquo; and &ldquo;Embed code&rdquo; elements put the
            outside page inside a frame. They don&apos;t make it part of the Wix page.
          </li>
          <li>
            <strong>Confirmed December 11:</strong> Wix&apos;s redirects can forward to another website, and they keep
            tracking tags. theresewhite.com/book?utm_source=linkedin arrives at
            book.theresewhite.com/?utm_source=linkedin.
          </li>
          <li>
            <strong>Checked December 11:</strong> nothing on Wix used /book or /calculator, so the forwards replaced no
            page. Wix&apos;s /book-online appointments page is a different address and is unaffected.
          </li>
        </ul>
      </Band>
    </article>
  );
}
