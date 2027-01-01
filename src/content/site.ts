/**
 * Single source of truth for all site copy.
 *
 * Migrated verbatim from the live Wix site (crawled 4 Aug 2026) so the rebuild
 * is a like-for-like replacement. Edit copy here, never in components.
 */

export const contact = {
  name: "L. Therese White",
  roles: ["Employment Mediator", "Workplace Conflict Coach"],
  phone: "(323) 291-4813",
  phoneHref: "tel:+13232914813",
  email: "Therese@ThereseWhite.com",
  emailHref: "mailto:Therese@ThereseWhite.com",
  street: "10736 Jefferson Blvd., #363",
  city: "Culver City",
  region: "CA",
  postalCode: "90230",
  country: "USA",
} as const;

export const nav = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Process", href: "/process" },
  { label: "Endorsements", href: "/endorsements" },
  { label: "FAQ", href: "/faq" },
] as const;

export const legalNav = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of use", href: "/terms" },
] as const;

export const cta = {
  label: "Schedule your confidential conflict assessment",
  short: "Schedule an assessment",
  href: "/contact",
} as const;

/** The homepage video — her AI avatar delivering the positioning. */
export const video = {
  id: "6DDxPMJ6L-Q",
  url: "https://youtu.be/6DDxPMJ6L-Q",
  title: "L. Therese White — what to know before we talk",
  disclosure:
    "Full disclosure: yes, it's my AI avatar. But the voice, the words, and the 30+ years of experience behind them are all me.",
} as const;

export const hero = {
  eyebrow: "30+ years experience",
  positions: [
    "Two valued teammates who can't be in the same room.",
    "Other teammates taking sides — or checking out.",
    "A conflict your internal processes can't resolve.",
  ],
  resolution: "I enable the conversation that resolves it.",
  resolutionTail: "Then I stay until it holds.",
  question:
    "Is an unresolved, emotion-driven conflict costing you good people, productivity, and legal exposure?",
} as const;

export const proof = [
  { figure: "30+", label: "Years experience" },
  { figure: "1,100+", label: "Mediations" },
] as const;

/**
 * Read off the logo images on the live Wix homepage, which carried no alt text
 * — the filenames were all "Screenshot 2025-09-19 at 9.35.28 PM.png".
 *
 * Set as text rather than logos: the source images are low-resolution Wix
 * screenshots, and reproducing federal seals and trademarks needs the real
 * assets and usually permission. Names alone still carry the credential.
 *
 * The EEOC and Kenneth Cloke logos were cropped in Wix's rendering and so were
 * read with less certainty; Therese confirmed both on 2026-08-04.
 */
export const credentials = {
  title: "Panels and affiliations",
  panels: [
    {
      name: "U.S. Postal Service — REDRESS Program",
      logo: "/logos/usps.png",
    },
    {
      name: "U.S. Equal Employment Opportunity Commission",
      logo: "/logos/eeoc.png",
    },
    {
      name: "American Arbitration Association / ICDR — Panel Member",
      logo: "/logos/aaa.png",
    },
    {
      name: "Los Angeles County Human Resources",
      logo: "/logos/lacounty.png",
    },
  ],
  affiliations: [
    {
      name: "Loyola Law School, Loyola Marymount University",
      logo: "/logos/loyola.png",
    },
    {
      name: "Center for Conflict Resolution — co-trainer with Kenneth Cloke",
      logo: "/logos/cloke.png",
    },
    {
      name: "Dynamic Team Solutions",
      logo: "/logos/dts.png",
    },
  ],
} as const;

export const portrait = {
  src: "/therese-white.webp",
  width: 749,
  height: 900,
  alt: "L. Therese White",
} as const;

/**
 * Her logo from the live Wix site: the script name over a blue brush stroke,
 * with "Employment Mediator / Workplace Conflict Coach" beneath.
 *
 * Downloaded from Wix at full size (2854 x 1242, 1.1 MB) and saved at 560
 * pixels wide, twice the largest size it is shown at, as WebP (22 KB). The
 * full-size file is no sharper: the script name was enlarged from a small
 * original and is soft at any size above this.
 */
export const logo = {
  src: "/brand/therese-white-logo.webp",
  width: 560,
  height: 243,
  alt: "L. Therese White, Employment Mediator, Workplace Conflict Coach",
} as const;

/**
 * The live Wix site's menu and footer, for calculator.theresewhite.com, which
 * sits beside that site until the cutover and should look like part of it.
 *
 * Read off https://www.theresewhite.com on 2026-10-16, and kept exactly as
 * the live site writes them — including "323-291-4813" and "Blvd," without
 * the period — rather than in this site's own formatting. Every link goes to
 * the live page of that name, so it stays right as long as Wix is serving;
 * replace this with the main site's own nav and footer at cutover.
 *
 * The menu was checked again on 2026-10-22: the live site no longer shows
 * Case Studies, so neither does this one.
 */
export const liveSite = {
  home: "https://www.theresewhite.com",
  nav: [
    { label: "About Therese", href: "https://www.theresewhite.com/about-therese" },
    { label: "Endorsements", href: "https://www.theresewhite.com/team-1-1" },
    { label: "FAQ", href: "https://www.theresewhite.com/services-3" },
    { label: "Blog", href: "https://www.theresewhite.com/blog" },
    { label: "Contact", href: "https://www.theresewhite.com/contact" },
  ],
  footer: {
    lines: [
      "L. Therese White",
      "Employment Mediator · Workplace Conflict Coach",
      "10736 Jefferson Blvd, #363",
      "Culver City, CA 90230",
    ],
    email: "Therese@ThereseWhite.com",
    phone: "323-291-4813",
    copyright: "© 2026 L. Therese White",
    legalTitle: "Legal",
    legal: [
      { label: "Privacy Policy", href: "https://www.theresewhite.com/privacy-policy" },
      { label: "Terms of Use", href: "https://www.theresewhite.com/terms-of-use" },
      { label: "Cookie Preferences", href: "https://www.theresewhite.com/cookie-preferences" },
      { label: "Accessibility", href: "https://www.theresewhite.com/accessibility" },
    ],
  },
} as const;

export const pullQuote = {
  quote: "It's never about what they say it's about.",
  subhead: "Your biggest expense is the conversation nobody knows how to have.",
} as const;

export const beforeWeTalk = {
  title: "What to know before we talk",
  points: [
    "I'm not the right mediator for every conflict — by design. I take on a very small number of engagements at a time, so you get all of me, not a slice of a caseload.",
    "Our first conversation is a confidential conflict assessment. It's real work: no pitch, no pressure. We'll also decide whether we're a fit. If we aren't, I'll gladly refer you to someone who is.",
    "Your proposal will be customized to your situation. Basic pricing starts at $5,000, and you'll approve every step before we begin.",
  ],
} as const;

/** The three arguments for the shortlist. Homepage + /services. */
export const reasons = [
  {
    title: "Over 1,100 mediations. Mostly hard ones.",
    body: "With 30+ years of experience, I've become expert at uncovering and unpacking the hidden emotional issues that drive irrational, difficult, and sometimes explosive behavior. That lets everyone focus on a mutually beneficial resolution with minimal trauma and regret. Less insightful mediators overlook emotional concerns, or are at a loss when forced to deal with them. With me, you get a conflict that's finished — not one that's been quieted, filed, and left to resurface in two weeks.",
  },
  {
    title: "I'm not an attorney. And that's a good thing.",
    body: "I don't give legal advice — which is precisely why organizations like yours call me. Your conflict has a legal dimension; that's why counsel is involved. But the reason two valued employees can't be in the same room isn't legal. It's ego, fear, humiliation, and something that happened eighteen months ago that nobody will name out loud. No amount of legal maneuvering resolves that. It just documents it. I work where the actual problem lives.",
  },
  {
    title: "Much more than a one-trick pony.",
    body: "Many mediators have only mediation in the toolbelt, so don't be surprised if I recommend a multi-dimensional approach. Many two-party disputes are symptoms of larger, systemic problems. My recommendation might combine mediation, broader fact-finding interviews, one-on-one coaching, and team workshops instead of a one-size-fits-all mediation — so the fix fits the conflict, and you don't end up with the same dispute wearing a different name.",
  },
] as const;

/**
 * Services. Assembled from her own words on the live site — the "one-trick
 * pony" section and the FAQ answer about services beyond mediation. No copy
 * invented.
 */
export const services = {
  intro:
    "Don't think of me like an emergency room doctor who only shows up after the damage is done, patches you up, and sends you home hoping it won't happen again. I offer interrelated services covering all stages of treatment.",
  items: [
    {
      name: "Mediation",
      body: "The conversation the parties have been avoiding — sometimes for months, even years. I don't referee it and I don't smooth it over. I guide it. Transformative in both style and outcome, and documented in a signed agreement.",
    },
    {
      name: "One-on-one coaching",
      body: "For individuals whose behavior is driving the conflict, including the toxic high performers everyone is afraid to confront. It's not about changing them. It's about helping them want to change themselves.",
    },
    {
      name: "Facilitated team discussions",
      body: "When a two-party dispute turns out to be a symptom of something the whole team is carrying, the repair has to happen in the room where the damage happened.",
    },
    {
      name: "Fact-finding interviews",
      body: "Confidential one-on-one conversations with the parties and others affected. Not to build a case, but to understand what everyone is really carrying. The stated problems are rarely the real ones.",
    },
    {
      name: "Prevention & resolution workshops",
      body: "Give managers tools and training so team conflicts stop landing on your desk, then hold them accountable by making conflict resolution part of their performance reviews.",
    },
  ],
  remote:
    "I conduct almost all of my work over Zoom, and I offer same-day strategy calls for urgent situations.",
} as const;

/** A genuine, ordered sequence — which is why these carry numbers. */
export const process = [
  {
    title: "Interviews",
    body: "Confidential one-on-one conversations with the parties involved, and sometimes others who are affected. Not to build a case, but to understand what everyone is really carrying. The stated problems are rarely the real ones.",
  },
  {
    title: "Mediation",
    body: "The conversation the parties have been avoiding — sometimes for months, even years. I don't referee it and I don't smooth it over. I guide it. It's the hardest part of the process, and it's where everything changes.",
  },
  {
    title: "Written agreement",
    body: "Every successful resolution gets documented in a signed agreement. Who does what, by when, and what happens if it slips. Not a legal document, and not vague intentions — a mutual commitment. Signing moves the agreement out of the room and into the working relationship.",
  },
  {
    title: "Follow-up",
    body: "Agreements are made in a room. They survive — or don't — back at work. So I stay close, with follow-up coaching and crisis management in the weeks after. I can't guarantee 100% success; no honest mediator can. I can guarantee I won't disappear once the dust settles.",
  },
] as const;

export const assessment = {
  title: "Schedule your confidential conflict assessment",
  intro:
    "We'll discuss your situation in depth. It's real work — no sales pitch, no pressure. In 30 to 45 minutes, I'll help you answer:",
  questions: [
    "What's the least disruptive, lowest-risk path?",
    "Is mediation appropriate, or is coaching enough?",
    "Who else needs to be involved, and who shouldn't be?",
    "What's the best way to get the parties to mediation?",
    "What will be included in my proposal?",
  ],
  outro:
    "At the end we'll brainstorm next steps, which may or may not include me. That's perfectly fine. I'll be happy to refer you to someone who's a better fit.",
} as const;

/**
 * DRAFT COPY — the only section on this site not migrated from her own words.
 *
 * The live Wix site has no bio page, so there was nothing to migrate. Every
 * claim below is assembled from something already evidenced elsewhere on the
 * site: the endorsements, the FAQ, the panel logos, and the homepage. Nothing
 * biographical is invented — no education, no career history, no dates —
 * because inventing those about a real person would be worse than leaving
 * gaps.
 *
 * TODO(therese): rewrite in your own voice. The gaps worth filling are how you
 * came into this work, what you did before it, and what transformative
 * mediation means to you in plain language.
 */
export const about = {
  lede: "I mediate workplace conflicts that have stopped responding to everything else — and I stay until the resolution holds.",
  sections: [
    {
      heading: "What I actually do",
      body: "For more than thirty years and over 1,100 mediations, I've worked in employment disputes where the stated problem isn't the real one. My specialty is uncovering and unpacking the hidden emotional issues — ego, fear, humiliation, something that happened eighteen months ago that nobody will name out loud — that drive irrational, difficult, and sometimes explosive behavior. Once those are on the table, people can focus on a resolution that actually works for them, with minimal trauma and regret.",
    },
    {
      heading: "Transformative mediation",
      body: "I work in the transformative model, which means the goal isn't only to settle the dispute in front of us. It's to change how the people in the room understand the situation and each other, so they handle the next one differently. Colleagues who've watched me work describe it as a quiet way of lighting the path to common ground. That's the part I care most about.",
    },
    {
      heading: "I'm not an attorney",
      body: "I don't give legal advice, and that's deliberate. Your conflict has a legal dimension — that's why counsel is involved. But the reason two valued employees can't be in the same room isn't legal, and no amount of legal maneuvering resolves it. It just documents it. I work where the actual problem lives, and I work alongside in-house counsel when that's useful.",
    },
    {
      heading: "Teaching and training",
      body: "I've co-taught conflict resolution with Kenneth Cloke at Pepperdine University Law School and in mediator certification trainings at the Center for Conflict Resolution, and I've trained professionals in conflict resolution methods alongside Joan Goldsmith. Teaching keeps the work honest — it's hard to hand someone a method you can't explain.",
    },
    {
      heading: "How I work",
      body: "I take on a very small number of engagements at a time, so the organizations I work with get all of me rather than a slice of a caseload. Almost all of the work happens over Zoom, and I keep time open for same-day strategy calls when a situation is moving fast. I'm based in Culver City, California, and I work with organizations across the country.",
    },
  ],
} as const;

/** All 12 questions, verbatim from the live FAQ. */
export const faq = [
  {
    q: "Why should we invest in outside assistance instead of just handling difficult conflicts internally?",
    a: "Every hour you and other leaders wrestle with entrenched workplace drama is an hour you aren't spending on strategy, innovation, or client relations. Your jobs are to grow the business, not run a part-time mediation practice. Delegating messy problems to outside assistance is all about the proper allocation of resources — plain and simple.",
  },
  {
    q: "How do I talk to my bottom-line bosses about investing in conflict resolution services?",
    a: "Show them the numbers. The cost of professional mediation is always less than the cost of unresolved conflicts. Say that mediation will cost around “$X,” and replacing people costs “Y” times their annual salary. And litigation typically begins around “$Z,” even before a negotiated settlement or verdict is reached. Lastly, don't forget the missed targets and deadlines, as well as the damage to workplace culture.",
  },
  {
    q: "What's one of the biggest mistakes HR professionals and team leaders make when dealing with workplace conflicts?",
    a: "Trying to be the hero. Most are very competent in handling their job's basic requirements. But when conflicts involve deep emotional wounds or firmly held values and beliefs, do-it-yourself interventions often make matters worse. It's like trying to perform surgery with a butter knife. It will cause more harm than good, because the tool itself is a problem.",
  },
  {
    q: "What conflict resolution services do you provide beyond mediation?",
    a: "Don't think of me like an emergency room doctor who only shows up after the damage is done, patches you up, and sends you home, hoping it won't happen again. Instead, I offer interrelated services covering all stages of treatment: conflict prevention and resolution workshops, individual coaching, facilitated team discussions, as well as mediation.",
  },
  {
    q: "My managers keep dumping their team conflicts on me. How do I stop this?",
    a: "Give them tools and training, then hold them accountable. Make conflict prevention and resolution part of their performance reviews.",
  },
  {
    q: "How do I prove to my bosses that I'm dealing with conflicts strategically?",
    a: "Begin by identifying and managing conflicts before they become crises. Develop early warning and de-escalation systems to free you from firefighting. In other words, show them that you're looking ahead.",
  },
  {
    q: "What if the conflict involves one of our top performers, whom everyone's afraid to confront?",
    a: "This is where most organizations screw up royally. They think talent excuses toxicity. So toxic high performers kill morale and drive away other high performers. My one-on-one coaching understands that “prima donnas” require a different approach. It's not about changing them. It's about helping them want to change themselves. And trust me, it took me many years to get good at just that.",
  },
  {
    q: "How quickly can you help us resolve an urgent conflict situation?",
    a: "To get the ball rolling, I offer same-day strategy calls for urgent situations. Simple conflicts often resolve within one to two weeks. Complex cases involving deep relationship damage and bystander casualties usually take longer. However, in either case, you should see immediate de-escalation once my process begins.",
  },
  {
    q: "How quickly can you resolve a conflict that's been festering for months or even years?",
    a: "Speed depends on how willing people are to do the emotional work. I've resolved decade-long conflicts in single sessions when both parties were ready to move forward; however, that's not the norm. But remember, moving too quickly is like picking fruit before it's ripe. It will be hard, sour, and indigestible.",
  },
  {
    q: "What's your success rate, and how do you measure it?",
    a: "I don't track my success rate, but I consider these three metrics: resolution (a written agreement signed), repair (a professional working relationship restored), and durability (no repeat conflicts within 12 months). While those metrics are important, here's what matters most: my clients consistently tell me they wish they'd called me sooner. Early intervention saves time, money, and emotional exhaustion.",
  },
  {
    q: "Can you handle conflicts that involve potential legal issues?",
    a: "Absolutely, but let's be clear about roles. I'm not an attorney, so I don't give legal advice. However, my 30-plus years in employment mediation mean I understand when legal boundaries are being crossed. And my approach usually prevents litigation by addressing root causes early. I also work collaboratively with in-house legal counsel when needed.",
  },
  {
    q: "Can you effectively do your work remotely?",
    a: "Absolutely. I conduct almost all my work via Zoom conference meetings.",
  },
] as const;

export const endorsements = {
  intro:
    "Below are top-of-the-field professionals who are familiar with my work. I'm grateful for their support. Feel free to reach out to them.",
  items: [
    {
      name: "Candice Gottlieb-Clark",
      bio: "Candice is a renowned business advisor, coach, conflict management specialist and the founder of Dynamic Team Solutions. She and her team of experts help organizations and leaders across all industries raise the level of their businesses' functionality, teamwork, and productivity.",
      quote:
        "Therese has provided mediation services for my clients over the past seven or eight years. My clients' reason for using mediation is to address unresolved and rising conflict among individuals who work together, in person and remotely. I chose Therese to support these clients because of her skill in helping people repair damage to their relationships. Her approach to mediation is transformative — that is, both the mediation style and the outcome. Therese believes in educating people, which is an added gift. She carries that ideology into her sessions, allowing her to change not only the situation at hand but also to create new ways of looking at future situations, thereby bringing about lasting change.",
    },
    {
      name: "Kenneth Cloke",
      bio: "Ken is a world-recognized mediator, dialogue facilitator, conflict resolution systems designer, teacher, public speaker, author of numerous books and articles, and a pioneer and leader in the field of mediation and conflict resolution for nearly 50 years.",
      quote:
        "After more than thirty years of working with Therese White, both as a co-mediator and co-trainer, I can honestly say she is an extraordinary talent. We have tackled some very difficult and challenging cases together, many filled with raw emotion or revolving around deep-seated life experience issues. Therese is especially skilled in the transformational mediation model. Beyond mediation, she has been an invaluable co-teacher and assistant in several of my conflict resolution classes at Pepperdine University Law School and in my mediator certification trainings at the Center for Conflict Resolution. For genuine, deep, and lasting resolutions in any employment setting, Therese should be your first choice.",
    },
    {
      name: "Joan Goldsmith",
      bio: "Joan has been an organizational consultant, coach and educator for the past thirty-five years, specializing in leadership development, organizational change, conflict resolution, and team building. Joan has authored several books on leadership including, with Warren Bennis, Learning to Lead, and the forthcoming Women Leaders at the Grassroots: 9 Stories and 9 Strategies.",
      quote:
        "The most exceptional thing about Therese is her quiet way of lighting the path to common ground. Her understanding of how emotional intelligence impacts individuals and teams sets her apart from other mediators, especially when developing grassroots community leaders. Over the years, we've trained countless professionals in our conflict resolution methods, and I can confidently say she's one of the best in the field.",
    },
    {
      name: "A recent client",
      bio: "Identity withheld for confidentiality. A senior deputy compliance officer in an organization with over 110,000 employees, asked to share specific examples of how Therese met or exceeded expectations.",
      quote:
        "Therese handled an incredibly complex conflict involving numerous employees of various levels of employment positions — managers, supervisors, line staff. These situations involve a higher level of complexity due to the personal and professional relationships of the parties. The resolution process took place over months due to the significant amount of work required. Therese excelled at facilitating discussions among the parties, as well as coaching the supervisors. Ultimately, a very difficult conflict was resolved to the immense gratitude of the parties. Therese also provided numerous tools the parties could use if conflict arose in the future and to prevent the types of escalation that occurred in the past.",
    },
  ],
} as const;

/**
 * DRAFT COPY — like `about`, none of this is migrated from the live Wix site,
 * which has no equivalent page.
 *
 * The page addresses allied professionals rather than clients, and says
 * nothing about money in either direction. That is deliberate: mediator
 * ethics codes — including the Model Standards of Conduct for Mediators,
 * which govern the AAA/ICDR panel she sits on — restrict fees for referrals,
 * and lawyers cannot split fees with non-lawyers at all. A paid model needs
 * her to check her own panel rules first.
 *
 * Reasoning in full:
 * docs/superpowers/specs/2026-08-11-collaborate-page-design.md
 *
 * TODO(therese): rewrite in your own voice. The six handoff descriptions
 * under `partnerTypes` matter most — they describe other people's
 * professional boundaries, so they need to be right rather than plausible.
 */
export const collaborate = {
  eyebrow: "Collaborate",
  title: "Your client stays your client",
  lede: "I take the conflict, resolve it, and hand the working relationship back to you. I'm not looking for your retainer, your HR work, or your seat at the table.",

  partnerTypes: {
    title: "Who I work with",
    items: [
      {
        name: "HR leaders and People teams",
        body: "You own the policy, the record, and the relationship afterwards. I take the conversation you can't be neutral in, because you're also the person who has to manage both of them next quarter.",
      },
      {
        name: "Fractional and interim HR",
        body: "You're often the only HR in the building, and a live conflict eats the engagement you were actually hired for. I take it off your critical path.",
      },
      {
        name: "Ombuds and internal neutrals",
        body: "Your confidentiality is yours. I don't ask you to breach it and I don't report back to the organization through you. When a matter needs a documented resolution your office can't produce, I can.",
      },
      {
        name: "Employment counsel, in-house and outside",
        body: "You stay lead on the matter. I don't give legal advice and I don't touch strategy. I work the part that isn't legal, which is usually the part blocking settlement.",
      },
      {
        name: "Executive and leadership coaches",
        body: "Coaching one party rarely resolves a two-party conflict. I can take the joint conversation while your coaching relationship stays intact and uncompromised.",
      },
      {
        name: "EAP and workplace well-being providers",
        body: "You're supporting the individual. I'm resolving the dispute between them. Different work, and neither substitutes for the other.",
      },
    ],
  },

  ways: {
    title: "Four ways to work together",
    items: [
      {
        name: "Refer a matter out",
        body: "Send the whole thing to me. I scope it, quote it, resolve it, and tell you when it's finished.",
      },
      {
        name: "Bring me in alongside you",
        body: "Your engagement, your client, your name on it. I do the mediation as part of your program.",
      },
      {
        name: "Co-deliver a workshop",
        body: "Conflict prevention training for managers, built with you and taught together.",
      },
      {
        name: "Send me your hard one",
        body: "The conflict that's stopped responding to everything you've tried. That's the one I want.",
      },
    ],
  },

  reciprocal: {
    title: "What comes back",
    body: "I refer out constantly. When the problem turns out to be policy, or legal, or clinical, I say so and name someone — and I'd rather name someone I've actually met.",
  },

  form: {
    title: "Introduce yourself",
    intro: "No obligation and no follow-up sequence. I'd rather know who you are before either of us has a live matter.",
    otherLabel: "Something else",
  },
} as const;

/**
 * Footer-only links.
 *
 * Kept out of `nav` on purpose. The header is a buying path — every item
 * there answers "should I hire her?" Collaborate answers "should I work with
 * her?", asked by a peer, and the calculator is an ad landing page that most
 * visitors reach from paid traffic rather than from browsing. Adding either
 * to `nav` would put it in the header, since the footer builds its list from
 * `nav`.
 */
export const footerNav = [
  { label: "Collaborate", href: "/collaborate" },
  { label: "Conflict calculator", href: "/conflict-calculator" },
] as const;

/**
 * Every word of the Workplace Conflict Cost Calculator.
 *
 * MIGRATED, not drafted. Carried over verbatim from Therese's second version
 * of the tool, saved as `workplace-conflict-calculator-v2.html` in the repo
 * root. James asked for the exact copy, so wording, capitalization and
 * punctuation are unchanged — including the phone number written as
 * "323-291-4813" rather than the site's usual "(323) 291-4813", and the
 * heading letters A to D, which the results column refers back to.
 *
 * Where the source styles part of a sentence (bold, underline), the sentence
 * is split into the pieces the component styles separately. Read them in
 * order and they are the original sentence.
 *
 * The first version's copy (key benefits, how to use, understanding these
 * costs, recommended next steps, and its legal disclaimer) was retired with
 * that calculator. It is in workplace-conflict-calculator-COMPLETE.html.
 */
export const calculator = {
  eyebrow: "L. Therese White, Workplace Conflict Mediator & Coach",
  title: "The Workplace Conflict Cost Calculator",
  sub: "Quantify the hidden operational tax of unresolved conflict between hard-to-replace contributors",

  intro: [
    {
      title: "The Problem",
      body: "When two key team members reach an impasse, the financial drain rarely shows up as a line item. It quietly accumulates through delayed decisions, stalled initiatives, team hesitation, and senior leadership diverted from strategic priorities.",
    },
    {
      title: "What This Tool Does",
      body: "It delivers a clear, order-of-magnitude estimate of your costs to date and projects your exposure over the next 12 months if the situation remains unresolved.",
    },
    {
      title: "Fast and Intuitive to Use",
      body: "In under two minutes, a few straightforward observations about time and compensation become a clear financial snapshot of the situation. Rough numbers are fine. The point isn’t accounting precision; it’s order of magnitude—and that’s usually where the surprise lies.",
    },
  ],

  howTo: {
    lead: "How to use the calculator.",
    body: "Work through sections A to C. Type exact figures for salaries and costs, and use the sliders for hours, which are estimates anyway. The results on the right update as you go. The starting values are examples; replace them with your own.",
  },

  loaded: {
    label: "Check to add benefits, taxes, and overhead burden to base salary",
    help: "Adds about 30% to salary-based costs to approximate fully loaded cost. Off by default. So figures based on base salary only will lean lower than the true cost.",
  },

  /** Shared by every salary field. */
  baseSalaryOnly: "Base salary only.",
  /** Shared by every hours slider. */
  hoursHelp:
    "Count time spent on the conflict, plus the equivalent hours of reduced effectiveness. A 10% dip on a 40-hour week equals 4 hours. And a 20% dip equals 8 hours. Etc.",

  pair: {
    title: "A · The Two People in Conflict",
    person1Salary: "Person 1 base salary",
    person2Salary: "Person 2 base salary",
    timeLost: {
      title: "What counts as productive time lost",
      body: "Includes not sharing ideas or flagging problems, approvals held up, meetings avoided, work redone, handoffs stalled, and attention spent on the conflict, like building a case and recruiting/rallying allies.",
    },
    person1Hours: "Person 1: Weekly hours of productive time lost",
    person2Hours: "Person 2: Weekly hours of productive time lost",
    months: "Months the conflict has persisted",
  },

  ripple: {
    title: "B · The Ripple Effect",
    hint: "Colleagues and bosses pulled into the conflict.",
    count: "Number of colleagues and bosses involved",
    salary: "Average base salary of affected colleagues and bosses",
    hours: "Average weekly hours of productive time lost by each",
  },

  outOfPocket: {
    title: "C · Out-of-Pocket Costs So Far",
    /** Read as one sentence: before + underlined + after. */
    hintBefore: "Money already spent because of this conflict, ",
    hintUnderlined: "beyond the salary time counted above.",
    hintAfter:
      " Include outside legal or investigative help, consultants/coaches, severance/settlements, temporary staffing, overtime work, etc. Leave at $0 if there weren’t any.",
    label: "Total spent so far",
  },

  lostBusiness: {
    title: "D · Lost Business (Optional)",
    hint: "Your own estimate of business lost or delayed so far because of this conflict, such as customers lost, deals stalled, or projects delayed. Use profit rather than revenue. Leave at $0 if you don’t know or can’t estimate it.",
    label: "Estimated lost or delayed profit to date",
  },

  units: { hours: "hrs/wk", months: "months", people: "people" },

  results: {
    total: "Total estimated bleed to date",
    exampleBadge: "Example values",
    loadedBadge: "Loaded +30%",
    lines: {
      pair: "A · The two people in conflict: Productivity lost",
      ripple: "B · Colleagues and Bosses: Ripple effect",
      outOfPocket: "C · Out-of-pocket costs so far",
      lostBusiness: "D · Lost business",
    },
    projectionTitle: "If nothing changes, total cost will be:",
    /** Read as one sentence: before + the monthly figure + after. */
    rateBefore:
      "Total to date plus operational drag continuing at the current rate of ",
    rateAfter: " a month. Assumes no escalation and no turnover.",
    horizon: (months: number) => `In ${months} months`,
    more: " more",
    planningOnly: "For planning purposes only. Not legal or financial advice.",
    /** The pinned bar on phones, shown while the results are off screen. */
    barToDate: "To date",
    barTwelve: "In 12 months",
  },

  close: {
    noteLead: "NOTE:",
    note: " These numbers address the measurable costs of conflict. But they can’t capture the erosion of trust, morale, and culture around it. And that unquantifiable damage is often the larger loss.",
    caseload:
      "I keep my active caseload small on purpose. That way, when we work together, you get my full attention, not a piece of it.",
    ask: "Feel free to get in touch if you’d like to talk through a situation. Just click the link below.",
    button: "Schedule Your Free Confidential Assessment",
    urgentTitle: "For Urgent Matters",
    /** Read as one sentence: before + phone + middle + email + after. */
    urgentBefore: "If your situation is pressing, call me at ",
    urgentPhone: "323-291-4813",
    urgentMiddle: " or email ",
    urgentEmail: "Therese@ThereseWhite.com",
    urgentAfter: ".",
    urgentPromise:
      "I answer my own phone and read my own email. Say it’s urgent and I’ll treat it that way.",
  },

  /**
   * The downloadable summary (Bill's request, 2026-12-31): a PDF a visitor can
   * hand to their team leaders. Explanations reuse Therese's own wording from
   * this page where it exists. The rest is a draft awaiting her approval.
   */
  report: {
    cardTitle: "Share these results",
    cardBody:
      "Download a PDF of your results, with an explanation of each figure, to share with your team or leadership.",
    includePay: "Include the salaries and hours I entered",
    includePayHelp:
      "Off by default. With them in, anyone who sees the PDF can see or work out what people are paid.",
    button: "Download PDF",
    working: "Preparing your PDF…",
    failed: "The PDF could not be created. Please try again.",
    fileName: "workplace-conflict-cost-summary.pdf",
    heading: "Workplace Conflict Cost Summary",
    prepared: "Prepared",
    exampleNotice:
      "These are the calculator’s example values, not figures for a real situation.",
    breakdownTitle: "Where the cost comes from",
    projectionTitle: "If nothing changes",
    assumptionsTitle: "What this is based on",
    payLeftOut: "Salaries and hours were left out of this copy.",
    definitionsTitle: "What each figure means",
    definitions: [
      {
        term: "Total estimated bleed to date",
        body: "What the conflict has cost so far: A, B, C, and D added together.",
      },
      {
        term: "A · The two people in conflict",
        body: "Salary paid for productive time the two people have lost. It includes not sharing ideas or flagging problems, approvals held up, meetings avoided, work redone, handoffs stalled, and attention spent on the conflict.",
      },
      {
        term: "B · Ripple effect",
        body: "The same calculation for the colleagues and bosses pulled into the conflict.",
      },
      {
        term: "C · Out-of-pocket costs",
        body: "Money already spent because of this conflict, beyond salary time. Examples are outside legal or investigative help, consultants or coaches, severance or settlements, temporary staffing, and overtime.",
      },
      {
        term: "D · Lost business",
        body: "An estimate of profit lost or delayed because of this conflict, such as customers lost, deals stalled, or projects delayed. It is $0 if no estimate was entered.",
      },
      {
        term: "Monthly rate",
        body: "What A and B together cost each month while the conflict continues.",
      },
      {
        term: "In 3, 6, and 12 months",
        body: "The total to date plus the monthly rate for that many more months. It assumes no escalation and no turnover.",
      },
      {
        term: "Benefits and overhead",
        body: "When included, adds about 30% to salary-based costs to approximate the fully loaded cost.",
      },
    ],
    methodTitle: "How it is calculated",
    limitsTitle: "What these numbers leave out",
    nextTitle: "Talk it through",
    nextBody:
      "To talk through a situation, schedule a free confidential assessment with L. Therese White, employment mediator and workplace conflict coach.",
  },

  /** Read as one paragraph: method, then the privacy line in bold. */
  method:
    "Every diverted hour is valued at base salary, assuming 2,080 working hours per person per year and 4.333 weeks per month. Unless the benefits toggle is on, benefits and overhead (typically about 30% of salary) are excluded, as are downstream costs such as turnover. Lost business is included only if you enter an estimate in D. And people in conflict still do some useful work, so treat the result as an order of magnitude, not an accounting figure.",
  privacy: "Nothing you enter is stored or sent anywhere.",

  disclaimer: {
    title: "Disclaimer.",
    body: " This tool gives rough, order-of-magnitude estimates based only on the figures you enter and the assumptions described here. It is for general planning purposes only. It is not legal, financial, tax, or accounting advice, and it does not predict or guarantee any outcome. Using it does not create a mediator-client or other professional relationship.",
  },
} as const;
