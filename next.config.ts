import type { NextConfig } from "next";

/**
 * Static export, for GitHub Pages.
 *
 * There is no Node server at runtime, which rules out three things:
 *
 *  - Server Actions. The contact form posts to a plain form endpoint instead
 *    (see src/components/contact-form.tsx).
 *  - next/image optimization. Hence `unoptimized`.
 *  - redirects(). GitHub Pages can't issue a 301. The Wix redirect map lives
 *    in DEPLOY.md and comes back at cutover, when the site moves to a host
 *    that can serve them — those URLs only exist on theresewhite.com anyway,
 *    so nothing is lost while we're on a staging subdomain.
 */
/**
 * Review-only pages. A file named `page.review.tsx` is a page only in the
 * review build (SITE_MODE=review), which adds "review.tsx" to the extensions
 * Next.js treats as pages. In the production build it is an ordinary unused
 * file, so the page does not exist there at all. The production config is
 * left exactly as before (no pageExtensions key), so its output is unchanged.
 */
const reviewOnly: Partial<NextConfig> =
  process.env.SITE_MODE === "review"
    ? { pageExtensions: ["review.tsx", "tsx", "ts", "jsx", "js"] }
    : {};

const nextConfig: NextConfig = {
  ...reviewOnly,
  output: "export",

  // Emits /about/index.html so GitHub Pages serves /about/ without a rewrite.
  trailingSlash: true,

  images: {
    unoptimized: true,
  },
};

export default nextConfig;
