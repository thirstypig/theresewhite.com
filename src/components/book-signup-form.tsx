"use client";

import { useState } from "react";
import { book } from "@/content/book";
import { calendlyUrl } from "@/content/wix/chrome";

/**
 * The signup form on book.theresewhite.com: a first and last name and an
 * email go to Therese's Kit account, and the download appears in place.
 *
 * Where the visitor came from travels WITH the signup, in four Kit custom
 * fields (utm_source, utm_medium, utm_campaign, utm_content). That is the
 * point of the page. Google Analytics only counts visitors who accept the
 * cookie banner, so it under-counts LinkedIn traffic by however many people
 * ignore the banner; the Kit record has the source for every single signup,
 * banner or no banner. The fields are read from the link the visitor
 * arrived on — tag every post's link, as DEPLOY.md explains.
 *
 * It posts to Kit's public form address, which needs only the form's number,
 * not an API key. The number is NEXT_PUBLIC_KIT_FORM_ID, a repository
 * variable. Without it (local development) nothing is sent, and the page
 * says so in the browser console rather than pretending.
 *
 * Every signup also joins Therese's Field Notes, the monthly newsletter, by
 * a second post to a second Kit form (NEXT_PUBLIC_KIT_NEWSLETTER_FORM_ID).
 * That form's own confirmation email is the "welcome to Field Notes" email.
 * It is done this way because Kit's free plan has no automations that could
 * send a second email after the first. The second post never holds up the
 * guide: if it fails, the visitor still gets the guide and is still on the
 * list through the book form; they only miss the welcome email.
 */

/**
 * Loops (2026-12-02): Therese's email moves from Kit to Loops. When the
 * NEXT_PUBLIC_LOOPS_FORM_ID repository variable is set, signups go to Loops
 * instead of Kit, through Loops' public form address (no API key, like
 * Kit's). Leaving it empty keeps Kit exactly as before, so switching is one
 * repository variable and switching back is clearing it.
 *
 * In Loops, the new contact triggers the "Book download + Underneath Every
 * Complaint" workflow (the book email, then a 7-email series), and joins the
 * Field Notes mailing list named by NEXT_PUBLIC_LOOPS_LIST_ID. The source
 * travels in four custom contact properties, utmSource, utmMedium,
 * utmCampaign and utmContent, created in Loops on 2026-12-02.
 */
const LOOPS_FORM_ID = process.env.NEXT_PUBLIC_LOOPS_FORM_ID;
const LOOPS_LIST_ID = process.env.NEXT_PUBLIC_LOOPS_LIST_ID;

const KIT_FORM_ID = process.env.NEXT_PUBLIC_KIT_FORM_ID;
const KIT_NEWSLETTER_FORM_ID = process.env.NEXT_PUBLIC_KIT_NEWSLETTER_FORM_ID;

/**
 * True once Kit is set to email a copy of the guide on signup. Until then
 * the thank-you message must not promise one.
 */
const KIT_SENDS_COPY = process.env.NEXT_PUBLIC_KIT_SENDS_COPY === "true";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
type Source = Record<(typeof UTM_KEYS)[number], string>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * The visitor's source, from the link's utm_ tags.
 *
 * An untagged link still says something: when there are no tags, the site
 * that sent them (LinkedIn's own address, say) goes in utm_source, and a
 * visit with no referring site is recorded as "direct". utm_medium is left
 * empty in those two cases so a guessed source can be told apart from a
 * tagged one.
 */
export function readSource(search: string, referrer: string, ownHost: string): Source {
  const params = new URLSearchParams(search);
  const source = Object.fromEntries(
    UTM_KEYS.map((key) => [key, (params.get(key) ?? "").trim().slice(0, 100)]),
  ) as Source;
  if (source.utm_source) return source;

  let referrerHost = "";
  try {
    referrerHost = referrer ? new URL(referrer).host.toLowerCase() : "";
  } catch {
    // A malformed referrer is no referrer.
  }
  source.utm_source =
    referrerHost && referrerHost !== ownHost.toLowerCase()
      ? referrerHost.replace(/^www\./, "")
      : "direct";
  return source;
}

/** Loops form and list ids are short lowercase letters and digits; anything else is a typo. */
const LOOPS_ID = /^[a-z0-9]{10,40}$/;

/**
 * The address and body for a Loops form signup, or null when Loops isn't
 * set up (or the form id is malformed, so it can never become part of a
 * different address). Loops' form address takes form-encoded fields.
 */
export function loopsSignup(
  fields: { email: string; firstName: string; lastName: string },
  source: Source,
  formId: string | undefined,
  listId: string | undefined,
): { url: string; body: URLSearchParams } | null {
  if (!formId || !LOOPS_ID.test(formId)) return null;
  const body = new URLSearchParams();
  body.set("email", fields.email.trim());
  body.set("firstName", fields.firstName.trim());
  body.set("lastName", fields.lastName.trim());
  body.set("source", "book.theresewhite.com");
  if (listId && LOOPS_ID.test(listId)) body.set("mailingLists", listId);
  body.set("utmSource", source.utm_source);
  body.set("utmMedium", source.utm_medium);
  body.set("utmCampaign", source.utm_campaign);
  body.set("utmContent", source.utm_content);
  return { url: `https://app.loops.so/api/newsletter-form/${formId}`, body };
}

/**
 * Whether Loops took the signup. A person who signs up twice (to download
 * the guide again) is already a contact; Loops' wording for that isn't
 * documented, so any answer that says "already" counts as taken rather than
 * showing them an error.
 */
export async function loopsAccepted(res: Response): Promise<boolean> {
  if (res.ok) return true;
  if (res.status === 429) return false;
  const data = (await res.json().catch(() => ({}))) as { message?: unknown };
  return typeof data.message === "string" && /already/i.test(data.message);
}

export function BookSignupForm() {
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [failures, setFailures] = useState(0);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const source = readSource(
      window.location.search,
      document.referrer,
      window.location.host,
    );

    const loops = loopsSignup(
      {
        email: String(form.get("email") ?? ""),
        firstName: String(form.get("first_name") ?? ""),
        lastName: String(form.get("last_name") ?? ""),
      },
      source,
      LOOPS_FORM_ID,
      LOOPS_LIST_ID,
    );
    if (loops) {
      setSending(true);
      try {
        const res = await fetch(loops.url, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: loops.body.toString(),
        });
        if (!(await loopsAccepted(res))) throw new Error(`Loops answered ${res.status}`);
        window.gtag?.("event", "generate_lead", { lead_source: "book", ...source });
        setDone(true);
      } catch {
        // Same as Kit below: a second failure gets the guide anyway.
        if (failures >= 1) {
          window.gtag?.("event", "book_signup_failed", source);
          setDone(true);
        } else {
          setFailures(failures + 1);
        }
      } finally {
        setSending(false);
      }
      return;
    }

    if (!KIT_FORM_ID) {
      console.warn(
        "NEXT_PUBLIC_KIT_FORM_ID is not set, so this signup was not sent to Kit.",
        { source },
      );
      setDone(true);
      return;
    }

    const body = new FormData();
    body.set("email_address", String(form.get("email") ?? ""));
    body.set("first_name", String(form.get("first_name") ?? ""));
    // Kit has no built-in last name; this lands in the "last_name" custom
    // field, and Kit drops it if that field does not exist in the account.
    body.set("fields[last_name]", String(form.get("last_name") ?? ""));
    for (const key of UTM_KEYS) body.set(`fields[${key}]`, source[key]);

    setSending(true);
    try {
      const res = await fetch(`https://app.kit.com/forms/${KIT_FORM_ID}/subscriptions`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
      });
      if (!res.ok) throw new Error(`Kit answered ${res.status}`);
      if (KIT_NEWSLETTER_FORM_ID) {
        // Not awaited, and failures are ignored on purpose; see the note at
        // the top of this file. keepalive lets it finish even if the visitor
        // leaves the page right away.
        fetch(`https://app.kit.com/forms/${KIT_NEWSLETTER_FORM_ID}/subscriptions`, {
          method: "POST",
          headers: { Accept: "application/json" },
          body,
          keepalive: true,
        }).catch(() => {});
      }
      // Only reaches Google if the visitor accepted the cookie banner;
      // otherwise gtag was never loaded and this does nothing.
      window.gtag?.("event", "generate_lead", {
        lead_source: "book",
        ...source,
      });
      setDone(true);
    } catch {
      // A second failure is more likely Kit than a typo. Give them the guide
      // rather than a dead end; the signup is lost either way.
      if (failures >= 1) {
        window.gtag?.("event", "book_signup_failed", source);
        setDone(true);
      } else {
        setFailures(failures + 1);
      }
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div id="get-the-guide" className="rounded-sm bg-cream p-6 sm:p-8">
        <p className="book-serif m-0 text-3xl text-heading">{book.thanks.heading}</p>
        <p className="mt-3 text-base leading-relaxed text-charcoal">
          {book.thanks.body}
          {KIT_SENDS_COPY ? ` ${book.thanks.emailCopy}` : ""}
        </p>
        <a
          href={book.pdfHref}
          download={book.pdfFileName}
          className="mt-5 inline-block rounded-sm bg-btn px-6 py-3.5 text-base font-semibold text-btn-fg transition-colors hover:bg-btn-hover"
        >
          {book.thanks.button}
        </a>
        <div className="mt-8 border-t border-rule pt-6">
          <p className="m-0 text-base leading-relaxed text-charcoal">
            {book.thanks.nextStep.text}
          </p>
          <a
            href={calendlyUrl}
            target="_blank"
            rel="noopener"
            className="mt-3 inline-block font-semibold text-heading underline decoration-accent-line decoration-2 underline-offset-4"
          >
            {book.thanks.nextStep.button}
          </a>
        </div>
      </div>
    );
  }

  const field =
    "mt-1.5 w-full rounded-sm border border-rule bg-paper px-3.5 py-3 text-base text-charcoal outline-none transition-colors focus:border-btn";

  return (
    /* Masked from Clarity's session recordings: these are personal details. */
    <form
      id="get-the-guide"
      onSubmit={submit}
      data-clarity-mask="True"
      className="rounded-sm bg-cream p-6 sm:p-8"
    >
      <p className="book-serif m-0 text-2xl text-heading">{book.form.heading}</p>
      <div className="mt-5 flex flex-col gap-4">
        <p className="m-0">
          <label htmlFor="book-first-name" className="text-sm font-semibold text-heading">
            {book.form.firstNameLabel}
          </label>
          <input
            id="book-first-name"
            name="first_name"
            required
            autoComplete="given-name"
            className={field}
          />
        </p>
        <p className="m-0">
          <label htmlFor="book-last-name" className="text-sm font-semibold text-heading">
            {book.form.lastNameLabel}
          </label>
          <input
            id="book-last-name"
            name="last_name"
            autoComplete="family-name"
            className={field}
          />
        </p>
        <p className="m-0">
          <label htmlFor="book-email" className="text-sm font-semibold text-heading">
            {book.form.emailLabel}
          </label>
          <input
            id="book-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={field}
          />
        </p>
      </div>

      {failures > 0 ? (
        <p role="alert" className="mt-4 border-l-2 border-btn pl-4 text-sm text-charcoal">
          {book.form.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={sending}
        className="mt-5 w-full rounded-sm bg-btn px-6 py-3.5 text-base font-semibold text-btn-fg transition-colors hover:bg-btn-hover disabled:opacity-60"
      >
        {sending ? book.form.sending : book.form.button}
      </button>
      <p className="mt-3 mb-0 text-xs leading-relaxed text-muted">{book.form.note}</p>
    </form>
  );
}
