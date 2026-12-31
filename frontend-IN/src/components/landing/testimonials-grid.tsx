"use client";

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type {
  CombinedTestimonial,
  CustomerReview,
} from "@/types/customer-reviews";

type ReviewItem = CombinedTestimonial | CustomerReview;

type TestimonialsGridProps = {
  reviews?: ReviewItem[];
  totalCount?: number;
};

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CU"
  );
}

function parseQuoteAndDate(
  raw: string,
  isHtml?: boolean,
): { date: string | null; body: string } {
  const text = isHtml
    ? raw
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : raw.trim();
  const unquoted = text.replace(/^[“"]+|[”"]+$/g, "").trim();

  const match = unquoted.match(
    /^Date:\s*([A-Za-z]+\s+\d{1,2},?\s+\d{4}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})\s*[\-–—:]?\s*/i,
  );
  if (match) {
    return {
      date: match[1]!.trim(),
      body: unquoted
        .slice(match[0].length)
        .replace(/^[“"]+|[”"]+$/g, "")
        .trim(),
    };
  }

  return { date: null, body: unquoted };
}

export function TestimonialsGrid({
  reviews = [],
  totalCount,
}: TestimonialsGridProps) {
  if (reviews.length === 0) {
    return null;
  }

  const featured = reviews[0]!;
  const supporting = reviews.slice(1, 4);
  const displayTotal =
    typeof totalCount === "number" && totalCount > 0
      ? totalCount
      : reviews.length;

  const featuredStars = Math.min(5, Math.max(1, Math.round(featured.rating)));
  const featuredParsed = parseQuoteAndDate(
    featured.description,
    "isHtml" in featured ? featured.isHtml : false,
  );
  const featuredMeta =
    ("productName" in featured && featured.productName) ||
    featured.designation ||
    "Verified Buyer";

  const avgRating = (
    reviews.reduce(
      (sum, r) => sum + (Number.isFinite(r.rating) ? r.rating : 5),
      0,
    ) / reviews.length
  ).toFixed(1);

  return (
    <section
      id="testimonials"
      className="container-page py-16 lg:py-24"
      aria-labelledby="testimonials-heading"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Customer Experiences
          </span>
          <h2
            id="testimonials-heading"
            className="mt-1 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
          >
            Trusted Across India
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-sage px-4 py-1.5 text-[12px] font-semibold text-charcoal tabular-nums">
            <Star
              className="size-3.5 fill-forest-green text-forest-green"
              aria-hidden="true"
            />
            {avgRating} · {displayTotal}{" "}
            {displayTotal === 1 ? "Review" : "Reviews"}
          </span>
          <Link
            href="/testimonials"
            className="inline-flex items-center gap-1 text-[12px] font-semibold tracking-[0.12em] text-forest-green uppercase hover:underline"
          >
            View All
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Featured Story Card */}
        <div
          className={[
            "flex flex-col justify-between gap-8 rounded-3xl bg-forest-green p-8 text-white",
            supporting.length > 0 ? "lg:col-span-5" : "lg:col-span-12",
          ].join(" ")}
        >
          <div>
            <span className="text-[11px] font-semibold tracking-[0.14em] text-soft-sage uppercase">
              Featured Story
              {featured.designation ? ` · ${featured.designation}` : ""}
              {featuredParsed.date ? ` · ${featuredParsed.date}` : ""}
            </span>
            <p className="mt-4 font-display text-[24px] leading-snug text-white lg:text-[28px]">
              &ldquo;{featuredParsed.body}&rdquo;
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-5">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar className="size-11 shrink-0 border border-white/25">
                {featured.imageUrl ? (
                  <AvatarImage
                    src={featured.imageUrl}
                    alt={featured.customerName}
                  />
                ) : null}
                <AvatarFallback className="bg-primary-container text-xs font-semibold text-soft-sage">
                  {getInitials(featured.customerName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-[16px] font-semibold text-white">
                  {featured.customerName}
                </p>
                <p className="truncate text-[13px] text-soft-sage">
                  {featuredMeta}
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-container px-3.5 py-1 text-[12px] font-semibold text-white tabular-nums">
              <Star
                className="size-3 fill-white text-white"
                aria-hidden="true"
              />
              {featuredStars.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Right: Up to 3 Supporting Review Quotes */}
        {supporting.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-1">
            {supporting.map((review) => {
              const stars = Math.min(5, Math.max(1, Math.round(review.rating)));
              const parsed = parseQuoteAndDate(
                review.description,
                "isHtml" in review ? review.isHtml : false,
              );
              const meta =
                ("productName" in review && review.productName) ||
                review.designation ||
                "";

              return (
                <blockquote
                  key={review.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md lg:flex-row lg:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    <Avatar className="mt-0.5 size-10 shrink-0 border border-outline-variant/60">
                      {review.imageUrl ? (
                        <AvatarImage
                          src={review.imageUrl}
                          alt={review.customerName}
                        />
                      ) : null}
                      <AvatarFallback className="bg-soft-sage text-xs font-semibold text-forest-green">
                        {getInitials(review.customerName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      {parsed.date ? (
                        <p className="mb-1 text-[11px] font-semibold tracking-[0.08em] text-forest-green uppercase">
                          {parsed.date}
                        </p>
                      ) : null}
                      <p className="line-clamp-3 text-[14px] leading-[1.6] text-charcoal">
                        &ldquo;{parsed.body}&rdquo;
                      </p>
                      <footer className="mt-2 text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                        {review.customerName}
                        {meta ? ` · ${meta}` : ""}
                      </footer>
                    </div>
                  </div>
                  <span
                    className="inline-flex shrink-0 items-center gap-0.5"
                    aria-label={`${stars} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={
                          i < stars
                            ? "size-3.5 fill-forest-green text-forest-green"
                            : "size-3.5 text-outline-variant"
                        }
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                </blockquote>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
