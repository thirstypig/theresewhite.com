import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { contact } from "@/content/site";
import { Band, DraftShell, DraftCta, Gap, Pull } from "./draft-shell";
import { DRAFT_CSS } from "./draft-styles";
import { SOMETHING_ELSE, questions } from "./questions";

/**
 * Review-only draft pages for white.pasadenaworks.com, beyond the Services
 * section (src/review/services.tsx). Each is published by a thin
 * page.review.tsx under src/app/(site)/, which exists only in the review
 * build. Copy rules: Therese's own sentences where they exist, general
 * explanation in her voice with no new facts, and a yellow "to confirm"
 * highlight (<Gap>) for anything she hasn't said. Since 2026-12-02 (James):
 * written in her voice (short lines, a concrete moment first, first person,
 * her own phrases) and laid out in bands like the live pages.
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
      <Band>
        <h2>First, your confidential conflict assessment</h2>
        <p>
          We talk through your situation in depth. It&apos;s real work. No sales pitch. No pressure. In 30 to 45 minutes,
          we&apos;ll answer:
        </p>
        <ul>
          <li>What&apos;s the least disruptive, lowest-risk path?</li>
          <li>Is mediation appropriate, or is coaching enough?</li>
          <li>Who else needs to be involved, and who shouldn&apos;t be?</li>
          <li>What&apos;s the best way to get the parties to the table?</li>
          <li>What will my proposal include?</li>
        </ul>
        <p>
          At the end, we brainstorm next steps. They may or may not include me, and that&apos;s perfectly fine. If someone
          else is a better fit, I&apos;ll gladly refer you. Your proposal is built for your situation, and you approve
          every step before we begin (<Gap q={10}>price, to confirm</Gap>).
        </p>
      </Band>
      <Band tone="blue">
        <h2>Then, four steps</h2>
        <ol className="rvd-steps">
          <li>
            <h3>Interviews</h3>
            <p>
              Confidential one-on-one conversations with the two people involved, and maybe others who are affected. Not
              to build a case. To understand what everyone is really carrying.{" "}
              <a href="/services/fact-finding-interviews/">More on interviews</a>
            </p>
          </li>
          <li>
            <h3>Mediation</h3>
            <p>
              The conversation they&apos;ve been avoiding, sometimes for years. I don&apos;t referee it. I don&apos;t
              smooth it over. I guide it. <a href="/services/workplace-mediation/">More on mediation</a>
            </p>
          </li>
          <li>
            <h3>Written agreement</h3>
            <p>
              Who does what. By when. What happens if it slips. Not a legal document, and not vague intentions. A mutual
              commitment, signed.
            </p>
          </li>
          <li>
            <h3>Follow-up</h3>
            <p>
              Coaching and crisis management in the weeks after (<Gap q={6}>how long, to confirm</Gap>), so the agreement
              holds back at work.
            </p>
          </li>
        </ol>
      </Band>
      <Band center>
        <Pull>I can&apos;t guarantee 100% success. No honest mediator can. I can guarantee I won&apos;t disappear once the dust settles.</Pull>
      </Band>
      <Band tone="mist">
        <h2>How long it takes</h2>
        <p>
          For urgent situations, I offer <Gap q={16}>same-day strategy calls</Gap>. Simple conflicts often resolve within
          one to two weeks. Complex cases, with deep relationship damage and bystanders caught in the middle, take longer.
          Either way, things should start to calm down as soon as we begin.
        </p>
        <p>
          I do almost all of my work over Zoom (<Gap q={9}>in person, to confirm</Gap>).
        </p>
        <h2>How I measure success</h2>
        <p>Three things.</p>
        <ul>
          <li>
            <strong>Resolution:</strong> a written agreement, signed.
          </li>
          <li>
            <strong>Repair:</strong> a professional working relationship, restored.
          </li>
          <li>
            <strong>Durability:</strong> no repeat conflict within 12 months.
          </li>
        </ul>
      </Band>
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
      <Band>
        <p>
          <Gap q={12}>Are these the right three readers? To confirm.</Gap>{" "}
          <Gap q={13}>Industries to name, to confirm.</Gap>
        </p>
        <h2 id="hr-leaders">HR leaders</h2>
        <p>
          You&apos;re good at your job. But when a conflict involves deep emotional wounds, or firmly held values and
          beliefs, do-it-yourself fixes often make it worse.
        </p>
        <p>
          And however fair you are, you&apos;re not neutral. You report up the same chain as everyone in the dispute. They
          know it.
        </p>
        <p>
          An outside mediator takes the conflict off your desk without taking it out of your hands. You stay informed. The
          parties get someone with no stake in the outcome. And your managers can learn to catch the next one early, in{" "}
          <a href="/services/conflict-prevention-workshops/">prevention workshops</a>.
        </p>
      </Band>
      <Band tone="mist">
        <h2 id="general-counsel">General counsel and in-house legal</h2>
        <p>
          Your conflict has a legal side. That&apos;s why you&apos;re involved. But the reason two valued employees
          can&apos;t be in the same room isn&apos;t legal.
        </p>
        <p>
          I&apos;m not an attorney, and I don&apos;t give legal advice. But 30-plus years in employment mediation means I
          know when legal lines are being crossed. Getting to the root cause early usually keeps a conflict out of
          litigation, and I work alongside in-house counsel when needed.
        </p>
        <p>
          A settlement closes the exposure. <a href="/services/workplace-mediation/">Mediation</a> repairs the working
          relationship, so the same dispute doesn&apos;t come back next year with different names.
        </p>
      </Band>
      <Band tone="blue" center>
        <Pull>Your job is to grow the business, not run a part-time mediation practice.</Pull>
      </Band>
      <Band>
        <h2 id="executives">Executives and business owners</h2>
        <p>
          Every hour you spend wrestling with entrenched workplace drama is an hour you aren&apos;t spending on strategy,
          new ideas, or clients.
        </p>
        <p>
          Two people you can&apos;t afford to lose? A top performer everyone is afraid to confront? That&apos;s the work I
          do. My <a href={CALCULATOR}>Workplace Conflict Cost Calculator</a> puts a number on what it&apos;s costing you
          right now.
        </p>
      </Band>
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
      <Band>
        <p>
          <Gap q={8}>Which places this page should name, to confirm.</Gap>
        </p>
        <p>
          I&apos;ve been guiding difficult workplace conversations from Los Angeles since 1992. More than 1,100
          mediations. Most of them emotionally charged, where termination or legal threats were real.
        </p>
        <p>
          The organizations that call me have tried everything else. Two valued people who can&apos;t be in the same
          room. A team taking sides. A conflict their internal processes couldn&apos;t touch.
        </p>
      </Band>
      <Band tone="mist">
        <h2>Local panels, anywhere over Zoom</h2>
        <p>
          I serve on the mediation panel for Los Angeles County Human Resources, as well as the U.S. Postal Service&apos;s
          REDRESS program, the U.S. Equal Employment Opportunity Commission, and the American Arbitration Association (
          <Gap q={11}>other training to list, to confirm</Gap>).
        </p>
        <p>
          I do almost all of my work over Zoom, so where your people sit doesn&apos;t limit who can help (
          <Gap q={9}>in person in Los Angeles, to confirm</Gap>).
        </p>
      </Band>
      <Band>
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
      </Band>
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
      <Band>
        <h2>Start here</h2>
        <div className="rvd-cards">
          <div className="rvd-card">
            <h3><a href={CALCULATOR}>Workplace Conflict Cost Calculator</a></h3>
            <p>What is this conflict costing you? Put a number on it, using your own figures.</p>
          </div>
          <div className="rvd-card">
            <h3><a href="https://book.theresewhite.com">Free guide</a></h3>
            <p>Free and confidential. The guide arrives instantly, plus my Field Notes on the first Tuesday of each month.</p>
          </div>
          <div className="rvd-card">
            <h3><a href="/services-3/">12 questions to ask a mediator</a></h3>
            <p>Run through these before you bring anyone in. Including me.</p>
          </div>
        </div>
      </Band>
      <Band tone="mist">
        <h2>Which kind of help?</h2>
        <div className="rvd-cards">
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
        </div>
      </Band>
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
      <Band>
        <p>
          The investigation ended. And nothing changed.
        </p>
        <p>
          An investigation produces a verdict: substantiated, or unsubstantiated. That&apos;s exactly what it&apos;s for,
          and sometimes you need one. But look at who walks out. One person feels humiliated. The other feels vindicated.
          Neither knows how to work alongside the other on Monday.
        </p>
      </Band>
      <Band tone="mist">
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
      </Band>
      <Band tone="blue" center>
        <Pull>A file proves you were paying attention. But it can&apos;t repair a broken relationship.</Pull>
      </Band>
      <Band>
        <h2>When they&apos;ll keep working together</h2>
        <p>
          If the people involved will stay under the same roof, an investigation on its own leaves the hardest part undone.
          Pair it with mediation. Or, where it&apos;s appropriate, start with mediation. Then the working relationship gets
          repaired, not just documented.
        </p>
        <p>
          I wrote about a year of documentation that changed nothing in{" "}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- review-only draft; a plain link keeps client code out of it */}
          <a href="/post/11-months-long-paper-trail-nothing-changed/">11 months. Long paper trail. Nothing changed.</a>
        </p>
        <h2>Where my interviews fit</h2>
        <p>
          My <a href="/services/fact-finding-interviews/">fact-finding interviews</a> are not an investigation. They
          don&apos;t decide who broke a rule. They help me understand what everyone is really carrying (
          <Gap q={15}>whether you conduct formal investigations, to confirm</Gap>).
        </p>
      </Band>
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
      <Band>
        <p>
          &ldquo;Is mediation appropriate, or is coaching enough?&rdquo; It&apos;s one of the first questions we answer in
          your confidential conflict assessment. Here&apos;s how I think about it.
        </p>
      </Band>
      <Band tone="mist">
        <div className="rvd-cards">
          <div className="rvd-card">
            <h3><a href="/services/workplace-mediation/">Mediation</a></h3>
            <p>
              The conversation two people have been avoiding, guided, and written down in a signed agreement. Right when
              both people need to be part of the repair, and both can be brought to the table.
            </p>
          </div>
          <div className="rvd-card">
            <h3><a href="/services/conflict-coaching/">Coaching</a></h3>
            <p>
              One person at a time. Right when one person&apos;s behavior is driving the conflict, or someone isn&apos;t
              ready to sit across from the other yet. It&apos;s not about changing them. It&apos;s about helping them want
              to change themselves.
            </p>
          </div>
        </div>
      </Band>
      <Band tone="blue" center>
        <Pull>Emotions aren&apos;t blocking the resolution. They&apos;re the roadmap to it.</Pull>
      </Band>
      <Band>
        <h2>Often, both, in order</h2>
        <p>
          Force a joint session while emotions are at their peak, and you get defensive posturing. Guaranteed.
        </p>
        <p>
          Much of the breakthrough work, <Gap q={4}>&ldquo;eighty percent&rdquo;</Gap>, happens in the individual sessions
          before anyone sits at the same table. So the usual order is: individual preparation first. Then the mediation.
          Then follow-up coaching in the weeks after.
        </p>
      </Band>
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
      <header className="rvd-hero">
        <div className="rvd-wrap">
          <p className="rvd-eyebrow">For Therese</p>
          <h1>Questions for Therese</h1>
          <p className="rvd-lede">
            Every yellow &ldquo;to confirm&rdquo; highlight in the draft pages and posts links to one of these questions.
          </p>
        </div>
      </header>
      <section className="rvd-band rvd-white">
      <div className="rvd-wrap">
      <p>
        To answer, tick a choice under each question, then press <strong>Send answers</strong> at the bottom. Choices
        marked <strong>Suggested</strong> are only suggestions, based on what your site already says; nothing is ticked
        for you. Add your own words in the box under any question, and you must if you pick &ldquo;Something
        else.&rdquo; You can answer some now and the rest later: what you pick and type is kept in this browser until you
        send it. The green Review tab
        counts how many have an answer, and each draft page can be approved once its questions are answered. Nothing here
        is published; it exists only on this review copy.
      </p>
      <div className="rvd-quote">
        <strong>Most important: Q7, your list of services.</strong> Every service page, and the new menu, depends on it.
      </div>
      {questions.map((q) => (
        <section key={q.n} id={`q${q.n}`} className="rvd-q" data-hint={q.hint}>
          <h2>
            Q{q.n}. {q.topic}
          </h2>
          <p>{q.question}</p>
          <p className="rvd-meta">
            <em>For {q.who}.</em> For now: {q.forNow}
          </p>
          <p className="rvd-meta">Asked in: {q.askedIn.join("; ")}</p>
          {/* Read and sent by review/program/approvals.js, which adds the box for her own words. */}
          <fieldset className="rvq-choices" data-many={q.choices.many ? "" : undefined}>
            <legend>{q.choices.many ? "Tick all that apply" : "Pick one"}</legend>
            {[...q.choices.options, { label: SOMETHING_ELSE }].map((c, i) => (
              <label key={i} className="rvq-choice">
                <input
                  type={q.choices.many ? "checkbox" : "radio"}
                  name={`q${q.n}-choice`}
                  value={c.label}
                  data-alone={"alone" in c && c.alone ? "" : undefined}
                  data-else={c.label === SOMETHING_ELSE ? "" : undefined}
                />
                <span>{c.label}</span>
                {"suggested" in c && c.suggested ? <span className="rvq-suggested">Suggested</span> : null}
              </label>
            ))}
          </fieldset>
        </section>
      ))}
      </div>
      </section>
    </article>
  );
}
