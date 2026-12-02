import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { DraftShell, DraftCta, Gap } from "./draft-shell";
import { contact } from "@/content/site";

/**
 * The Services section, review copy only: an overview at /services/ and one
 * page per service at /services/<slug>/.
 *
 * The five services are the ones Therese's site already names (the "one-trick
 * pony" section and her FAQ answer on services beyond mediation, collected in
 * src/content/site.ts). Wherever possible the pages use her own sentences.
 * Anything new is either general explanation in her voice, with no new facts,
 * or a yellow "to confirm" highlight linking to a question on /questions/.
 * Question 7 asks whether the list is complete.
 */

export type ServicePage = {
  id: string;
  slug: string;
  name: string;
  /** One sentence for the overview card and the meta description. */
  summary: string;
  metaTitle: string;
  metaDescription: string;
  body: React.ReactNode;
};

const providerJson = {
  "@type": "ProfessionalService",
  name: contact.name,
  telephone: contact.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: contact.city,
    addressRegion: contact.region,
    postalCode: contact.postalCode,
    addressCountry: "US",
  },
};

function serviceJson(s: ServicePage) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.summary,
    serviceType: s.name,
    provider: providerJson,
    areaServed: "US",
  };
}

export const SERVICE_PAGES: ServicePage[] = [
  {
    id: "service-workplace-mediation",
    slug: "workplace-mediation",
    name: "Workplace mediation",
    summary:
      "The conversation two people have been avoiding, guided to a signed written agreement and followed up until it holds.",
    metaTitle: "Workplace Mediation for Employment Conflicts",
    metaDescription:
      "Employment mediation for workplace conflicts between valued people: confidential interviews, a guided conversation, a signed agreement, and follow-up coaching. Over 1,100 mediations.",
    body: (
      <>
        <p>
          Mediation is the conversation the parties have been avoiding, sometimes for months, even years. I don&apos;t
          referee it and I don&apos;t smooth it over. I guide it. Transformative in both style and outcome, and documented
          in a signed agreement.
        </p>
        <h2>When mediation is the right call</h2>
        <ul>
          <li>Two people you can&apos;t afford to lose can&apos;t work together anymore.</li>
          <li>Other team members are taking sides, or checking out.</li>
          <li>Your internal processes, and maybe an investigation, have run their course and nothing has changed.</li>
          <li>Counsel is involved, and you want the working relationship repaired, not just the file closed.</li>
        </ul>
        <h2>How it works</h2>
        <p>
          It starts with confidential one-on-one interviews, so I understand what everyone is really carrying. The
          stated problems are rarely the real ones. Then comes the mediation itself, the hardest part of the process
          and where everything changes. Every successful resolution is documented in a signed agreement: who does what,
          by when, and what happens if it slips. Afterward I stay close, with follow-up coaching and crisis management
          in the weeks after (<Gap q={6}>how long, to confirm</Gap>). See{" "}
          <a href="/how-it-works/">how it works</a> for each step.
        </p>
        <h2>Why it works when other fixes haven&apos;t</h2>
        <p>
          With 30+ years of experience and over 1,100 mediations, I&apos;ve become expert at uncovering and unpacking the
          hidden emotional issues that drive irrational, difficult, and sometimes explosive behavior. I&apos;m not an
          attorney, and I don&apos;t give legal advice. That&apos;s precisely why organizations call me: the reason two
          valued employees can&apos;t be in the same room isn&apos;t legal. It&apos;s ego, fear, humiliation, and
          something that happened eighteen months ago that nobody will name out loud.
        </p>
        <p>
          I serve on mediation panels for the U.S. Postal Service&apos;s REDRESS program, the U.S. Equal Employment
          Opportunity Commission, the American Arbitration Association, and Los Angeles County Human Resources{" "}
          (<Gap q={11}>other training to list, to confirm</Gap>).
        </p>
        <p>
          Not every conflict needs mediation. Sometimes <a href="/services/conflict-coaching/">one-on-one coaching</a>{" "}
          is enough, or the dispute is a symptom of something the whole team is carrying. The{" "}
          <a href="/resources/mediation-vs-coaching/">difference between mediation and coaching</a> is one of the first
          things we sort out together.
        </p>
      </>
    ),
  },
  {
    id: "service-conflict-coaching",
    slug: "conflict-coaching",
    name: "One-on-one conflict coaching",
    summary:
      "Coaching for the person whose behavior is driving the conflict, including the high performer everyone is afraid to confront.",
    metaTitle: "One-on-One Conflict Coaching for Leaders and High Performers",
    metaDescription:
      "Confidential one-on-one conflict coaching for the person driving a workplace conflict, including toxic high performers. It's not about changing them; it's about helping them want to change.",
    body: (
      <>
        <p>
          One-on-one coaching is for individuals whose behavior is driving the conflict, including the toxic high
          performers everyone is afraid to confront. It&apos;s not about changing them. It&apos;s about helping them
          want to change themselves.
        </p>
        <h2>The high performer everyone tiptoes around</h2>
        <p>
          This is where most organizations go wrong. They think talent excuses toxicity, so toxic high performers kill
          morale and drive away other high performers. My coaching understands that &ldquo;prima donnas&rdquo; require
          a different approach.
        </p>
        <h2>Coaching on its own, or before a mediation</h2>
        <p>
          Sometimes coaching is enough, and nobody needs to sit across a table. Other times it&apos;s the preparation
          that makes a mediation possible: each person gets to say what they couldn&apos;t say in front of the other,
          and arrives at the joint conversation able to hear it. &ldquo;Is mediation appropriate, or is coaching
          enough?&rdquo; is one of the questions we answer in your{" "}
          <a href="/contact/">confidential conflict assessment</a>. More on that in{" "}
          <a href="/resources/mediation-vs-coaching/">mediation vs. coaching</a>.
        </p>
        <h2>After a mediation</h2>
        <p>
          Agreements are made in a room. They survive, or don&apos;t, back at work. Follow-up coaching in the weeks
          after a <a href="/services/workplace-mediation/">mediation</a> helps each person keep their side of it when the
          old habits pull.
        </p>
      </>
    ),
  },
  {
    id: "service-team-facilitation",
    slug: "team-facilitation",
    name: "Facilitated team discussions",
    summary:
      "When a two-person dispute turns out to be a symptom of something the whole team is carrying, the repair happens in the room where the damage happened.",
    metaTitle: "Facilitated Team Discussions for Teams in Conflict",
    metaDescription:
      "Facilitated team discussions for teams pulled into a conflict: taking sides, checking out, working around each other. Repair happens in the room where the damage happened.",
    body: (
      <>
        <p>
          When a two-party dispute turns out to be a symptom of something the whole team is carrying, the repair has to
          happen in the room where the damage happened.
        </p>
        <h2>Signs the whole team is involved</h2>
        <ul>
          <li>Team members are taking sides, or checking out.</li>
          <li>Meetings happen before the meeting, and the real conversation happens after it.</li>
          <li>People route work around each other instead of through each other.</li>
          <li>A resolved dispute keeps coming back with a different name.</li>
        </ul>
        <h2>Not a team-building retreat</h2>
        <p>
          A retreat assumes the team is ready to be in a room together. A facilitated discussion is for a team that
          isn&apos;t yet, and it&apos;s built on what I learn first in{" "}
          <a href="/services/fact-finding-interviews/">confidential interviews</a>. Many two-party disputes are symptoms
          of larger, systemic problems. My recommendation might combine{" "}
          <a href="/services/workplace-mediation/">mediation</a>, fact-finding interviews, one-on-one coaching, and team
          workshops, so the fix fits the conflict and you don&apos;t end up with the same dispute wearing a different
          name.
        </p>
        <p>
          I&apos;ve written about what happens when a team is sent off-site before it&apos;s ready in{" "}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- review-only draft; a plain link keeps client code out of a file the production Services page imports */}
          <a href="/post/why-the-team-building-retreat-was-an-absolute-disaster/">
            Why the team-building retreat was an absolute disaster
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "service-fact-finding",
    slug: "fact-finding-interviews",
    name: "Fact-finding interviews",
    summary:
      "Confidential one-on-one conversations with the parties and others affected, not to build a case but to understand what everyone is really carrying.",
    metaTitle: "Confidential Fact-Finding Interviews for Workplace Conflict",
    metaDescription:
      "Confidential one-on-one fact-finding interviews with the people in a workplace conflict and those affected by it. Not to build a case, but to understand what's really going on.",
    body: (
      <>
        <p>
          Fact-finding interviews are confidential one-on-one conversations with the parties and others affected. Not to
          build a case, but to understand what everyone is really carrying. The stated problems are rarely the real
          ones.
        </p>
        <h2>What the interviews are for</h2>
        <p>
          They tell me, and then you, what kind of conflict this really is: a two-person dispute, a team carrying
          something larger, or a situation that needs another kind of help altogether. They shape whether the next step
          is <a href="/services/workplace-mediation/">mediation</a>,{" "}
          <a href="/services/conflict-coaching/">coaching</a>, a{" "}
          <a href="/services/team-facilitation/">facilitated team discussion</a>, or some combination.
        </p>
        <h2>What they are not</h2>
        <p>
          They are not an investigation. They don&apos;t decide who broke a rule, and nobody is found responsible.{" "}
          <Gap q={15}>Whether you ever conduct formal investigations, to confirm.</Gap> If your situation needs a formal
          finding, that&apos;s a job for an investigator, and I can work alongside one. See{" "}
          <a href="/resources/mediation-vs-investigation/">mediation vs. investigation</a>.
        </p>
      </>
    ),
  },
  {
    id: "service-workshops",
    slug: "conflict-prevention-workshops",
    name: "Prevention and resolution workshops",
    summary:
      "Tools and training for managers, so team conflicts stop landing on your desk, with accountability built into their performance reviews.",
    metaTitle: "Conflict Prevention and Resolution Workshops for Managers",
    metaDescription:
      "Conflict prevention and resolution workshops that give managers the tools to handle team conflicts early, so they stop landing on HR's desk.",
    body: (
      <>
        <p>
          Give managers tools and training so team conflicts stop landing on your desk, then hold them accountable by
          making conflict resolution part of their performance reviews.
        </p>
        <h2>From firefighting to early warning</h2>
        <p>
          The way to show leadership you&apos;re handling conflict strategically is to catch it before it becomes a
          crisis: early warning, and early de-escalation, so you&apos;re not spending your weeks firefighting.
          Workshops are how managers learn to do that themselves.
        </p>
        <h2>What a workshop looks like</h2>
        <p>
          <Gap q={14}>Length, size, format and who attends, to confirm.</Gap>
        </p>
        <p>
          Workshops work best alongside the rest: when a conflict is already past what a manager can handle,{" "}
          <a href="/services/workplace-mediation/">mediation</a> or{" "}
          <a href="/services/conflict-coaching/">coaching</a> comes first.
        </p>
      </>
    ),
  },
];

export function servicePageMetadata(s: ServicePage): Metadata {
  return pageMetadata({ title: s.metaTitle, description: s.metaDescription, path: `/services/${s.slug}` });
}

export function ServiceDraftPage({ service }: { service: ServicePage }) {
  return (
    <DraftShell id={service.id} eyebrow="Services" title={service.name} lede={service.summary} structuredData={serviceJson(service)}>
      {service.body}
      <p>
        <a href="/services/">All services</a>
      </p>
      <DraftCta />
    </DraftShell>
  );
}

/** Passed to pageMetadata() by src/app/(site)/services/page.tsx in the review build. */
export const servicesOverviewMeta = {
  title: "Workplace Conflict Resolution Services",
  description:
    "Workplace mediation, one-on-one conflict coaching, facilitated team discussions, confidential fact-finding interviews, and prevention workshops, matched to the conflict rather than sold as a package.",
  path: "/services",
};

export function ServicesOverviewDraft() {
  return (
    <DraftShell
      id="services"
      eyebrow="Services"
      title="Workplace conflict resolution services"
      lede="The fix fits the conflict."
      structuredData={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: SERVICE_PAGES.map((s, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: s.name,
          url: `/services/${s.slug}/`,
        })),
      }}
    >
      <p>
        Don&apos;t think of me like an emergency room doctor who only shows up after the damage is done, patches you up,
        and sends you home hoping it won&apos;t happen again. I offer interrelated services covering all stages of
        treatment.
      </p>
      <div className="rvd-cards">
        {SERVICE_PAGES.map((s) => (
          <div className="rvd-card" key={s.id}>
            <h3>
              <a href={`/services/${s.slug}/`}>{s.name}</a>
            </h3>
            <p>{s.summary}</p>
          </div>
        ))}
      </div>
      <p>
        <Gap q={7}>Is this the full list of services? To confirm.</Gap>
      </p>
      <h2>More than a one-trick pony</h2>
      <p>
        Many mediators have only mediation in the toolbelt, so don&apos;t be surprised if I recommend a
        multi-dimensional approach. Many two-party disputes are symptoms of larger, systemic problems. My recommendation
        might combine mediation, broader fact-finding interviews, one-on-one coaching, and team workshops instead of a
        one-size-fits-all mediation.
      </p>
      <h2>Where and how quickly</h2>
      <p>
        I conduct almost all of my work over Zoom, so I can work with your organization wherever it is (
        <Gap q={8}>places to name, to confirm</Gap>). For urgent situations I offer{" "}
        <Gap q={16}>same-day strategy calls</Gap>. Simple conflicts often resolve within one to two weeks; complex cases
        involving deep relationship damage usually take longer. In either case, you should see immediate de-escalation
        once the process begins.
      </p>
      <p>
        Your proposal will be customized to your situation, and you&apos;ll approve every step before we begin (
        <Gap q={10}>whether to mention price, to confirm</Gap>). <a href="/how-it-works/">See how it works</a>.
      </p>
      <DraftCta />
    </DraftShell>
  );
}
