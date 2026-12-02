/**
 * Styles for the review-only draft pages (white.pasadenaworks.com).
 *
 * The drafts don't use Tailwind classes. Tailwind builds the production
 * stylesheet from every word it finds in the project, so new class names in
 * a draft would change the production site even though the draft never ships
 * there. src/app/globals.css tells Tailwind to skip src/review/ and every
 * page.review.tsx, and the drafts style themselves with this sheet instead.
 *
 * Content first, design later (James, 2026-12-01): this follows the current
 * Wix-copy look (Arial, charcoal text, navy headings, the Wix blue) and adds
 * nothing new. Every class starts with "rvd-".
 */
export const DRAFT_CSS = `
.rvd{background:#fff;color:#414141;font-family:Arial,Helvetica,sans-serif}
.rvd-wrap{max-width:980px;margin:0 auto;padding:32px 20px 56px}
.rvd-eyebrow{margin:0 0 8px;font-size:14px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#2e92e5}
.rvd h1{margin:0 0 16px;font-size:34px;line-height:1.2;font-weight:700;color:#3e569e}
.rvd h2{margin:40px 0 12px;font-size:26px;line-height:1.25;font-weight:700;color:#3e569e}
.rvd h3{margin:28px 0 8px;font-size:20px;line-height:1.3;font-weight:700;color:#000}
.rvd p,.rvd li{font-size:18px;line-height:1.6}
.rvd p{margin:0 0 16px}
.rvd ul,.rvd ol{margin:0 0 16px;padding-left:24px}
.rvd li{margin:0 0 8px}
.rvd-lede{font-size:21px!important;font-weight:700;color:#414141}
.rvd a{color:#0d63d1;text-decoration:underline}
.rvd-cards{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin:24px 0}
.rvd-card{border:1px solid #d9d9d9;border-radius:8px;padding:20px;background:#f7f7f7}
.rvd-card h3{margin-top:0}
.rvd-steps{counter-reset:step;list-style:none;padding:0}
.rvd-steps li{counter-increment:step;position:relative;padding-left:52px;margin-bottom:20px}
.rvd-steps li::before{content:counter(step);position:absolute;left:0;top:0;width:36px;height:36px;border-radius:50%;background:#2e92e5;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center}
.rvd-quote{margin:24px 0;padding:16px 20px;border-left:4px solid #2e92e5;background:#f3f7fd;font-style:italic}
.rvd-cta{margin:40px 0 0;padding:24px;border-radius:8px;background:#e8e6e6;text-align:center}
.rvd-cta p{font-weight:700}
.rvd-cta a{display:inline-block;margin-top:8px;padding:14px 28px;border-radius:999px;background:#2e92e5;color:#fff;text-decoration:none;font-weight:700;letter-spacing:.04em;text-transform:uppercase;font-size:14px}
.rvd-cta a:hover{background:#ed4545}
.rvd-q{margin:0 0 28px;padding:0 0 20px;border-bottom:1px solid #e3e3e3;scroll-margin-top:110px}
.rvd-q h2{margin-top:0;font-size:22px}
.rvd-q .rvd-meta{font-size:15px;color:#555}
.rvd-gap{background:#fff3a3;color:inherit!important;text-decoration:none!important;border-bottom:2px dotted #b38f00;padding:0 2px;border-radius:2px}
.rvd-gap:hover,.rvd-gap:focus-visible{background:#ffe766}
`;
