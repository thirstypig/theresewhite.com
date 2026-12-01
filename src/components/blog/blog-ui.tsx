import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog";

/**
 * The pieces the blog page and the post pages share, copied from the Wix
 * blog as it stood on 2026-12-01.
 *
 * Therese restyled the Wix blog in October and November: every text is now
 * Arial (it was Forum, with Caudex titles), in the site's charcoal
 * (#414141), and each post has a cover picture. The blog page sits on gray
 * (#C7C7C7), the post pages on cream (#F4EFEB), both inside a 980-pixel
 * white column. The old "Therese's Triple Newsletter Archive" menu line is
 * gone; the blog page's heading is now "Therese's Field Notes".
 */

/** The author photo Wix shows beside her name, 32 pixels round. */
export const authorPhoto = {
  src: "/wix/blog/therese-white-author-photo.webp",
  width: 206,
  height: 220,
  alt: "L. Therese White, smiling, in a white jacket and glasses",
};

/**
 * Wix links the author's name and photo to her Wix member profile, which
 * cannot exist off Wix. Here they go to her About page instead.
 */
export const AUTHOR_HREF = "/about-therese";

export function AuthorPhoto() {
  return (
    <Link href={AUTHOR_HREF} className="relative z-10 block size-8 shrink-0 overflow-hidden rounded-full">
      <Image
        src={authorPhoto.src}
        width={authorPhoto.width}
        height={authorPhoto.height}
        alt={authorPhoto.alt}
        className="size-8 object-cover"
      />
    </Link>
  );
}

/** The 980-pixel white column, on gray (blog page) or cream (posts). */
export function BlogColumn({ page, children }: { page: "gray" | "cream"; children: React.ReactNode }) {
  return (
    <div className={page === "gray" ? "bg-[#c7c7c7]" : "bg-[#f4efeb]"}>
      <div className="mx-auto max-w-[980px]">{children}</div>
    </div>
  );
}

/** "Oct 22 · 1 min read", with the year only when it is not this year, as on Wix. */
export function PostDateAndReadTime({ post }: { post: Post }) {
  return (
    <>
      <time dateTime={post.date}>{formatPostDate(post.date, { dropCurrentYear: true })}</time>
      <span aria-hidden="true" className="mx-[7px]">
        ·
      </span>
      <span>{post.readTimeMinutes} min read</span>
    </>
  );
}

/**
 * The author line as the blog page draws it: photo, then her name above the
 * date and read time, all 12px.
 */
export function StackedAuthorLine({ post }: { post: Post }) {
  return (
    <div className="flex items-center gap-[10px] text-[12px] leading-[16px] text-[#414141]">
      <AuthorPhoto />
      <div>
        <Link href={AUTHOR_HREF} className="relative z-10 hover:text-[#566fb8]">
          {post.author}
        </Link>
        <div>
          <PostDateAndReadTime post={post} />
        </div>
      </div>
    </div>
  );
}

/**
 * A thin rule where Wix shows a post's view count, comment count and like
 * heart. Those need Wix's servers, so they are left out; the rule stays so
 * the card keeps its Wix shape.
 */
export function CardFooterRule() {
  return <div aria-hidden="true" className="mt-auto hidden h-[34px] border-t border-[rgba(65,65,65,0.2)] md:block" />;
}
