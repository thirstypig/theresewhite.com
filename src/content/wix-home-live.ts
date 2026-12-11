import { wixHomeCurrent } from "./wix-home-current";

/**
 * The live Wix homepage's words as of 2026-12-11, for the test site's own
 * homepage at `/`. Every word is copied exactly as www.theresewhite.com
 * shows it, oddities included (spaced ellipses, the double space after
 * "A mutual commitment.", "Click Here").
 *
 * Built on `wix-home-current.ts` (the 2026-11-20 capture) because the words
 * changed in only one place since then, the calculator section:
 *  - 2026-12-01: the heading went from "What is that / unresolved workplace
 *    conflict / really costing?" to Title Case.
 *  - 2026-12-10 (Therese, found 2026-12-11): the heading gained
 *    "Never-Ending", a line "You'll probably be surprised." appeared under the
 *    button, and a laptop photo was added on the right (see
 *    `calculator.photo`).
 * The free guide's cover picture also differs from the one that file names
 * (see `guide.cover`). That file is left as it is, because James's
 * design sample at /stylebible/home/ is pinned to it.
 *
 * `wix-home.ts` (the October 18 capture) also stays: the style bible pages
 * and the homepage video still read from it.
 */
export const wixHomeLive = {
  ...wixHomeCurrent,
  capturedOn: "2026-12-11",
  calculator: {
    ...wixHomeCurrent.calculator,
    costTitle: ["What's That Never-Ending", "Unresolved Workplace Conflict", "Actually Costing You?"],
    /** Shown under the button, above the fine print. */
    afterButton: "You'll probably be surprised.",
    /**
     * Wix shows a photo from its free library (media id
     * 20371a167944413589d6dc0e902cd367). It is Carlos Muza's laptop photo on
     * Unsplash (images.unsplash.com/photo-1460925895917-afdab827c52f), which
     * the Unsplash license lets any site use, so this copy was downloaded
     * from Unsplash, not from Wix. Wix gives it no description (alt=""), and
     * it is decorative, so it stays without one.
     */
    photo: {
      src: "/wix/home/calculator-laptop.webp",
      width: 798,
      height: 568,
      alt: "",
    },
  },
  guide: {
    ...wixHomeCurrent.guide,
    /**
     * The cover Wix shows in this section is not the book page's cover
     * (public/book/cover.webp) but an earlier black and light-blue version
     * Therese uploaded on 2026-10-29 (807fad_1baa52aa8d1e4120834f4ad96e223d13~mv2.png),
     * which Wix crops to 222 x 290.
     */
    cover: {
      src: "/wix/home/free-guide-cover.webp",
      width: 444,
      height: 580,
      alt: wixHomeCurrent.guide.cover.alt,
    },
  },
} as const;

/**
 * The round blue icons, now drawn bare on the blue bands at 120 x 120
 * pixels (in October they sat on white cards, so the old files have a white
 * square around them).
 *
 * On Wix these are now Wix's own vector clip art, which is licensed for use
 * on Wix sites only, so they are not copied here. Instead these are
 * Therese's own uploads of the same symbols (the Wix media ids below), cut
 * out of their white surround and enlarged from about 80 pixels to 120. They
 * look slightly softer than Wix's vector versions.
 */
export const wixHomeLiveIcons = {
  reasons: [
    // 1d1667_d30d28f0ec88425ab0d44c208c0ded78~mv2.png
    "/wix/home/reason-1-briefcase.webp",
    // 1d1667_c06a2648dbbd4cef95d5d860d1f189b4~mv2.png
    "/wix/home/reason-2-thumbs-up.webp",
    // 1d1667_ea0b852bff894ed49e513483e3b8f2d2~mv2.png
    "/wix/home/reason-3-pencil-ruler.webp",
  ],
  steps: [
    // 1d1667_a78617fb1a54487e89506e5f10713e6e~mv2.png
    "/wix/home/blueprint-1-interviews.webp",
    // 1d1667_dabcce72c622447e97967db92d781126~mv2.png
    "/wix/home/blueprint-2-mediation.webp",
    // 1d1667_c78c38ffa34d405b896dfa46f555e528~mv2.png
    "/wix/home/blueprint-3-agreement.webp",
    // 1d1667_03d4d22c47b54f4f863457805b94e58c~mv2.png
    "/wix/home/blueprint-4-follow-up.webp",
  ],
} as const;
