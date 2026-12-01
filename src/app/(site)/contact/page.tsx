import type { Metadata } from "next";
import Image from "next/image";
import { pageMetadata } from "@/lib/page-metadata";
import { calendlyUrl } from "@/content/wix/chrome";
import { wixContact as c } from "@/content/wix/contact";

/**
 * The Wix Contact page.
 *
 * Decided 2026-10-17: Contact leads with Calendly, as on Wix, and the emailed
 * contact form comes off this page. The form itself
 * (src/components/contact-form.tsx) and its thank-you page stay in the
 * project, unused here, in case Therese wants a second way in.
 *
 * Therese restyled the Wix page after October. Measured on the live page at
 * 1,440 wide on 2026-12-01:
 * - The whole page is cream (#F4EFEB) down to the footer.
 * - On top, a row of four details 245 pixels apart: Mailing Address, Phone,
 *   Email and Connect (a LinkedIn icon), each under a small line icon, with
 *   labels in bold Arial 24px and details in Arial 18 to 20px. A short
 *   charcoal rule follows. Wix draws the icons with its own clip art, which
 *   is licensed for Wix sites only, so the line icons here are drawn for this
 *   site in the same spirit.
 * - The big "Contact" heading is gone. The page now opens on the subtitle in
 *   bold black Arial 36px, which is this page's main heading, and the two
 *   reassurance lines in bold charcoal Arial 30px.
 * - The five questions (Arial 26px lead-in, 22px bullets) on the left, the
 *   chalkboard picture on the right in a 4px electric-blue (#1D2CF3) frame
 *   with a drop shadow, 317 x 235 with its frame.
 * - "Schedule Your Assessment" is now a blue (#2E92E5) rounded button, 341 x
 *   45, with plain white Arial 16px, opening Calendly in a new tab.
 * - The urgent note is bold alert red (#ED4545), 20px. On Wix only the email
 *   address in it is a link; here the phone number is a link too, so a phone
 *   can call it with one tap. It keeps the red and has no underline, so the
 *   line looks the same as on Wix.
 *
 * The search and link-preview description used to offer "send a note"
 * through the form. With the form gone, it now points to booking a call.
 */
export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Schedule your confidential conflict assessment: 30 to 45 minutes, real work, no sales pitch or pressure, no charge. Urgent? Call (323) 291-4813.",
  path: "/contact",
});

/** Simple line icons, 30px, charcoal, for the row of contact details. */
function Icon({ name }: { name: "pin" | "phone" | "mail" | "thumb" }) {
  const paths = {
    pin: "M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 1 1 13 0C18.5 14.8 12 21 12 21z M12 12.3a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
    phone: "M6.6 3.5l2.6 3.7-1.7 1.9a11.4 11.4 0 0 0 7.4 7.4l1.9-1.7 3.7 2.6-1.4 2.6c-.4.7-1.2 1.1-2 .9C10.9 19.6 4.4 13.1 3.1 6.9c-.2-.8.2-1.6.9-2l2.6-1.4z",
    mail: "M3.5 6h17v12h-17z M3.5 6l8.5 7 8.5-7",
    thumb: "M7.5 10.5v9h-3v-9z M7.5 10.5l3.6-6.4c.9 0 2.4.6 2.4 2.4v3.5h5.1c1 0 1.7.9 1.5 1.9l-1.3 6.1c-.2.8-.9 1.5-1.8 1.5H7.5",
  };
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" className="mx-auto">
      <path d={paths[name]} fill="none" stroke="#414141" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export default function ContactPage() {
  const i = c.info;
  const label = "mt-2 text-[20px] leading-[1.2] font-bold text-[#414141] md:mt-[16px] md:text-[24px]";
  return (
    <div className="bg-[#f4efeb]">
      {/* The row of four contact details. */}
      <div className="mx-auto max-w-[980px] px-5 pt-6 md:px-0 md:pt-[88px]">
        <ul className="grid grid-cols-2 gap-y-8 text-center text-[#414141] md:ml-[2px] md:grid-cols-[245px_245px_245px_245px]">
          <li>
            <Icon name="pin" />
            <p className={label}>{i.address.label}</p>
            <p className="mt-2 text-[17px] leading-[1.8] md:mt-[12px] md:text-[20px] md:leading-[36px]">
              {i.address.lines[0]}
              <br />
              {i.address.lines[1]}
            </p>
          </li>
          <li>
            <Icon name="phone" />
            <p className={label}>{i.phone.label}</p>
            <p className="mt-2 text-[17px] md:mt-[15px] md:text-[20px]">
              <a href={i.phone.href} className="underline underline-offset-2 hover:text-black">
                {i.phone.text}
              </a>
            </p>
          </li>
          <li>
            <Icon name="mail" />
            <p className={label}>{i.email.label}</p>
            <p className="mt-2 text-[15px] md:mt-[15px] md:text-[18px]">
              <a href={i.email.href} className="underline underline-offset-2 hover:text-black">
                {i.email.text}
              </a>
            </p>
          </li>
          <li>
            <Icon name="thumb" />
            <p className={label}>{i.connect.label}</p>
            <p className="mt-2 md:mt-[12px]">
              <a
                href={i.connect.linkedIn}
                target="_blank"
                rel="noopener"
                aria-label={i.connect.linkedInLabel}
                className="inline-flex h-[25px] w-[25px] items-center justify-center rounded-full bg-black text-[13px] leading-none font-bold text-white hover:bg-[#0d63d1]"
              >
                in
              </a>
            </p>
          </li>
        </ul>
        <hr aria-hidden="true" className="mx-auto mt-8 w-[220px] border-0 border-t-[3px] border-[#282626] md:mt-[17px] md:ml-[284px] md:w-[372px]" />
      </div>

      <div className="mx-auto max-w-[968px] px-5 pt-8 pb-10 md:px-0 md:pt-[30px] md:pb-[52px] xl:px-0">
        <header className="text-center">
          <h1 className="text-[26px] leading-[1.15] font-bold text-black md:text-[36px] md:leading-[36px]">{c.subtitle}</h1>
          <p className="mt-6 text-[21px] leading-[1.3] font-bold text-[#414141] md:mt-[43px] md:text-[30px] md:leading-[36px]">
            {c.reassurance[0]}
            <br />
            {c.reassurance[1]}
          </p>
        </header>

        <div className="mt-8 flex flex-col gap-8 md:mt-[38px] md:flex-row md:items-start md:justify-between">
          <div className="md:w-[580px]">
            <p className="text-[20px] leading-[1.4] text-[#414141] md:text-[26px] md:leading-[36.4px]">{c.questionsIntro}</p>
            <ul className="list-disc pl-[34px] text-[18px] leading-[1.4] text-[#414141] md:pl-[40px] md:text-[22px] md:leading-[30.8px]">
              {c.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </div>

          <div className="mx-auto w-full max-w-[317px] shrink-0 overflow-hidden rounded-[3px] border-4 border-[#1d2cf3] shadow-[0_0_3px_rgba(0,0,0,0.5),0_10px_12px_-6px_rgba(0,0,0,0.55)] md:mx-0 md:-mt-[18px] md:mr-[58px] md:w-[317px]">
            <Image
              src={c.image.src}
              width={c.image.width}
              height={c.image.height}
              alt={c.image.alt}
              sizes="(min-width: 768px) 309px, 90vw"
              className="block aspect-[309/227] h-auto w-full object-cover"
              priority
            />
          </div>
        </div>

        <div className="mt-8 space-y-6 text-[18px] leading-[1.4] md:mt-[45px] md:space-y-[31px] md:text-[22px] md:leading-[30.8px]">
          <p className="text-black">{c.closing[0]}</p>
          <p className="text-[#414141]">{c.closing[1]}</p>
        </div>

        <p className="mt-10 flex justify-center md:mt-[46px] md:ml-[243px] md:justify-start">
          <a
            href={calendlyUrl}
            target="_blank"
            rel="noopener"
            className="inline-flex h-[45px] w-full max-w-[341px] items-center justify-center rounded-full bg-[#2e92e5] px-6 text-[16px] text-white transition-colors duration-[400ms] hover:bg-[#ed4545] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0d63d1]"
          >
            {c.scheduleLink}
          </a>
        </p>

        <div className="mt-6 text-center text-[16px] leading-[1.3] md:mt-[37px] md:text-[20px] md:leading-[25.2px]">
          <p className="font-bold text-[#ed4545]">
            {c.urgent.before}
            <a href={c.urgent.phoneHref} className="hover:underline">
              {c.urgent.phone}
            </a>
            {c.urgent.middle}
            <a href={c.urgent.emailHref} className="underline">
              {c.urgent.email}
            </a>
            {c.urgent.after}
          </p>
          <p className="text-black">{c.urgentFollowUp}</p>
        </div>
      </div>
    </div>
  );
}
