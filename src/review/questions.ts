/**
 * Questions for Therese, shown on the review-only page /questions/
 * (white.pasadenaworks.com). Every yellow "to confirm" highlight in the drafts
 * links to one of these by number: [[Q3: words]] in a blog post or LinkedIn
 * post, <Gap q={3}> in a page.
 *
 * The format follows the VIPOK project: number and topic, the question, who
 * answers it, and what the draft does until it is answered. Numbers never
 * change once used, because highlights point at them; a question that stops
 * mattering is marked retired rather than removed.
 *
 * Review copy only. This file sits in src/review/, which the production build
 * never reads, and the questions page is listed in review/registry.json
 * reviewOnlyRoutes so scripts/draft-guard.mjs stops any leak.
 */

export type Question = {
  n: number;
  topic: string;
  question: string;
  who: "Therese";
  forNow: string;
  /** Where it is asked, for the reviewer: page or post titles. */
  askedIn: string[];
};

export const questions: Question[] = [
  {
    n: 1,
    topic: "The \"$40,000 a month\" figure",
    question:
      "The LinkedIn idea list puts the monthly cost of two feuding division heads at \"$40,000/month.\" Is that a figure you've seen in your own cases and are comfortable stating, or should the post point readers to your Workplace Conflict Cost Calculator instead of naming a number?",
    who: "Therese",
    forNow: "The LinkedIn post shows the figure with a yellow highlight.",
    askedIn: ["LinkedIn: The grudge tax nobody budgets for"],
  },
  {
    n: 2,
    topic: "\"10 hours a week\" managing avoidance",
    question:
      "The same post says leaders spend \"10 hours a week\" managing two people who avoid each other. Is that close to what you see, and would you say it in your own name?",
    who: "Therese",
    forNow: "Shown with a yellow highlight.",
    askedIn: ["LinkedIn: The grudge tax nobody budgets for"],
  },
  {
    n: 3,
    topic: "The \"$250,000\" severance example",
    question:
      "The severance post and blog post use a \"$250,000\" severance check as the example. Is that a realistic figure for the senior people you work with, or would you rather say \"a six-figure check\"?",
    who: "Therese",
    forNow: "The figure stays, with a yellow highlight.",
    askedIn: ["LinkedIn: A severance check isn't a resolution", "Blog: The most expensive way to end a conflict"],
  },
  {
    n: 4,
    topic: "\"Eighty percent\" of the breakthrough work",
    question:
      "The coaching post says most of the breakthrough work, \"eighty percent,\" happens in the one-on-one sessions before the joint mediation. Does that match your experience, and are you comfortable with a percentage?",
    who: "Therese",
    forNow: "Shown with a yellow highlight. Your site currently states no percentages.",
    askedIn: ["LinkedIn: Mediation or coaching first?", "Mediation vs. coaching"],
  },
  {
    n: 5,
    topic: "Agreements fading \"within 30 days\"",
    question:
      "The follow-up post says agreements made in the room fade \"within 30 days\" without follow-up. Is 30 days right, or would you rather not give a number?",
    who: "Therese",
    forNow: "Shown with a yellow highlight.",
    askedIn: ["LinkedIn: The mediation is the starting gun"],
  },
  {
    n: 6,
    topic: "How long you follow up",
    question:
      "Your site says you stay close \"with follow-up coaching and crisis management in the weeks after.\" The idea list describes a \"90-day\" follow-up schedule. How long do you usually follow up, and is it scheduled check-ins, on call, or both?",
    who: "Therese",
    forNow: "Pages say \"the weeks after,\" your words. The LinkedIn post shows \"90-day\" with a yellow highlight.",
    askedIn: ["LinkedIn: The mediation is the starting gun", "How it works", "Workplace mediation"],
  },
  {
    n: 7,
    topic: "Your list of services",
    question:
      "The Services draft lists the five services your site already names: mediation, one-on-one coaching, facilitated team discussions, fact-finding interviews, and prevention and resolution workshops. Is that the full list? Do you also offer early mediation of employment disputes before anyone files a claim, or executive coaching, as services of their own?",
    who: "Therese",
    forNow: "Five service pages, one per service your site names. Nothing else is listed as a service.",
    askedIn: ["Services", "All five service pages"],
  },
  {
    n: 8,
    topic: "Where you work",
    question:
      "Your mailing address is in Culver City, and your site says you work almost entirely over Zoom. For a page that helps people searching for a mediator \"in Los Angeles\" find you: which places should it name (Los Angeles, Culver City, Southern California, all of California, anywhere in the U.S.)?",
    who: "Therese",
    forNow: "The page is titled \"Workplace Mediator in Los Angeles\" and says you work with organizations anywhere over Zoom.",
    askedIn: ["Workplace mediator in Los Angeles", "Services"],
  },
  {
    n: 9,
    topic: "Meeting in person",
    question:
      "Do you ever meet in person, for example for a mediation in Los Angeles? If so, where, and is there any extra cost?",
    who: "Therese",
    forNow: "Pages say almost all of your work is over Zoom, your words.",
    askedIn: ["Workplace mediator in Los Angeles", "How it works"],
  },
  {
    n: 10,
    topic: "Price",
    question:
      "Your site used to say \"Basic pricing starts at $5,000,\" and you took the price off the homepage in November. Should any new page mention price, or should every page keep to \"your proposal will be customized to your situation\"?",
    who: "Therese",
    forNow: "No page names a price.",
    askedIn: ["How it works", "Services"],
  },
  {
    n: 11,
    topic: "Training and credentials",
    question:
      "Your site names your panels (the U.S. Postal Service REDRESS program, the EEOC, the American Arbitration Association, Los Angeles County Human Resources) and affiliations (Loyola Law School, co-training with Kenneth Cloke, Dynamic Team Solutions). Is there training, certification, or education you'd like listed too? What is your role with Loyola Law School?",
    who: "Therese",
    forNow: "Only the panels and affiliations already on your site are named.",
    askedIn: ["Workplace mediator in Los Angeles", "Workplace mediation"],
  },
  {
    n: 12,
    topic: "Who you help",
    question:
      "The \"Who I help\" draft is written for three readers: HR leaders, general counsel, and executives. Are those the right three? Should it also speak to anyone else, such as public agencies, nonprofits, or owners of smaller companies?",
    who: "Therese",
    forNow: "The page covers HR leaders, general counsel, and executives.",
    askedIn: ["Who I help"],
  },
  {
    n: 13,
    topic: "Industries",
    question:
      "Are there industries you'd like named because you know them well (for example health care, government, higher education, technology)? Only ones you're comfortable being searched for.",
    who: "Therese",
    forNow: "No industries are named.",
    askedIn: ["Who I help", "Workplace mediator in Los Angeles"],
  },
  {
    n: 14,
    topic: "Workshops",
    question:
      "What do your prevention and resolution workshops look like: how long, for how many people, in person or on Zoom, and who usually attends (managers, whole teams)?",
    who: "Therese",
    forNow: "The workshops page uses only your existing sentence about giving managers tools and training.",
    askedIn: ["Conflict prevention workshops"],
  },
  {
    n: 15,
    topic: "Fact-finding versus a formal investigation",
    question:
      "Your fact-finding interviews are \"not to build a case.\" Do you ever conduct formal workplace investigations (findings of whether a policy was broken), or do you always leave those to investigators and attorneys? The \"Mediation vs. investigation\" page depends on the answer.",
    who: "Therese",
    forNow: "The page says your interviews are not an investigation and do not decide who broke a rule, which matches your site.",
    askedIn: ["Fact-finding interviews", "Mediation vs. investigation"],
  },
  {
    n: 16,
    topic: "Same-day strategy calls",
    question:
      "Your site says you \"offer same-day strategy calls for urgent situations.\" Is that still true? It's a strong line for the How it works page.",
    who: "Therese",
    forNow: "Kept, because it's on your current site.",
    askedIn: ["How it works", "Services"],
  },
  {
    n: 17,
    topic: "\"No departing executive has ever told the full truth\"",
    question:
      "The exit-interview post opens with an absolute: \"No departing senior executive has ever told the full truth in an exit interview.\" Are you comfortable with \"no one, ever,\" or should it say \"almost no one\"?",
    who: "Therese",
    forNow: "The draft says \"almost never,\" with a yellow highlight.",
    askedIn: ["LinkedIn: What the exit interview didn't say"],
  },
  {
    n: 18,
    topic: "Naming the EEOC",
    question:
      "The general counsel post mentions heading off formal claims \"and EEOC charges.\" Since you serve on an EEOC mediation panel, are you comfortable naming the EEOC in a post about avoiding charges?",
    who: "Therese",
    forNow: "Shown with a yellow highlight.",
    askedIn: ["LinkedIn: Why general counsel call a mediator"],
  },
];

export const QUESTIONS_TOTAL = questions.length;
