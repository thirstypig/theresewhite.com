import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { getAllPosts } from "@/lib/blog";
import { BlogColumn, CardFooterRule, StackedAuthorLine } from "@/components/blog/blog-ui";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description:
    "Therese's Field Notes: short notes from employment mediator L. Therese White on workplace conflict, the well-meant moves that keep it going, and what actually helps.",
  path: "/blog",
});

/**
 * The blog page, a copy of www.theresewhite.com/blog as of 2026-12-01.
 *
 * Measured at 1,440 pixels wide: a gray page (#C7C7C7) with "Therese's Field
 * Notes" centered near the top in bold italic periwinkle (#566FB8) Arial
 * 30px, then a white 980-pixel panel 79 pixels down. In it, one card per
 * post, 32 pixels apart: the cover picture on the left (454 x 341), and on
 * the right the author line, the title in italic Arial 22px, and the first
 * three lines of the post in Arial 14px on 21px lines.
 *
 * Left out, because they need Wix's servers: the view and comment counts,
 * the like heart and the "more" menu (three dots) on each card. The whole
 * card is clickable, as on Wix.
 */
export default function BlogPage() {
  const posts = getAllPosts();
  return (
    <BlogColumn page="gray">
      <h1 className="pt-5 pb-5 text-center text-[24px] leading-[1.2] font-bold text-[#566fb8] italic md:pt-[22px] md:pb-[22px] md:text-[30px]">
        Therese&apos;s Field Notes
      </h1>
      <ul className="m-0 flex list-none flex-col gap-4 bg-white p-0 pb-6 md:gap-[32px] md:px-[20px] md:pt-[22px] md:pb-[22px]">
        {posts.map((post) => (
          <li key={post.slug}>
            <article className="relative flex flex-col border border-[rgba(65,65,65,0.12)] bg-white text-[#414141] md:h-[341px] md:flex-row">
              {post.coverImage && (
                <Image
                  src={post.coverImage.src}
                  width={post.coverImage.width}
                  height={post.coverImage.height}
                  alt={post.coverImage.alt}
                  sizes="(min-width: 768px) 454px, 100vw"
                  className="aspect-[454/341] w-full object-cover md:h-[341px] md:w-[454px] md:shrink-0"
                />
              )}
              <div className="flex flex-1 flex-col px-[18px] pt-5 pb-5 md:px-[35px] md:pt-[26px] md:pb-[22px]">
                <StackedAuthorLine post={post} />
                <h2 className="mt-[14px] text-[20px] leading-[1.3] font-normal italic md:text-[22px] md:leading-[26px]">
                  <Link href={`/post/${post.slug}`} className="after:absolute after:inset-0 hover:text-[#566fb8]">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-3 line-clamp-3 text-[14px] leading-[21px] md:mt-[12px]">{post.excerpt}</p>
                <CardFooterRule />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </BlogColumn>
  );
}
