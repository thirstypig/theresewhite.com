import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { Band, DraftShell, DraftCta, Gap, Pull } from "./draft-shell";
import { contact } from "@/content/site";

/**
 * The Services section, review copy only: an overview at /services/ and one
 * page per service at /services/<slug>/.
 *
 * The five services are the ones Therese's site already names (the "one-trick
 * pony" section and her FAQ answer on services beyond mediation, collected in
 * src/content/site.ts). Wherever possible the pages use her own sentences,
 * and since 2026-12-02 they are written in her voice (James): short lines,
 * a concrete scene first, first person, and her own phrases from the live
 * About page and homepage, laid out in bands like the live pages.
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
      "The conversation two people have been avoiding, guided to a signed agreement, and followed up until it holds.",
    metaTitle: "Workplace Mediation for Employment Conflicts",
    metaDescription:
      "Employment mediation for workplace conflicts between valued people: confidential interviews, a guided conversation, a signed agreement, and follow-up coaching. Over 1,100 mediations.",
    body: (
      <>
        <Band>
          <p>
            You&apos;ve tried the meeting. You&apos;ve tried the warning. Maybe you&apos;ve tried the investigation. And
            two people you can&apos;t afford to lose still can&apos;t be in the same room.
          </p>
          <p>
            Mediation is the conversation they&apos;ve been avoiding, sometimes for months, even years. I don&apos;t
            referee it. I don&apos;t smooth it over. I guide it.
          </p>
        </Band>
        <Band tone="mist">
          <h2>When it&apos;s time to call a mediator</h2>
          <ul>
            <li>Two people you can&apos;t afford to lose can&apos;t work together anymore.</li>
            <li>The rest of the team is taking sides, or checking out.</li>
            <li>Your internal processes, maybe an investigation too, have run their course. Nothing changed.</li>
            <li>Counsel is involved, and you want the working relationship repaired, not just the file closed.</li>
          </ul>
        </Band>
        <Band tone="blue">
          <h2>How it works</h2>
          <ol className="rvd-steps">
            <li>
              <h3>Interviews</h3>
              <p>Confidential, one person at a time. The stated problems are rarely the real ones.</p>
            </li>
            <li>
              <h3>Mediation</h3>
              <p>The hardest part of the process, and where everything changes.</p>
            </li>
            <li>
              <h3>Written agreement</h3>
              <p>Signed. Who does what, by when, and what happens if it slips.</p>
            </li>
            <li>
              <h3>Follow-up</h3>
              <p>
                Coaching and crisis management in the weeks after (<Gap q={6}>how long, to confirm</Gap>).
              </p>
            </li>
          </ol>
          <p>
            <a href="/how-it-works/">See each step in detail</a>
          </p>
        </Band>
        <Band>
          <h2>Why it works when other fixes haven&apos;t</h2>
          <p>
            I&apos;m not an attorney, and I don&apos;t give legal advice. That&apos;s precisely why organizations call me.
            The reason two valued employees can&apos;t be in the same room isn&apos;t legal. It&apos;s ego. Fear.
            Humiliation. Something that happened eighteen months ago that nobody will name out loud.
          </p>
          <p>
            Over 30 years and more than 1,100 mediations, I&apos;ve learned to find that thing and bring it into the room,
            because that&apos;s what&apos;s actually driving the behavior.
          </p>
          <p>
            I serve on mediation panels for the U.S. Postal Service&apos;s REDRESS program, the U.S. Equal Employment
            Opportunity Commission, the American Arbitration Association, and Los Angeles County Human Resources (
            <Gap q={11}>other training to list, to confirm</Gap>).
          </p>
        </Band>
        <Band tone="mist" center>
          <Pull>Conventional mediators go after an agreement. I go after the thing that&apos;s broken between them.</Pull>
        </Band>
        <Band>
          <h2>Not every conflict needs mediation</h2>
          <p>
            Sometimes <a href="/services/conflict-coaching/">one-on-one coaching</a> is enough. Sometimes the dispute is a
            symptom of something the whole team is carrying. Sorting out the{" "}
            <a href="/resources/mediation-vs-coaching/">difference between mediation and coaching</a> is one of the first
            things we do together.
          </p>
        </Band>
      </>
    ),
  },
  {
    id: "service-conflict-coaching",
    slug: "conflict-coaching",
    name: "One-on-one conflict coaching",
    summary:
      "Coaching for the person at the center of the conflict, including the high performer everyone has learned to work around.",
    metaTitle: "One-on-One Conflict Coaching for Leaders and High Performers",
    metaDescription:
      "Confidential one-on-one conflict coaching for the person driving a workplace conflict, including toxic high performers. It's not about changing them; it's about helping them want to change.",
    body: (
      <>
        <Band>
          <p>
            Every team has one. The high performer everyone has learned to work around. Brilliant numbers. Meetings that
            go quiet when they walk in. Good people quietly updating their résumés.
          </p>
          <p>
            Or it&apos;s a new leader who can&apos;t find their footing with the team. Or it&apos;s the work one person
            still has to do after a mediation.
          </p>
          <p>
            Coaching is for the person at the center of it. It&apos;s not about changing them. It&apos;s about helping them
            want to change themselves.
          </p>
        </Band>
        <Band tone="mist">
          <h2>Talent doesn&apos;t excuse toxicity</h2>
          <p>
            This is where most organizations go wrong. They think talent excuses toxicity. So the toxic high performer
            kills morale and drives away the other high performers, the ones you actually wanted to keep.
          </p>
          <p>&ldquo;Prima donnas&rdquo; need a different approach. My coaching is built for them.</p>
        </Band>
        <Band>
          <h2>On its own, or before a mediation</h2>
          <p>
            Sometimes coaching is enough, and nobody has to sit across a table. Other times, it&apos;s what makes a
            mediation possible. Each person gets to say what they couldn&apos;t say in front of the other, and arrives
            at the joint conversation able to hear it.
          </p>
          <p>
            &ldquo;Is mediation appropriate, or is coaching enough?&rdquo; We answer that together in your confidential
            conflict assessment. More in <a href="/resources/mediation-vs-coaching/">mediation vs. coaching</a>.
          </p>
        </Band>
        <Band tone="blue" center>
          <Pull>Agreements are made in a room. They survive, or don&apos;t, back at work.</Pull>
        </Band>
        <Band>
          <h2>After a mediation</h2>
          <p>
            Follow-up coaching in the weeks after a <a href="/services/workplace-mediation/">mediation</a> helps each
            person keep their side of the agreement when the old habits pull.
          </p>
        </Band>
      </>
    ),
  },
  {
    id: "service-team-facilitation",
    slug: "team-facilitation",
    name: "Facilitated team discussions",
    summary:
      "When a conflict between two people turns out to be something the whole team is carrying, the repair happens among all of them.",
    metaTitle: "Facilitated Team Discussions for Teams in Conflict",
    metaDescription:
      "Facilitated team discussions for teams pulled into a conflict: taking sides, checking out, working around each other. Repair happens in the room where the damage happened.",
    body: (
      <>
        <Band>
          <p>
            Sometimes a conflict between two people turns out to be a symptom of something the whole team is carrying. So
            the repair has to happen among all of them, in the room where the damage happened.
          </p>
          <p>
            This isn&apos;t a retreat, and it isn&apos;t a reset. I talk with people individually first. Then I bring
            everyone into a discussion where the hard things can finally be said, and heard.
          </p>
        </Band>
        <Band tone="mist">
          <h2>Signs the whole team is in it</h2>
          <ul>
            <li>People are taking sides, or checking out.</li>
            <li>The meeting happens before the meeting. The real conversation happens after it.</li>
            <li>Work gets routed around people instead of through them.</li>
            <li>A dispute you thought was settled keeps coming back with a different name.</li>
          </ul>
        </Band>
        <Band>
          <h2>Why not a team-building retreat?</h2>
          <p>
            A retreat assumes the team is ready to be in a room together. A facilitated discussion is for a team that
            isn&apos;t, yet. It&apos;s built on what I learn first in{" "}
            <a href="/services/fact-finding-interviews/">confidential interviews</a>.
          </p>
          <p>
            Many two-party disputes are symptoms of larger problems. So my recommendation might combine{" "}
            <a href="/services/workplace-mediation/">mediation</a>, interviews, coaching and team workshops. The fix fits
            the conflict, and you don&apos;t end up with the same dispute wearing a different name.
          </p>
          <p>
            I wrote about what happens when a team is sent off-site before it&apos;s ready:{" "}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- review-only draft; a plain link keeps client code out of a file the production Services page imports */}
            <a href="/post/why-the-team-building-retreat-was-an-absolute-disaster/">
              Why the team-building retreat was an absolute disaster
            </a>
            .
          </p>
        </Band>
      </>
    ),
  },
  {
    id: "service-fact-finding",
    slug: "fact-finding-interviews",
    name: "Fact-finding interviews",
    summary:
      "Confidential one-on-one conversations with the people involved and those affected. Not to build a case, but to understand what everyone is really carrying.",
    metaTitle: "Confidential Fact-Finding Interviews for Workplace Conflict",
    metaDescription:
      "Confidential one-on-one fact-finding interviews with the people in a workplace conflict and those affected by it. Not to build a case, but to understand what's really going on.",
    body: (
      <>
        <Band>
          <p>
            I sit down with each person one-on-one, the way I&apos;d sit down with you over coffee. Warm, but fiercely
            precise about what&apos;s really going on.
          </p>
          <p>
            Sometimes that&apos;s just the two people in the conflict. Sometimes it&apos;s others who are affected too.
            Either way, it&apos;s not to build a case. It&apos;s to understand what everyone is really carrying.
          </p>
        </Band>
        <Band tone="blue" center>
          <Pull>The stated problems are rarely the real ones.</Pull>
        </Band>
        <Band>
          <h2>What the interviews tell us</h2>
          <p>
            What kind of conflict this really is. A two-person dispute? A team carrying something larger? Something that
            needs another kind of help altogether?
          </p>
          <p>
            The answer decides the next step: <a href="/services/workplace-mediation/">mediation</a>,{" "}
            <a href="/services/conflict-coaching/">coaching</a>, a{" "}
            <a href="/services/team-facilitation/">facilitated team discussion</a>, or some combination.
          </p>
        </Band>
        <Band tone="mist">
          <h2>What they are not</h2>
          <p>
            They are not an investigation. Nobody is found responsible, and nobody gets a verdict.{" "}
            <Gap q={15}>Whether you ever conduct formal investigations, to confirm.</Gap>
          </p>
          <p>
            If your situation needs a formal finding, that&apos;s a job for an investigator, and I can work alongside one.
            See <a href="/resources/mediation-vs-investigation/">mediation vs. investigation</a>.
          </p>
        </Band>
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
        <Band>
          <p>
            Every conflict that lands on your desk started somewhere smaller. A comment in a meeting. A decision nobody
            explained. A manager who hoped it would blow over.
          </p>
          <p>
            Workshops give managers the tools to catch it there. Then you hold them accountable by making conflict
            resolution part of their performance reviews.
          </p>
        </Band>
        <Band tone="mist">
          <h2>From firefighting to early warning</h2>
          <p>
            Want to show leadership you&apos;re handling conflict strategically? Catch it before it becomes a crisis.
            Early warning. Early de-escalation. So you stop spending your weeks putting out fires.
          </p>
        </Band>
        <Band>
          <h2>What a workshop looks like</h2>
          <p>
            <Gap q={14}>Length, size, format and who attends, to confirm.</Gap>
          </p>
          <p>
            Workshops work best alongside everything else. When a conflict is already past what a manager can handle,{" "}
            <a href="/services/workplace-mediation/">mediation</a> or{" "}
            <a href="/services/conflict-coaching/">coaching</a> comes first.
          </p>
        </Band>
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
      <Band tone="mist">
        <p>
          <a href="/services/">See all services</a>
        </p>
      </Band>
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
      lede="When both people are too important to lose."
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
      <Band>
        <p>
          Don&apos;t think of me as an emergency room doctor. The kind who shows up after the damage is done, patches you
          up, and sends you home hoping it won&apos;t happen again.
        </p>
        <p>I work across every stage of a conflict. Before it starts. While it&apos;s burning. And after it&apos;s settled.</p>
      </Band>
      <Band tone="mist">
        <h2>What I do</h2>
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
        <p style={{ marginTop: 24 }}>
          <Gap q={7}>Is this the full list of services? To confirm.</Gap>
        </p>
      </Band>
      <Band tone="blue" center>
        <Pull>Many mediators have only mediation in the toolbelt.</Pull>
      </Band>
      <Band>
        <h2>More than a one-trick pony</h2>
        <p>
          So don&apos;t be surprised if I recommend more than one thing. Many two-party disputes are symptoms of larger
          problems. Instead of a one-size-fits-all mediation, my recommendation might combine mediation, broader interviews,
          one-on-one coaching and team workshops.
        </p>
        <p>The fix fits the conflict.</p>
      </Band>
      <Band tone="mist">
        <h2>Where, and how quickly</h2>
        <p>
          I do almost all of my work over Zoom, so I can work with your organization wherever it is (
          <Gap q={8}>places to name, to confirm</Gap>). For urgent situations, I offer{" "}
          <Gap q={16}>same-day strategy calls</Gap>.
        </p>
        <p>
          Simple conflicts often resolve within one to two weeks. Complex cases with deep relationship damage take longer.
          Either way, you should see things calm down as soon as we begin.
        </p>
        <p>
          Your proposal is built for your situation, and you approve every step before we start (
          <Gap q={10}>whether to mention price, to confirm</Gap>). <a href="/how-it-works/">See how it works</a>.
        </p>
      </Band>
      <DraftCta />
    </DraftShell>
  );
}
