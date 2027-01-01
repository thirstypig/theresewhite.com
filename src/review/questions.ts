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
 * Therese answers in Nodding, where these were loaded on 2026-12-21 (the
 * nodding repo's import:therese). Changing one here changes the page she reads,
 * not the question in Nodding: edit it in Nodding's admin too.
 *
 * Review copy only. This file sits in src/review/, which the production build
 * never reads, and the questions page is listed in review/registry.json
 * reviewOnlyRoutes so scripts/draft-guard.mjs stops any leak.
 */

// 2026-12-31: questions and choices rewritten in short, plain English (owner's request), here and in Nodding.

/** One choice Therese can tick. */
export type Choice = {
  label: string;
  /**
   * Shown with a "Suggested" tag, never ticked in advance (James, 2026-12-19),
   * so a quick Send can't record a suggestion as her answer. Suggestions come
   * from her live site or are the cautious choice; questions only she can
   * answer (what her workshops look like) have none.
   */
  suggested?: true;
};

export type Question = {
  n: number;
  topic: string;
  question: string;
  who: "Therese";
  forNow: string;
  /** Where it is asked, for the reviewer: page or post titles. */
  askedIn: string[];
  /**
   * The choices shown under the question. `many` makes them tick-all-that-apply
   * boxes; otherwise she picks one. Nodding adds "Something else" and a comment
   * box to every question.
   */
  choices: { many?: true; options: Choice[] };
  /** Asked along with the question, for details the choices don't cover. */
  hint?: string;
};

export const questions: Question[] = [
  {
    n: 1,
    topic: "The \"$40,000 a month\" figure",
    question:
      "Can the post say a feud costs \"$40,000 a month\"? That is the cost it gives for two division heads who are fighting. Have you seen costs like that?",
    who: "Therese",
    forNow: "The LinkedIn post shows the figure with a yellow highlight.",
    askedIn: ["LinkedIn: The grudge tax nobody budgets for"],
    choices: { options: [
      { label: "Yes. I've seen costs like that." },
      { label: "No number. Point readers to my cost calculator.", suggested: true },
      { label: "Say \"tens of thousands of dollars a month\"" },
    ] },
  },
  {
    n: 2,
    topic: "\"10 hours a week\" managing avoidance",
    question:
      "Do leaders really lose \"10 hours a week\" to this? The same post says that is the time they spend managing two people who avoid each other.",
    who: "Therese",
    forNow: "Shown with a yellow highlight.",
    askedIn: ["LinkedIn: The grudge tax nobody budgets for"],
    choices: { options: [
      { label: "Yes, that matches what I see" },
      { label: "Say \"hours every week\" with no number", suggested: true },
      { label: "Take the line out" },
    ] },
  },
  {
    n: 3,
    topic: "The \"$250,000\" severance example",
    question:
      "Is a \"$250,000\" severance check a realistic example? Two posts use it, one on LinkedIn and one on your blog.",
    who: "Therese",
    forNow: "The figure stays, with a yellow highlight.",
    askedIn: ["LinkedIn: A severance check isn't a resolution", "Blog: The most expensive way to end a conflict"],
    choices: { options: [
      { label: "Yes, keep \"$250,000\"" },
      { label: "Say \"a six-figure check\" instead", suggested: true },
    ] },
  },
  {
    n: 4,
    topic: "\"Eighty percent\" of the breakthrough work",
    question:
      "Does \"eighty percent\" of the breakthrough work happen one-on-one? The coaching post says so: in the private sessions before the joint mediation. Your site doesn't use percentages now.",
    who: "Therese",
    forNow: "Shown with a yellow highlight. Your site currently states no percentages.",
    askedIn: ["LinkedIn: Mediation or coaching first?", "Mediation vs. coaching"],
    choices: { options: [
      { label: "Yes, keep \"eighty percent\"" },
      { label: "Say \"most of the breakthrough work\" instead", suggested: true },
      { label: "Take the line out" },
    ] },
  },
  {
    n: 5,
    topic: "Agreements fading \"within 30 days\"",
    question:
      "Do agreements fade \"within 30 days\" without follow-up? The follow-up post says they do.",
    who: "Therese",
    forNow: "Shown with a yellow highlight.",
    askedIn: ["LinkedIn: The mediation is the starting gun"],
    choices: { options: [
      { label: "Yes, keep \"within 30 days\"" },
      { label: "Say \"within weeks\" instead", suggested: true },
      { label: "Take the line out" },
    ] },
  },
  {
    n: 6,
    topic: "How long you follow up",
    question:
      "How long do you follow up after a case? Your site says \"in the weeks after.\" A LinkedIn post says \"90-day.\" Also tell us in the box: do you set check-ins, take calls as needed, or both?",
    who: "Therese",
    forNow: "Pages say \"the weeks after,\" your words. The LinkedIn post shows \"90-day\" with a yellow highlight.",
    askedIn: ["LinkedIn: The mediation is the starting gun", "How it works", "Workplace mediation"],
    choices: { options: [
      { label: "Say \"the weeks after,\" like my site", suggested: true },
      { label: "Say \"90 days\"" },
      { label: "It depends. Don't give a length." },
    ] },
    hint: "If you can, also say whether it's scheduled check-ins, on call, or both.",
  },
  {
    n: 7,
    topic: "Your list of services",
    question:
      "Are these five all the services you offer? Mediation, one-on-one coaching, team discussions you lead, fact-finding interviews, and workshops.",
    who: "Therese",
    forNow: "Five service pages, one per service your site names. Nothing else is listed as a service.",
    askedIn: ["Services", "All five service pages"],
    choices: { options: [
      { label: "Yes, that's the full list", suggested: true },
      { label: "Add early mediation of job disputes, before anyone files a claim" },
      { label: "Add executive coaching" },
      { label: "Add both" },
    ] },
  },
  {
    n: 8,
    topic: "Where you work",
    question:
      "Which places should we name? This helps people find you when they search for a mediator near them. You are in Culver City and work almost fully on Zoom. Pick all that fit.",
    who: "Therese",
    forNow: "The page is titled \"Workplace Mediator in Los Angeles\" and says you work with organizations anywhere over Zoom.",
    askedIn: ["Workplace mediator in Los Angeles", "Services"],
    choices: { many: true, options: [
      { label: "Los Angeles", suggested: true },
      { label: "Culver City" },
      { label: "Southern California", suggested: true },
      { label: "All of California" },
      { label: "Anywhere in the U.S., over Zoom", suggested: true },
    ] },
  },
  {
    n: 9,
    topic: "Meeting in person",
    question:
      "Do you ever meet in person? Your site says almost all your work is on Zoom. If you do meet in person, tell us where.",
    who: "Therese",
    forNow: "Pages say almost all of your work is over Zoom, your words.",
    askedIn: ["Workplace mediator in Los Angeles", "How it works"],
    choices: { options: [
      { label: "Keep \"almost entirely over Zoom.\" Don't promise in person.", suggested: true },
      { label: "No, only Zoom" },
      { label: "Sometimes, in Los Angeles, at no extra cost" },
      { label: "Sometimes, with travel costs added" },
    ] },
    hint: "If you meet in person, where?",
  },
  {
    n: 10,
    topic: "Price",
    question:
      "Should any page show a price? Your site used to say \"Basic pricing starts at $5,000.\" You took it off the homepage in November.",
    who: "Therese",
    forNow: "No page names a price.",
    askedIn: ["How it works", "Services"],
    choices: { options: [
      { label: "No. Keep \"customized to your situation.\"", suggested: true },
      { label: "Yes. Say \"starts at $5,000\" on the How it works page." },
    ] },
  },
  {
    n: 11,
    topic: "Training and credentials",
    question:
      "Do you have other training or credentials to list? We list what is on your site now: your panels (U.S. Postal Service REDRESS, EEOC, American Arbitration Association, Los Angeles County Human Resources), Loyola Law School, Kenneth Cloke and Dynamic Team Solutions. Also, what is your role at Loyola?",
    who: "Therese",
    forNow: "Only the panels and affiliations already on your site are named.",
    askedIn: ["Workplace mediator in Los Angeles", "Workplace mediation"],
    choices: { options: [
      { label: "No, that's enough", suggested: true },
      { label: "Yes (list them in the box)" },
    ] },
    hint: "What is your role with Loyola Law School?",
  },
  {
    n: 12,
    topic: "Who you help",
    question:
      "Who should the \"Who I help\" page speak to? It is written for the first three now. Pick all that fit.",
    who: "Therese",
    forNow: "The page covers HR leaders, general counsel, and executives.",
    askedIn: ["Who I help"],
    choices: { many: true, options: [
      { label: "HR leaders", suggested: true },
      { label: "General counsel", suggested: true },
      { label: "Executives", suggested: true },
      { label: "Public agencies" },
      { label: "Nonprofits" },
      { label: "Owners of smaller companies" },
    ] },
  },
  {
    n: 13,
    topic: "Industries",
    question:
      "Should we name any industries you know well? People may search for you by these, so pick only ones you want. Pick all that fit.",
    who: "Therese",
    forNow: "No industries are named.",
    askedIn: ["Who I help", "Workplace mediator in Los Angeles"],
    choices: { many: true, options: [
      { label: "No, don't name any", suggested: true },
      { label: "Health care" },
      { label: "Government" },
      { label: "Higher education" },
      { label: "Technology" },
    ] },
  },
  {
    n: 14,
    topic: "Workshops",
    question:
      "Are your workshops on Zoom or in person? Also tell us in the box: how long they are, how many people, and who usually comes.",
    who: "Therese",
    forNow: "The workshops page uses only your existing sentence about giving managers tools and training.",
    askedIn: ["Conflict prevention workshops"],
    choices: { options: [
      { label: "Mostly on Zoom" },
      { label: "Mostly in person" },
      { label: "Both" },
    ] },
    hint: "How long, for how many people, and who usually attends?",
  },
  {
    n: 15,
    topic: "Fact-finding versus a formal investigation",
    question:
      "Do you ever do formal workplace investigations? That means deciding if someone broke a policy. Our page says you don't, because your site says your interviews are \"not to build a case.\"",
    who: "Therese",
    forNow: "The page says your interviews are not an investigation and do not decide who broke a rule, which matches your site.",
    askedIn: ["Fact-finding interviews", "Mediation vs. investigation"],
    choices: { options: [
      { label: "No. I leave those to investigators and attorneys.", suggested: true },
      { label: "Yes, sometimes" },
    ] },
  },
  {
    n: 16,
    topic: "Same-day strategy calls",
    question:
      "Do you still offer same-day strategy calls? Your site says so, for urgent cases. We'd like to use it on the How it works page.",
    who: "Therese",
    forNow: "Kept, because it's on your current site.",
    askedIn: ["How it works", "Services"],
    choices: { options: [
      { label: "Yes, keep it", suggested: true },
      { label: "No, take it out" },
      { label: "Keep it, but soften it (say how in the box)" },
    ] },
  },
  {
    n: 17,
    topic: "\"No departing executive has ever told the full truth\"",
    question:
      "Should we say \"almost never\" or \"no one, ever\"? The post is about senior leaders telling the full truth in an exit interview. The draft says \"almost never.\"",
    who: "Therese",
    forNow: "The draft says \"almost never,\" with a yellow highlight.",
    askedIn: ["LinkedIn: What the exit interview didn't say"],
    choices: { options: [
      { label: "Say \"almost never\"", suggested: true },
      { label: "Say \"no one, ever\"" },
    ] },
  },
  {
    n: 18,
    topic: "Naming the EEOC",
    question:
      "Is it OK to name the EEOC? You sit on an EEOC mediation panel, and this post is about avoiding \"EEOC charges.\"",
    who: "Therese",
    forNow: "Shown with a yellow highlight.",
    askedIn: ["LinkedIn: Why general counsel call a mediator"],
    choices: { options: [
      { label: "Yes, name it" },
      { label: "No. Say \"formal claims and agency charges.\"", suggested: true },
      { label: "Take the phrase out" },
    ] },
  },
];

export const QUESTIONS_TOTAL = questions.length;
