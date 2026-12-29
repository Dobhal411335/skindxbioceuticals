"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { CustomerReview } from "@/types/customer-reviews";

type TestimonialsGridProps = {
  reviews?: CustomerReview[];
};

export function TestimonialsGrid({ reviews = [] }: TestimonialsGridProps) {
  if (reviews.length === 0) {
    return null;
  }

  const featured = reviews[0]!;
  const supporting = reviews.slice(1, 4);
  const avgRating = (
    reviews.reduce((sum, r) => sum + (Number.isFinite(r.rating) ? r.rating : 5), 0) /
    reviews.length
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
          <p className="text-[14px] text-muted-foreground tabular-nums">
            {avgRating} / 5 Average Rating across verified orders
          </p>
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
        <div className="flex flex-col justify-between gap-8 rounded-3xl bg-forest-green p-8 text-white lg:col-span-5">
          <div>
            <span className="text-[11px] font-semibold tracking-[0.14em] text-soft-sage uppercase">
              Featured Story{featured.designation ? ` · ${featured.designation}` : ""}
            </span>
            <p className="mt-4 font-display text-[24px] leading-snug text-white lg:text-[28px]">
              &ldquo;{featured.description}&rdquo;
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-4">
            <div>
              <p className="text-[16px] font-semibold text-white">{featured.customerName}</p>
              <p className="text-[13px] text-soft-sage">
                {featured.designation || "Verified Buyer"}
              </p>
            </div>
            <span className="rounded-full bg-primary-container px-3.5 py-1 text-[12px] font-semibold text-white tabular-nums">
              ★ {Math.min(5, Math.max(1, Math.round(featured.rating))).toFixed(1)}
            </span>
          </div>
        </div>

        {/* Right: 3 Supporting Review Quotes */}
        {supporting.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-1">
            {supporting.map((review) => {
              const stars = Math.min(5, Math.max(1, Math.round(review.rating)));
              return (
                <blockquote
                  key={review.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm lg:flex-row lg:items-center"
                >
                  <div className="flex-1">
                    <p className="line-clamp-3 text-[14px] leading-[1.6] text-charcoal">
                      &ldquo;{review.description}&rdquo;
                    </p>
                    <footer className="mt-2 text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                      {review.customerName}
                      {review.designation ? ` · ${review.designation}` : ""}
                    </footer>
                  </div>
                  <span
                    className="shrink-0 text-[12px] tracking-[0.1em] text-forest-green"
                    aria-label={`${stars} out of 5 stars`}
                  >
                    {"★".repeat(stars)}
                    {"☆".repeat(5 - stars)}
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
