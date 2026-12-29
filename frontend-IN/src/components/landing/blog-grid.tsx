import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { formatBlogDate, getLandingBlogs } from "@/features/blog/blog.service";
import type { LandingPost } from "@/data/landing";

function toLandingPost(blog: {
  id: string;
  slug: string;
  title: string;
  category: string;
  badgeText?: string;
  publishedAt: string;
  createdBy: string;
  imageUrl: string;
  description?: string;
}): LandingPost {
  const excerpt =
    blog.description
      ?.replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 220) || "";

  return {
    id: blog.id,
    title: blog.title,
    excerpt,
    category: blog.category,
    badgeText: blog.badgeText?.trim() || undefined,
    date: formatBlogDate(blog.publishedAt),
    author: blog.createdBy || "SkinDx Editorial",
    image: blog.imageUrl || "https://placehold.co/800x600/png?text=SkinDx+Journal",
    alt: blog.title,
    href: `/blog/${blog.slug}`,
  };
}

export async function BlogGrid() {
  const blogs = (await getLandingBlogs(5)).slice(0, 5);
  if (blogs.length === 0) {
    return null;
  }

  const posts = blogs.map(toLandingPost);
  const featured = posts[0]!;
  const sidePosts = posts.slice(1, 3);

  return (
    <section
      id="journal"
      className="border-y border-outline-variant/60 bg-white py-16 lg:py-24"
      aria-labelledby="blog-grid-heading"
    >
      <div className="container-page">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
              Clinical Journal
            </span>
            <h2
              id="blog-grid-heading"
              className="mt-1 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
            >
              Skincare Education &amp; Notes
            </h2>
          </div>
          <Link
            href="/blog"
            className="text-[12px] font-semibold tracking-[0.12em] text-charcoal underline underline-offset-4 uppercase transition-colors hover:text-forest-green"
          >
            Explore All Articles
          </Link>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left: Featured Long-Form Story */}
          <article className="flex flex-col overflow-hidden rounded-3xl bg-warm-ivory shadow-sm transition-shadow duration-200 hover:shadow-md lg:col-span-7">
            <Link
              href={featured.href}
              className="relative aspect-[16/10] w-full overflow-hidden bg-surface-container"
            >
              <Image
                src={featured.image}
                alt={featured.alt}
                fill
                className="object-cover transition-transform duration-500 hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
            </Link>
            <div className="flex flex-1 flex-col justify-between gap-3 p-6 lg:p-8">
              <div>
                <span className="text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase">
                  {featured.badgeText || featured.category || "Formulation Notes"} ·{" "}
                  {featured.date}
                </span>
                <h3 className="mt-2 font-display text-[26px] leading-snug font-normal text-charcoal lg:text-[28px]">
                  <Link href={featured.href} className="hover:text-forest-green">
                    {featured.title}
                  </Link>
                </h3>
                {featured.excerpt ? (
                  <p className="mt-2 line-clamp-3 text-[14px] leading-[1.6] text-muted-foreground">
                    {featured.excerpt}
                  </p>
                ) : null}
              </div>
              <Link
                href={featured.href}
                className="inline-flex w-fit items-center gap-1 pt-2 text-[12px] font-semibold tracking-[0.12em] text-forest-green uppercase hover:underline"
              >
                Read Story
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Right: 2 Stacked Editorial Previews */}
          {sidePosts.length > 0 ? (
            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              {sidePosts.map((post) => (
                <Link
                  key={post.id}
                  href={post.href}
                  className="group flex flex-1 items-center gap-4 rounded-2xl bg-warm-ivory p-4 shadow-sm transition-shadow duration-200 hover:shadow-md"
                >
                  <div className="relative h-32 w-28 shrink-0 overflow-hidden rounded-xl bg-surface-container">
                    <Image
                      src={post.image}
                      alt={post.alt}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="112px"
                    />
                  </div>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <span className="text-[11px] font-semibold tracking-[0.1em] text-forest-green uppercase">
                      {post.category || "Daily Routine"}
                    </span>
                    <h3 className="line-clamp-2 font-display text-[20px] leading-snug font-medium text-charcoal group-hover:text-forest-green">
                      {post.title}
                    </h3>
                    {post.excerpt ? (
                      <p className="line-clamp-2 text-[13px] text-muted-foreground">
                        {post.excerpt}
                      </p>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
