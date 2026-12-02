/**
 * Styles for the review-only draft pages (white.pasadenaworks.com).
 *
 * The drafts don't use Tailwind classes. Tailwind builds the production
 * stylesheet from every word it finds in the project, so new class names in
 * a draft would change the production site even though the draft never ships
 * there. src/app/globals.css tells Tailwind to skip src/review/ and every
 * page.review.tsx, and the drafts style themselves with this sheet instead.
 *
 * Look (2026-12-02, James: "use the existing copy on the site as a style"):
 * the draft pages follow the live pages' look, not a plain document.
 *  - A gray title band (#cccccc, the homepage's gray) with a big black
 *    Arial headline and a bold lead line, like the homepage's opening.
 *  - Full-width bands below it that alternate white, a light gray (#f2f2f2)
 *    and blue, like the live pages' gray and blue bands.
 *  - Red section headings (#ed4545, the live site's red) on light bands;
 *    bold white headings on blue bands; big italic pull quotes.
 *  - The blue is #1a73d4, a slightly deeper shade of the site's #2e92e5:
 *    white text on #2e92e5 is about 3.3:1 contrast, too faint for body
 *    text; on #1a73d4 it is about 4.7:1.
 * Text sizes and widths follow the 2026-12-01 design review: text lines
 * capped at 40rem (about 70 characters), body 18px with 1.6 line height,
 * list bullets visible. Every class starts with "rvd-".
 */
export const DRAFT_CSS = `
.rvd{background:#fff;color:#414141;font-family:Arial,Helvetica,sans-serif}
.rvd-wrap{box-sizing:border-box;max-width:980px;margin:0 auto;padding:0 20px}
.rvd p,.rvd h1,.rvd h2,.rvd h3,.rvd ul,.rvd ol,.rvd-quote{max-width:40rem}
.rvd-center{text-align:center}
.rvd-center p,.rvd-center h2,.rvd-center ul{margin-left:auto;margin-right:auto}
.rvd-hero{background:#cccccc;padding:40px 0 36px}
.rvd-eyebrow{margin:0 0 10px;font-size:13px!important;line-height:1.4!important;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#1f2933}
.rvd h1{margin:0 0 14px;font-size:40px;line-height:1.15;font-weight:700;color:#000}
.rvd-lede{margin:0!important;font-size:22px!important;line-height:1.45!important;font-weight:700;color:#414141}
.rvd-band{padding:44px 0}
.rvd-band+.rvd-band{padding-top:44px}
.rvd-white{background:#fff}
.rvd-mist{background:#f2f2f2}
.rvd-blue{background:#1a73d4;color:#fff}
.rvd h2{margin:0 0 14px;font-size:32px;line-height:1.2;font-weight:700;color:#ed4545}
.rvd h2:not(:first-child){margin-top:40px}
.rvd h3{margin:24px 0 8px;font-size:21px;line-height:1.3;font-weight:700;color:#000}
.rvd-blue h2,.rvd-blue h3{color:#fff}
.rvd p,.rvd li{font-size:18px;line-height:1.6}
.rvd p{margin:0 0 16px}
.rvd p:last-child{margin-bottom:0}
.rvd ul,.rvd ol{margin:0 0 16px;padding-left:24px}
.rvd ul{list-style:disc}
.rvd ol{list-style:decimal}
.rvd li{margin:0 0 8px}
.rvd a{color:#0d63d1;text-decoration:underline}
.rvd-blue a{color:#fff}
.rvd-pull{margin:0 auto!important;max-width:44rem!important;text-align:center;font-size:30px!important;line-height:1.3!important;font-weight:700;font-style:italic;color:#000}
.rvd-blue .rvd-pull{color:#fff}
.rvd-cols{display:grid;gap:28px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin:28px 0 0}
.rvd-cols h3{margin-top:0}
.rvd-cols p{font-size:17px}
.rvd-cards{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin:24px 0 0}
.rvd-card{border-top:4px solid #ed4545;padding:18px 0 0}
.rvd-card h3{margin-top:0}
.rvd-card h3 a{color:#000;text-decoration:none}
.rvd-card h3 a:hover,.rvd-card h3 a:focus-visible{text-decoration:underline}
.rvd .rvd-steps{counter-reset:step;list-style:none;padding:0;max-width:none;display:grid;gap:28px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.rvd-steps li{counter-increment:step;margin:0}
.rvd-steps h3::before{content:"#" counter(step) " "}
.rvd-steps p{font-size:17px}
.rvd-quote{margin:24px 0;padding:16px 20px;border-left:4px solid #ed4545;background:#fff;font-style:italic}
.rvd-cta{margin:0;padding:28px 0 36px;border-top:1px solid #e3e3e3}
.rvd-cta p{margin:0 auto!important;text-align:center}
.rvd-cta a{font-weight:700}
.rvd-q{margin:0 0 28px;padding:0 0 20px;border-bottom:1px solid #e3e3e3;scroll-margin-top:110px}
.rvd-q h2{margin-top:0;font-size:22px;color:#3e569e}
.rvd-q .rvd-meta{font-size:15px;color:#555}
.rvd-gap{background:#fff3a3;color:#1f2933!important;text-decoration:none!important;border-bottom:2px dotted #b38f00;padding:0 2px;border-radius:2px}
.rvd-gap:hover,.rvd-gap:focus-visible{background:#ffe766}
@media (max-width:640px){.rvd h1{font-size:30px}.rvd-lede{font-size:19px!important}.rvd h2{font-size:26px}.rvd h3{font-size:19px}.rvd p,.rvd li{font-size:17px}.rvd-pull{font-size:24px!important}.rvd-band{padding:32px 0}.rvd-hero{padding:28px 0}}
`;