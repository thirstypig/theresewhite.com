import type { Metadata } from "next";
import Image from "next/image";
import { WixButton } from "@/components/wix/wix-ui";
import { WixHomeVideo } from "@/components/wix-home-video";
import { wixHomeImages } from "@/content/wix-home";
import { wixHomeLive, wixHomeLiveIcons } from "@/content/wix-home-live";
import { pageMetadata, SITE_TITLE, SITE_DESCRIPTION } from "@/lib/page-metadata";

/*
 * The homepage needs its own metadata even though the root layout already
 * describes the site. Without it, the opengraph-image.tsx file convention
 * attaches to the root segment and wins over anything the layout sets, so
 * the homepage alone would advertise the extensionless /opengraph-image
 * path that GitHub Pages serves as application/octet-stream.
 *
 * A page-level openGraph replaces the parent's, which is how every other
 * page already gets /og.png. This puts the homepage on the same footing.
 */
export const metadata: Metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
});

/*
 * A near-exact copy of the live Wix homepage at www.theresewhite.com as it
 * stood on 2026-12-01 (James's decision of 2026-10-18: the first build
 * matches the current site, words unchanged; the redesign comes later).
 * Every word comes from src/content/wix-home-live.ts, and every picture
 * from public/wix/home/ and public/book/.
 *
 * Therese rebuilt the Wix page in November. It is now eight full-width
 * bands that alternate gray (#CCCCCC) and bright blue (#2E92E5):
 *   1. the opening (gray), 2. the quote and the video (blue),
 *   3. the calculator (gray), 4. "What To Know Before We Talk" (blue),
 *   5. the free guide (gray), 6. the three reasons (blue),
 *   7. the panel memberships (gray), 8. the blueprint (blue).
 * The "Schedule Your" band that used to close the page now sits in the
 * site footer on every page (src/components/wix/wix-footer.tsx).
 *
 * How to read the sizes below. Wix pins every element at a fixed spot on a
 * 980-pixel-wide grid. From 1,024 pixels wide up ("lg:" in the class names),
 * this page puts each element where Wix draws it at 1,440 pixels wide,
 * measured on 2026-12-01 (left edge and top of each element, relative to the
 * grid and to its band). Below that it stacks in one column at the real
 * screen width and keeps reading text at 15 pixels or larger (ruling of
 * 2026-10-17).
 */

/** Wix's stat pill: a stretched rounded rectangle, so its corners are oval. */
const pill =
  "flex items-center justify-center bg-[#3d9be9] text-center font-bold text-white tracking-[0.03em] rounded-[30px/16px] lg:rounded-[45px/26px]";

/** The short charcoal rule Wix draws above and below buttons. */
const rule = "border-0 border-t-[3px] border-[#282626]";

const GRAY = "bg-[#cccccc]";
const BLUE = "bg-[#2e92e5]";

/**
 * Logos and their frames shrink with the screen below 1,012 pixels wide,
 * keeping Wix's proportions.
 */
const shrink = (px: number) => `min(${px}px, calc((100vw - 32px) * ${px} / 980))`;

/** Splits a sentence after a phrase, to copy a line break Wix forces. */
function splitAfter(text: string, phrase: string): string[] {
  const at = text.indexOf(phrase);
  if (at < 0) return [text];
  const end = at + phrase.length;
  return [text.slice(0, end), text.slice(end).trimStart()];
}

export default function HomePage() {
  const { hero, cta, quoteBand, calculator, beforeWeTalk, guide, reasons, panels, blueprint } = wixHomeLive;
  const img = wixHomeImages;
  const [disclosureLabel, disclosureRest] = splitAfter(quoteBand.disclosure, "FULL DISCLOSURE:");

  return (
    <>
      {/* 1. The opening: the line, the headline, the promise, the portrait. */}
      <section className={`relative overflow-hidden ${GRAY}`}>
        <div className="relative mx-auto max-w-[980px] px-4 pt-5 pb-8 lg:h-[684px] lg:p-0">
          <Image
            src={img.portrait.src}
            width={img.portrait.width}
            height={img.portrait.height}
            alt={img.portrait.alt}
            priority
            sizes="(min-width: 1024px) 575px, 45vw"
            className="absolute top-4 right-0 h-[min(440px,115vw)] w-[44%] max-w-[330px] object-cover object-[50%_0%] lg:top-[39px] lg:left-[437px] lg:h-[587px] lg:w-[575px] lg:max-w-none"
          />

          <div className="relative z-10 w-[56%] lg:absolute lg:top-[39px] lg:left-[17px] lg:w-[640px]">
            <p className="text-[15px] leading-[1.3] font-bold text-[#414141] lg:w-[482px] lg:text-[22px] lg:leading-[25px]">
              {hero.eyebrow}
            </p>
            <h1 className="mt-2 text-[21px] leading-[1.25] font-bold text-black lg:mt-[11px] lg:text-[40px] lg:leading-[46px]">
              {hero.headline}
            </h1>
            {/* 580, not Wix's 575: Wix's first line measures 575.02px, so a 575px box pushes "conversation" to a fourth line that runs into the stat buttons. */}
            <p className="mt-3 text-[16px] leading-[1.4] font-bold text-[#414141] lg:mt-[13px] lg:w-[580px] lg:text-[26px] lg:leading-[36.4px]">
              {hero.lead}
            </p>
          </div>

          <div className="relative z-10 mt-4 flex w-[56%] flex-col items-center gap-2 lg:absolute lg:top-[303px] lg:left-[46px] lg:mt-0 lg:w-auto lg:flex-row lg:gap-[14px]">
            <p className={`${pill} h-[44px] w-[132px] px-3 text-[13px] leading-tight lg:h-[72px] lg:w-[206px] lg:px-8 lg:text-[20px]`}>
              {hero.stats[0].figure}
              <br />
              {hero.stats[0].label}
            </p>
            <p className={`${pill} h-[44px] w-[132px] px-3 text-[13px] leading-tight lg:h-[72px] lg:w-[216px] lg:px-4 lg:text-[20px]`}>
              {hero.stats[1].figure} {hero.stats[1].label}
            </p>
          </div>

          <hr aria-hidden="true" className={`hidden lg:absolute lg:top-[407px] lg:left-[143px] lg:block lg:w-[222px] ${rule}`} />

          <div className="relative z-10 mt-5 flex w-[56%] flex-col items-center lg:absolute lg:top-[440px] lg:left-[67px] lg:mt-0 lg:w-[382px]">
            <p className="text-center text-[15px] leading-[1.25] font-bold text-[#414141] lg:text-[24px] lg:leading-[28px]">
              {cta.lines[0]}
              <br />
              {cta.lines[1]}
            </p>
          </div>
          <div className="relative z-10 mt-3 flex w-[56%] justify-center lg:absolute lg:top-[522px] lg:left-[106px] lg:mt-0 lg:w-[341px]">
            <WixButton href={cta.href}>{cta.button}</WixButton>
          </div>

          <hr aria-hidden="true" className={`hidden lg:absolute lg:top-[656px] lg:left-[143px] lg:block lg:w-[222px] ${rule}`} />
        </div>
      </section>

      {/* 2. The quote, the AI-avatar video, and the disclosure under it. */}
      <section className={`${BLUE} px-4 pt-5 pb-8 lg:h-[662px] lg:px-0 lg:pt-[20px] lg:pb-0`}>
        <div className="mx-auto max-w-[980px]">
          <div className="text-center font-bold">
            <p className="text-[18px] leading-[1.35] text-white lg:text-[28px] lg:leading-[39.2px]">{quoteBand.lead}</p>
            <p className="mt-1 text-[22px] leading-[1.35] text-black italic lg:mt-[3px] lg:text-[45px] lg:leading-[63px]">
              {quoteBand.quote}
            </p>
            <p className="mt-1 text-[18px] leading-[1.35] text-white lg:mt-0 lg:text-[28px] lg:leading-[39.2px]">{quoteBand.tail}</p>
          </div>

          <div className="mx-auto mt-5 max-w-[704px] lg:mt-[3px] lg:ml-[139px] lg:w-[704px]">
            <WixHomeVideo />
          </div>

          <p className="mt-4 text-[15px] leading-[1.4] font-bold text-black lg:mt-[17px] lg:ml-[139px] lg:w-[704px] lg:text-[22px] lg:leading-[30.8px]">
            <span className="text-[#ed4545]">{disclosureLabel}</span> {disclosureRest}
          </p>
        </div>
      </section>

      {/* 3. The cost calculator: the red question with the offer under it on
          the left, a laptop photo on the right. Positions measured from the
          live Wix page at 1,440 pixels wide on 2026-12-11. */}
      <section className={`${GRAY} px-4 pt-6 pb-7 lg:h-[497px] lg:p-0`}>
        <div className="mx-auto flex max-w-[980px] flex-col items-center text-center font-bold text-[#414141] lg:relative lg:h-full">
          <div className="flex flex-col items-center lg:absolute lg:top-[31px] lg:left-0 lg:w-[540px]">
            <h2 className="text-[26px] leading-[1.25] text-[#ed4545] lg:text-[36px] lg:leading-[45px]">
              {calculator.costTitle.map((line, i) => (
                <span key={line} className="lg:block lg:whitespace-nowrap">
                  {i > 0 && " "}
                  {line}
                </span>
              ))}
            </h2>
            <p className="mt-4 text-[20px] leading-[1.3] lg:mt-[21px] lg:text-[24px] lg:leading-[30px]">
              {calculator.tryLead}
              <em className="text-[#ed4545]">{calculator.tryName}</em>
            </p>
            <p className="mt-1 text-[17px] leading-[1.4] lg:mt-[11px] lg:text-[20px] lg:leading-[31px]">
              {calculator.body.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <div className="mt-3 flex w-full justify-center lg:mt-[4px]">
              <WixButton href={calculator.href}>{calculator.button}</WixButton>
            </div>
            <p className="mt-3 text-[17px] leading-[1.4] lg:mt-[19px] lg:text-[20px] lg:leading-[24px]">
              {calculator.afterButton}
            </p>
            <p className="mt-1 text-[13px] leading-[1.4] font-normal lg:mt-0 lg:text-[14px]">
              {calculator.fineprint}
            </p>
          </div>
          <Image
            src={calculator.photo.src}
            width={calculator.photo.width}
            height={calculator.photo.height}
            alt={calculator.photo.alt}
            sizes="(min-width: 1024px) 399px, 100vw"
            className="mt-5 h-auto w-full max-w-[399px] lg:absolute lg:top-[96px] lg:left-[557px] lg:mt-0 lg:h-[283px] lg:w-[399px] lg:object-cover"
          />
        </div>
      </section>

      {/* 4. What To Know Before We Talk. */}
      <section className={`${BLUE} px-4 pt-6 pb-8 lg:h-[379px] lg:px-0 lg:pt-[27px] lg:pb-0`}>
        <div className="mx-auto max-w-[980px]">
          <h2 className="text-center text-[23px] leading-[1.35] font-bold text-white lg:text-[35px] lg:leading-[49px]">
            {beforeWeTalk.title}
          </h2>
          <ul className="mt-2 list-disc pl-5 text-[15px] leading-[1.4] text-white lg:mt-0 lg:ml-[17px] lg:w-[918px] lg:pl-[26px] lg:text-[24px] lg:leading-[33.6px]">
            {beforeWeTalk.items.map((item, i) => (
              <li key={i}>
                {"text" in item ? (
                  item.text
                ) : (
                  <>
                    {item.before}
                    <strong className="italic">{item.strong}</strong>
                    {item.after}
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. The free guide, with its cover on the right. */}
      <section className={`${GRAY} px-4 pt-6 pb-8 lg:h-[398px] lg:p-0`}>
        <div className="mx-auto flex max-w-[980px] flex-col items-center text-[#414141] lg:relative lg:block lg:h-full">
          <div className="text-center lg:absolute lg:top-[25px] lg:left-[12px] lg:w-[760px] lg:text-left">
            <p className="text-[18px] leading-[1.3] font-bold lg:text-[24px] lg:leading-[28px]">
              {guide.label}
              <em>{guide.name}</em>
            </p>
            <p className="mt-1 text-[15px] leading-[1.3] font-bold italic lg:mt-0 lg:text-[20px] lg:leading-[23px]">{guide.subtitle}</p>
          </div>
          <h2 className="mt-4 text-center text-[26px] leading-[1.25] font-bold text-[#ed4545] italic lg:absolute lg:top-[98px] lg:left-[32px] lg:mt-0 lg:text-left lg:text-[36px] lg:leading-[41px] lg:whitespace-nowrap">
            {guide.title}
          </h2>
          <Image
            src={guide.cover.src}
            width={guide.cover.width}
            height={guide.cover.height}
            alt={guide.cover.alt}
            sizes="(min-width: 1024px) 222px, 180px"
            className="mt-4 h-auto w-[180px] lg:absolute lg:top-[84px] lg:left-[733px] lg:mt-0 lg:h-[290px] lg:w-[222px] lg:object-cover"
          />
          <p className="mt-4 text-center text-[16px] leading-[1.4] lg:absolute lg:top-[171px] lg:left-[18px] lg:mt-0 lg:w-[624px] lg:text-left lg:text-[24px] lg:leading-[27.6px]">
            {guide.body}
          </p>
          <hr aria-hidden="true" className={`hidden lg:absolute lg:top-[282px] lg:left-[177px] lg:block lg:w-[222px] ${rule}`} />
          <div className="mt-4 flex w-full justify-center lg:absolute lg:top-[308px] lg:left-[118px] lg:mt-0 lg:w-[341px]">
            <WixButton href={guide.href}>{guide.button}</WixButton>
          </div>
        </div>
      </section>

      {/* 6. Three reasons, in white on the blue band. */}
      <section className={`${BLUE} px-4 pt-6 pb-8 lg:h-[826px] lg:px-0 lg:pt-[47px] lg:pb-0`}>
        <h2 className="text-center text-[22px] leading-[1.25] font-bold text-white lg:text-[50px] lg:leading-[57px]">
          {reasons.title[0]}
          <br />
          {reasons.title[1]}
        </h2>
        <div className="mx-auto mt-6 grid max-w-[980px] gap-8 lg:mt-[20px] lg:grid-cols-3 lg:gap-[26px] lg:px-[20px]">
          {reasons.cards.map((card, ci) => {
            return (
              <article key={card.title[0]}>
                <div className="flex justify-center">
                  <Image src={wixHomeLiveIcons.reasons[ci]} width={240} height={240} alt="" className="h-[96px] w-[96px] lg:h-[120px] lg:w-[120px]" />
                </div>
                <h3 className="mt-2 text-center text-[17px] leading-[1.35] font-bold text-white lg:mt-[20px] lg:text-[20px] lg:leading-[26px]">
                  {card.title.map((line, li) => (
                    <span key={line} className={`block ${ci === 2 && li === 1 ? "italic" : ""}`}>
                      {li > 0 && " "}
                      {line}
                    </span>
                  ))}
                </h3>
                <div className="mt-4 space-y-[1.4em] text-[15px] leading-[1.5] text-white lg:mt-[5px] lg:space-y-[22.4px] lg:text-[16px] lg:leading-[22.4px]">
                  {card.paragraphs.map((para, pi) => (
                    <p key={pi}>{para}</p>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 7. Mediation panel memberships: framed logos on gray. */}
      <section className={`${GRAY} px-4 pt-4 pb-9 lg:h-[762px] lg:px-0 lg:pt-[36px] lg:pb-0`}>
        <div className="mx-auto max-w-[980px]">
          <h2 className="text-center text-[30px] leading-[1.2] font-bold tracking-[0.01em] text-black lg:text-[61px] lg:leading-[70px]">
            {panels.title}
          </h2>
          <ul className="mt-5 grid grid-cols-2 items-center justify-items-center gap-y-4 lg:mt-[44px] lg:gap-y-[20px]">
            {img.panelLogos.map((logo, i) => (
              <li key={logo.src}>
                <PanelTile logo={logo} caption={i === 5 ? img.clokeCaption : undefined} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. The Working Peace Blueprint: four numbered steps, white on blue. */}
      <section className={`${BLUE} px-4 pt-6 pb-10 lg:h-[641px] lg:px-0 lg:pt-[35px] lg:pb-0`}>
        <div className="mx-auto max-w-[980px] text-white">
          <h2 className="text-center text-[32px] leading-[1.15] font-bold lg:text-[50px] lg:leading-[42px]">{blueprint.title}</h2>
          <p className="mt-2 text-center text-[20px] leading-[1.4] lg:mt-[6px] lg:text-[30px] lg:leading-[42px]">
            {splitAfter(blueprint.intro, "write their").map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </p>
          <ol className="mt-6 grid gap-8 lg:mt-[36px] lg:grid-cols-4 lg:gap-[18px] lg:px-[14px]">
            {blueprint.steps.map((step, si) => {
              return (
                <li key={step.number}>
                  <div className="flex justify-center">
                    <Image src={wixHomeLiveIcons.steps[si]} width={240} height={240} alt="" className="h-[96px] w-[96px] lg:h-[120px] lg:w-[120px]" />
                  </div>
                  <h3 className="mt-2 text-center text-[20px] leading-[1.3] font-normal tracking-[0.05em] lg:mt-[30px] lg:text-[20px] lg:leading-[27px]">
                    {step.number} {step.title}
                  </h3>
                  <p className="mt-2 text-center text-[15px] leading-[1.45] lg:mt-[26px] lg:text-left lg:text-[14px] lg:leading-[19.6px]">
                    {step.body}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}

/**
 * One panel logo in Wix's "iron" frame: a 12-pixel textured white border,
 * a soft drop shadow, a faint white inner glow, and a screw in each corner.
 */
function PanelTile({
  logo,
  caption,
}: {
  logo: (typeof wixHomeImages.panelLogos)[number];
  caption?: string;
}) {
  const frame = wixHomeImages.tileFrame;
  const screws = ["top-[5px] left-[5px]", "top-[5px] right-[5px]", "bottom-[5px] left-[5px]", "bottom-[5px] right-[5px]"];
  return (
    <div
      className="relative rounded-[2px] bg-white p-[12px] shadow-[0_2px_5px_rgba(0,0,0,0.53)]"
      style={{ backgroundImage: `url(${frame.texture})` }}
    >
      <Image
        src={logo.src}
        width={logo.width}
        height={logo.height}
        alt={logo.alt}
        className="block object-cover"
        style={{ width: shrink(logo.drawnWidth), aspectRatio: `${logo.drawnWidth} / ${logo.drawnHeight}`, height: "auto" }}
      />
      {caption && (
        <span
          className="absolute inset-x-0 text-center font-[family-name:var(--wix-caudex)] leading-[1.4] font-bold whitespace-nowrap text-[#414141]"
          style={{ fontSize: `max(8px, ${shrink(16)})`, bottom: shrink(9) }}
        >
          {caption}
        </span>
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[2px] shadow-[inset_0_0_6px_rgba(255,255,255,0.59),inset_0_1px_0_rgba(255,255,255,0.92),inset_0_0_5px_rgba(255,255,255,0.2)]"
      />
      {screws.map((pos) => (
        <Image
          key={pos}
          src={frame.screw}
          width={15}
          height={15}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute ${pos}`}
        />
      ))}
    </div>
  );
}
