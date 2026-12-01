import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE_URL } from "@/lib/site-config";
import { formatPostDate, getAllPosts, getPost, getRecentPosts } from "@/lib/blog";
import { renderMarkdown } from "@/lib/markdown";
import { AUTHOR_HREF, AuthorPhoto, BlogColumn, PostDateAndReadTime, StackedAuthorLine } from "@/components/blog/blog-ui";
import { ShareBar } from "@/components/blog/share-bar";

/**
 * One blog post, at the same address as on Wix: /post/<address>.
 *
 * The site is built ahead of time into plain files, so every post's page has
 * to be known when building. generateStaticParams lists one page per
 * Markdown file in content/posts, and dynamicParams = false makes any other
 * /post/ address a 404 instead of an attempt to build it on request, which a
 * static host cannot do.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

type Props = { params: Promise<{ slug: string }> };

/**
 * Each post's own title and sharing card. The description is the start of
 * the post, cut at a word near 155 characters, because Wix set no separate
 * description for these posts.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return pageMetadata({ title: post.title, description: shortDescription(post.excerpt), path: `/post/${post.slug}` });
}

function shortDescription(text: string): string {
  if (text.length <= 155) return text;
  return `${text.slice(0, 155).replace(/\s+\S*$/, "")}…`;
}

/**
 * Laid out from www.theresewhite.com/post/… as measured on 2026-12-01 at
 * 1,440 pixels wide, after Therese restyled the Wix blog: a thin-bordered
 * card inside a white 980-pixel column on the cream page, text 740 pixels
 * wide and 100 pixels in from the card's
 * edge, everything in Arial. The title is 40px on 50px lines in charcoal,
 * then the cover picture at the full 740 pixels, then the body in black 18px
 * on 27px lines with one blank line (27px) between paragraphs and list
 * items. Below the card, "Recent Posts" shows the newest other posts, each
 * as a picture over its title.
 *
 * Left out, because they need Wix's servers: the star ratings, view and
 * comment counts, the like heart, the "more" menu (three dots), and the
 * comments box. The share icons stay, since they are plain links.
 */
export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const recent = getRecentPosts(post.slug);
  const url = `${SITE_URL}/post/${post.slug}/`;

  return (
    <BlogColumn page="cream">
      <div className="bg-white pb-8 md:px-[20px] md:pt-[20px] md:pb-[45px]">
        <article className="border-[rgba(65,65,65,0.1)] bg-white px-[18px] pt-[30px] pb-5 text-[#414141] md:border md:px-[99px] md:pt-[59px] md:pb-[40px]">
          {/* Phone: name above date. */}
          <div className="md:hidden">
            <StackedAuthorLine post={post} />
          </div>
          {/* Wider screens: one line, "L. Therese White · Oct 15 · 1 min read". */}
          <div className="hidden items-center gap-3 text-[14px] leading-[21px] md:flex">
            <AuthorPhoto />
            <p>
              <Link href={AUTHOR_HREF} className="hover:text-[#566fb8]">
                {post.author}
              </Link>
              <span aria-hidden="true" className="mx-[5px]">
                ·
              </span>
              <PostDateAndReadTime post={post} />
            </p>
          </div>

          <h1 className="mt-3 text-[26px] leading-[1.3] font-normal md:mt-[18px] md:text-[40px] md:leading-[50px]">{post.title}</h1>
          {post.updated ? (
            <p className="mt-3 text-[14px] leading-[21px] md:mt-[12px]">
              Updated: <time dateTime={post.updated}>{formatPostDate(post.updated, { dropCurrentYear: true })}</time>
            </p>
          ) : null}

          {post.coverImage && (
            <Image
              src={post.coverImage.src}
              width={post.coverImage.width}
              height={post.coverImage.height}
              alt={post.coverImage.alt}
              priority
              sizes="(min-width: 960px) 740px, 100vw"
              className="mt-6 h-auto w-full md:mt-[30px]"
            />
          )}

          <div
            className="mt-6 text-[16px] leading-[24px] break-words text-black md:mt-[30px] md:text-[18px] md:leading-[27px] [&_a]:text-[#566fb8] [&_a:hover]:underline [&_li]:pl-[6px] [&_li+li]:mt-6 md:[&_li+li]:mt-[27px] [&_ol]:ml-[30px] [&_ol]:list-decimal [&_strong]:font-bold [&_ul]:ml-[30px] [&_ul]:list-disc [&>*+*]:mt-6 md:[&>*+*]:mt-[27px]"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }}
          />

          <div className="mt-[47px] border-y border-[rgba(65,65,65,0.2)] md:mt-[40px]">
            <ShareBar url={url} title={post.title} />
          </div>
        </article>

        {recent.length > 0 && (
          <section aria-labelledby="recent-posts" className="mt-[30px] px-[18px] md:mt-[47px] md:px-0">
            <div className="flex items-baseline justify-between">
              <h2 id="recent-posts" className="text-[18px] leading-[27px] font-normal text-[#414141]">
                Recent Posts
              </h2>
              <Link href="/blog" className="text-[14px] leading-[21px] text-[#414141] hover:text-[#566fb8]">
                See All
              </Link>
            </div>
            <ul className="m-0 mt-5 grid list-none gap-4 p-0 sm:grid-cols-2 md:mt-[24px] md:grid-cols-3 md:gap-[36px]">
              {recent.map((p) => (
                <li key={p.slug}>
                  <article className="relative flex h-full flex-col border border-[rgba(65,65,65,0.12)] bg-white text-[#414141]">
                    {p.coverImage && (
                      <Image
                        src={p.coverImage.src}
                        width={p.coverImage.width}
                        height={p.coverImage.height}
                        alt=""
                        sizes="(min-width: 768px) 289px, 100vw"
                        className="aspect-[289/162] w-full object-cover"
                      />
                    )}
                    <h3 className="line-clamp-2 px-[24px] pt-[20px] pb-[56px] text-[18px] leading-[1.2] font-normal">
                      <Link href={`/post/${p.slug}`} className="after:absolute after:inset-0 hover:text-[#566fb8]">
                        {p.title}
                      </Link>
                    </h3>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </BlogColumn>
  );
}
