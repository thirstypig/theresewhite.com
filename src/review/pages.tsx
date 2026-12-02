import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { contact } from "@/content/site";
import { DraftShell, DraftCta, Gap } from "./draft-shell";
import { DRAFT_CSS } from "./draft-styles";
import { questions } from "./questions";

/**
 * Review-only draft pages for white.pasadenaworks.com, beyond the Services
 * section (src/review/services.tsx). Each is published by a thin
 * page.review.tsx under src/app/(site)/, which exists only in the review
 * build. Copy rules: Therese's own sentences where they exist, general
 * explanation in her voice with no new facts, and a yellow "to confirm"
 * highlight (<Gap>) for anything she hasn't said.
 */

const CALCULATOR = "https://calculator.theresewhite.com";

/* ---------------- How it works ---------------- */

export const howItWorksMetadata: Metadata = pageMetadata({
  title: "How Workplace Mediation Works, Step by Step",
  description:
    "From a confidential conflict assessment to interviews, mediation, a signed written agreement, and follow-up coaching: how L. Therese White resolves workplace conflicts.",
  path: "/how-it-works",
});

export function HowItWorksDraft() {
  return (
    <DraftShell
      id="how-it-works"
      eyebrow="How it works"
      title="How it works"
      lede="A workplace conflict gets finished, not quieted. Here's the path, from the first call to the weeks after."
      structuredData={{
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "How L. Therese White resolves a workplace conflict",
        step: ["Confidential conflict assessment", "Interviews", "Mediation", "Written agreement", "Follow-up"].map((name, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name,
        })),
      }}
    >
      <h2>First: your confidential conflict assessment</h2>
      <p>
        We&apos;ll discuss your situation in depth. It&apos;s real work: no sales pitch, no pressure. In 30 to 45 minutes,
        I&apos;ll help you answer:
      </p>
      <ul>
        <li>What&apos;s the least disruptive, lowest-risk path?</li>
        <li>Is mediation appropriate, or is coaching enough?</li>
        <li>Who else needs to be involved, and who shouldn&apos;t be?</li>
        <li>What&apos;s the best way to get the parties to mediation?</li>
        <li>What will be included in my proposal?</li>
      </ul>
      <p>
        At the end we&apos;ll brainstorm next steps, which may or may not include me. That&apos;s perfectly fine.
        I&apos;ll be happy to refer you to someone who&apos;s a better fit. Your proposal will be customized to your
        situation, and you&apos;ll approve every step before we begin (<Gap q={10}>price, to confirm</Gap>).
      </p>
      <h2>Then, the four steps</h2>
      <ol className="rvd-steps">
        <li>
          <h3>Interviews</h3>
          <p>
            Confidential one-on-one conversations with the parties involved, and sometimes others who are affected. Not to
            build a case, but to understand what everyone is really carrying. The stated problems are rarely the real
            ones. <a href="/services/fact-finding-interviews/">More on fact-finding interviews</a>.
          </p>
        </li>
        <li>
          <h3>Mediation</h3>
          <p>
            The conversation the parties have been avoiding, sometimes for months, even years. I don&apos;t referee it and I
            don&apos;t smooth it over. I guide it. It&apos;s the hardest part of the process, and it&apos;s where
            everything changes. <a href="/services/workplace-mediation/">More on workplace mediation</a>.
          </p>
        </li>
        <li>
          <h3>Written agreement</h3>
          <p>
            Every successful resolution gets documented in a signed agreement. Who does what, by when, and what happens if
            it slips. Not a legal document, and not vague intentions: a mutual commitment.
          </p>
        </li>
        <li>
          <h3>Follow-up</h3>
          <p>
            Agreements are made in a room. They survive, or don&apos;t, back at work. So I stay close, with follow-up
            coaching and crisis management in the weeks after (<Gap q={6}>how long, to confirm</Gap>). I can&apos;t
            guarantee 100% success; no honest mediator can. I can guarantee I won&apos;t disappear once the dust settles.
          </p>
        </li>
      </ol>
      <h2>How long it takes</h2>
      <p>
        For urgent situations I offer <Gap q={16}>same-day strategy calls</Gap>. Simple conflicts often resolve within one
        to two weeks. Complex cases involving deep relationship damage and bystander casualties usually take longer.
        Either way, you should see immediate de-escalation once the process begins. I conduct almost all of my work over
        Zoom (<Gap q={9}>in person, to confirm</Gap>).
      </p>
      <h2>How I measure success</h2>
      <p>
        Three things: resolution (a written agreement signed), repair (a professional working relationship restored), and
        durability (no repeat conflicts within 12 months).
      </p>
      <DraftCta text="The first step is the assessment. It's confidential, and it's real work." />
    </DraftShell>
  );
}

/* ---------------- Who I help ---------------- */

export const whoIHelpMetadata: Metadata = pageMetadata({
  title: "Who I Help: HR Leaders, General Counsel and Executives",
  description:
    "Workplace mediation and conflict coaching for HR leaders, in-house counsel, and executives facing a conflict between people the organization can't afford to lose.",
  path: "/who-i-help",
});

export function WhoIHelpDraft() {
  return (
    <DraftShell
      id="who-i-help"
      eyebrow="Who I help"
      title="Who I help"
      lede="The people who get the call when two valued people can't work together anymore."
    >
      <p>
        <Gap q={12}>Are these the right three readers? To confirm.</Gap>{" "}
        <Gap q={13}>Industries to name, to confirm.</Gap>
      </p>
      <h2 id="hr-leaders">HR leaders</h2>
      <p>
        You&apos;re competent at the job&apos;s basic requirements. But when a conflict involves deep emotional wounds or
        firmly held values and beliefs, do-it-yourself interventions often make matters worse. And you&apos;re not
        neutral, however fair you are: you report up the same chain as everyone in the dispute, and they know it.
      </p>
      <p>
        An outside mediator takes the conflict off your desk without taking it out of your hands. You stay informed, the
        parties get someone with no stake in the outcome, and your managers can learn to catch the next one early
        through <a href="/services/conflict-prevention-workshops/">prevention workshops</a>.
      </p>
      <h2 id="general-counsel">General counsel and in-house legal</h2>
      <p>
        Your conflict has a legal dimension; that&apos;s why you&apos;re involved. But the reason two valued employees
        can&apos;t be in the same room isn&apos;t legal. I&apos;m not an attorney and I don&apos;t give legal advice, but
        my 30-plus years in employment mediation mean I understand when legal boundaries are being crossed. My approach
        usually prevents litigation by addressing root causes early, and I work collaboratively with in-house counsel
        when needed.
      </p>
      <p>
        A settlement closes the exposure. <a href="/services/workplace-mediation/">Mediation</a> repairs the working
        relationship, so the same dispute doesn&apos;t come back next year with different names.
      </p>
      <h2 id="executives">Executives and business owners</h2>
      <p>
        Every hour you and other leaders wrestle with entrenched workplace drama is an hour you aren&apos;t spending on
        strategy, innovation, or client relations. Your job is to grow the business, not run a part-time mediation
        practice.
      </p>
      <p>
        If the conflict is between two people you can&apos;t afford to lose, or it involves a top performer everyone is
        afraid to confront, that&apos;s the work I do. My{" "}
        <a href={CALCULATOR}>Workplace Conflict Cost Calculator</a> puts a number on what it&apos;s costing you now.
      </p>
      <DraftCta />
    </DraftShell>
  );
}

/* ---------------- Location ---------------- */

export const locationMetadata: Metadata = pageMetadata({
  title: "Workplace Mediator in Los Angeles",
  description:
    "L. Therese White is a Culver City-based employment mediator and workplace conflict coach with 30+ years and 1,100+ mediations, working with organizations in Los Angeles and beyond over Zoom.",
  path: "/workplace-mediator-los-angeles",
});

export function LocationDraft() {
  return (
    <DraftShell
      id="location-los-angeles"
      eyebrow="Los Angeles"
      title="Workplace mediator in Los Angeles"
      lede="An employment mediator and workplace conflict coach based in Culver City, working with organizations across Los Angeles and beyond."
      structuredData={{
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        name: contact.name,
        telephone: contact.phone,
        email: contact.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: contact.street,
          addressLocality: contact.city,
          addressRegion: contact.region,
          postalCode: contact.postalCode,
          addressCountry: "US",
        },
        areaServed: [{ "@type": "City", name: "Los Angeles" }, { "@type": "Country", name: "United States" }],
      }}
    >
      <p>
        <Gap q={8}>Which places this page should name, to confirm.</Gap>
      </p>
      <p>
        With 30+ years of experience and over 1,100 mediations, I work with organizations whose conflicts have stopped
        responding to everything else: two valued people who can&apos;t be in the same room, a team taking sides, a
        conflict your internal processes can&apos;t resolve.
      </p>
      <h2>Local panels, remote practice</h2>
      <p>
        I serve on the mediation panel for Los Angeles County Human Resources, as well as the U.S. Postal Service&apos;s
        REDRESS program, the U.S. Equal Employment Opportunity Commission, and the American Arbitration Association (
        <Gap q={11}>other training to list, to confirm</Gap>). I conduct almost all of my work over Zoom, so where your
        people sit doesn&apos;t limit who can help (<Gap q={9}>in person in Los Angeles, to confirm</Gap>).
      </p>
      <h2>Services</h2>
      <ul>
        <li><a href="/services/workplace-mediation/">Workplace mediation</a></li>
        <li><a href="/services/conflict-coaching/">One-on-one conflict coaching</a></li>
        <li><a href="/services/team-facilitation/">Facilitated team discussions</a></li>
        <li><a href="/services/fact-finding-interviews/">Fact-finding interviews</a></li>
        <li><a href="/services/conflict-prevention-workshops/">Prevention and resolution workshops</a></li>
      </ul>
      <h2>Contact</h2>
      <p>
        {contact.street}, {contact.city}, {contact.region} {contact.postalCode}
        <br />
        <a href={contact.phoneHref}>{contact.phone}</a> · <a href={contact.emailHref}>{contact.email}</a>
      </p>
      <DraftCta />
    </DraftShell>
  );
}

/* ---------------- Resources ---------------- */

export const resourcesMetadata: Metadata = pageMetadata({
  title: "Workplace Conflict Resources",
  description:
    "Free tools and guides for leaders facing a workplace conflict: the Workplace Conflict Cost Calculator, a free guide, and plain explanations of mediation, coaching and investigations.",
  path: "/resources",
});

export function ResourcesDraft() {
  return (
    <DraftShell id="resources" eyebrow="Resources" title="Resources" lede="Free tools for the leader holding a conflict that won't go away.">
      <div className="rvd-cards">
        <div className="rvd-card">
          <h3><a href={CALCULATOR}>Workplace Conflict Cost Calculator</a></h3>
          <p>Put a number on what an unresolved conflict is costing you, using your own figures.</p>
        </div>
        <div className="rvd-card">
          <h3><a href="https://book.theresewhite.com">Free guide</a></h3>
          <p>Free and confidential. You&apos;ll get the guide instantly, plus my Field Notes on the first Tuesday of each month.</p>
        </div>
        <div className="rvd-card">
          <h3><a href="/resources/mediation-vs-investigation/">Mediation vs. investigation</a></h3>
          <p>An investigation decides who broke a rule. It doesn&apos;t repair how people work together tomorrow.</p>
        </div>
        <div className="rvd-card">
          <h3><a href="/resources/mediation-vs-coaching/">Mediation vs. coaching</a></h3>
          <p>When two people need to sit down together, and when one of them needs to go first.</p>
        </div>
        <div className="rvd-card">
          <h3><a href="/blog/">Field notes (blog)</a></h3>
          <p>Short notes from the workplace conflicts I&apos;m called into.</p>
        </div>
        <div className="rvd-card">
          <h3><a href="/services-3/">12 questions to ask a mediator</a></h3>
          <p>Run through these before bringing someone in.</p>
        </div>
      </div>
      <DraftCta />
    </DraftShell>
  );
}

export const vsInvestigationMetadata: Metadata = pageMetadata({
  title: "Mediation vs. Workplace Investigation: What Each Can and Can't Do",
  description:
    "A workplace investigation decides whether a rule was broken. Mediation repairs how people work together afterward. When you need one, the other, or both.",
  path: "/resources/mediation-vs-investigation",
});

export function VsInvestigationDraft() {
  return (
    <DraftShell
      id="mediation-vs-investigation"
      eyebrow="Resources"
      title="Mediation vs. investigation"
      lede="An investigation establishes who broke what rule. It never repairs how people work together tomorrow."
    >
      <p>
        A workplace investigation produces a verdict: substantiated or unsubstantiated. That is exactly what it&apos;s for,
        and sometimes you need one. But look at who walks out of it. One person feels humiliated, the other feels
        vindicated, and neither knows how to work alongside the other on Monday.
      </p>
      <h2>What each one is for</h2>
      <div className="rvd-cards">
        <div className="rvd-card">
          <h3>An investigation</h3>
          <ul>
            <li>Decides whether a policy or law was broken.</li>
            <li>Produces findings for the file, and for counsel.</li>
            <li>Ends when the findings are written.</li>
          </ul>
        </div>
        <div className="rvd-card">
          <h3><a href="/services/workplace-mediation/">Mediation</a></h3>
          <ul>
            <li>Repairs a working relationship.</li>
            <li>Ends in a signed agreement: who does what, by when.</li>
            <li>Is followed up until it holds.</li>
          </ul>
        </div>
      </div>
      <h2>When the parties will keep working together</h2>
      <p>
        If the people involved are expected to stay under the same roof, an investigation on its own leaves the hardest
        part undone. Pair it with mediation, or start with mediation where that&apos;s appropriate, so the working
        relationship gets repaired and not just documented. I&apos;ve written about a year of documentation that
        changed nothing in{" "}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- review-only draft; a plain link keeps client code out of it */}
        <a href="/post/11-months-long-paper-trail-nothing-changed/">11 months. Long paper trail. Nothing changed.</a>
      </p>
      <h2>Where my fact-finding fits</h2>
      <p>
        My <a href="/services/fact-finding-interviews/">fact-finding interviews</a> are not an investigation. They
        don&apos;t decide who broke a rule; they help me understand what everyone is really carrying (
        <Gap q={15}>whether you conduct formal investigations, to confirm</Gap>).
      </p>
      <DraftCta />
    </DraftShell>
  );
}

export const vsCoachingMetadata: Metadata = pageMetadata({
  title: "Mediation vs. Conflict Coaching: Which One Does Your Conflict Need?",
  description:
    "Mediation brings two people together to repair a working relationship. Conflict coaching works with one person first. How to tell which your workplace conflict needs.",
  path: "/resources/mediation-vs-coaching",
});

export function VsCoachingDraft() {
  return (
    <DraftShell
      id="mediation-vs-coaching"
      eyebrow="Resources"
      title="Mediation vs. coaching"
      lede="Putting two people in a room before either is ready to hear the other doesn't resolve a conflict. It rehearses it."
    >
      <p>
        &ldquo;Is mediation appropriate, or is coaching enough?&rdquo; is one of the first questions we answer in your
        confidential conflict assessment. Here&apos;s how I think about it.
      </p>
      <h2>Mediation</h2>
      <p>
        <a href="/services/workplace-mediation/">Mediation</a> is the conversation two people have been avoiding, guided,
        and documented in a signed agreement. It&apos;s right when both people need to be part of the repair and both can
        be brought to the table.
      </p>
      <h2>Coaching</h2>
      <p>
        <a href="/services/conflict-coaching/">One-on-one coaching</a> works with one person. It&apos;s right when one
        person&apos;s behavior is driving the conflict, or when someone isn&apos;t ready to sit across from the other yet.
        It&apos;s not about changing them. It&apos;s about helping them want to change themselves.
      </p>
      <h2>Often, both, in order</h2>
      <p>
        Forcing a joint session while emotions are at their peak guarantees defensive posturing. Much of the breakthrough
        work, <Gap q={4}>&ldquo;eighty percent&rdquo;</Gap>, happens in the individual sessions before the joint one. So the
        usual order is individual preparation first, then the mediation, then follow-up coaching in the weeks after.
      </p>
      <DraftCta />
    </DraftShell>
  );
}

/* ---------------- Questions ---------------- */

export const questionsMetadata: Metadata = pageMetadata({
  title: "Questions for Therese",
  description: "Open questions about the draft pages and posts on the review copy.",
  path: "/questions",
});

/**
 * Not a DraftShell: questions are never published, so the page gets no
 * status banner or Approve buttons. It still carries data-review-draft so the
 * production leak guard would catch it.
 */
export function QuestionsPage() {
  return (
    <article className="rvd" data-review-draft="questions">
      <style>{DRAFT_CSS + ".rvd-q:target{background:#fffbe0}"}</style>
      <div className="rvd-wrap">
      <p className="rvd-eyebrow">For Therese</p>
      <h1>Questions for Therese</h1>
      <p className="rvd-lede">
        Every yellow &ldquo;to confirm&rdquo; highlight in the draft pages and posts links to one of these questions.
      </p>
      <p>
        To answer, type in the box under each question, then press <strong>Send answers</strong> at the bottom. You can
        answer some now and the rest later: what you type is kept in this browser until you send it. The green Review tab
        counts how many have an answer, and each draft page can be approved once its questions are answered. Nothing here
        is published; it exists only on this review copy.
      </p>
      <div className="rvd-quote">
        <strong>Most important: Q7, your list of services.</strong> Every service page, and the new menu, depends on it.
      </div>
      {questions.map((q) => (
        <section key={q.n} id={`q${q.n}`} className="rvd-q">
          <h2>
            Q{q.n}. {q.topic}
          </h2>
          <p>{q.question}</p>
          <p className="rvd-meta">
            <em>For {q.who}.</em> For now: {q.forNow}
          </p>
          <p className="rvd-meta">Asked in: {q.askedIn.join("; ")}</p>
        </section>
      ))}
      </div>
    </article>
  );
}
