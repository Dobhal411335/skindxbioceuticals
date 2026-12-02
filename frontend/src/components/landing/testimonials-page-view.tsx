"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Star } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { fetchCombinedTestimonialsClient } from "@/features/customer-reviews/customer-reviews.service";
import { cn } from "@/lib/utils";
import type {
  CombinedTestimonial,
  PaginatedCombinedTestimonials,
} from "@/types/customer-reviews";

type TestimonialsPageViewProps = {
  initialData: PaginatedCombinedTestimonials;
};

function QuoteMark() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 48"
      className="h-8 w-8 text-[#1b2744] transition-transform duration-300 group-hover:scale-110"
    >
      <path
        fill="currentColor"
        d="M0 48V29.6C0 12.8 8.5 3.2 25.6 0l3.2 6.4C19.2 8.8 14.4 15.2 13.6 24H27.2V48H0Zm33.6 0V29.6C33.6 12.8 42.1 3.2 59.2 0L62.4 6.4C52.8 8.8 48 15.2 47.2 24H60.8V48H33.6Z"
      />
    </svg>
  );
}

function TestimonialCard({ review }: { review: CombinedTestimonial }) {
  const rating = Math.min(5, Math.max(1, Math.round(review.rating)));
  const initials = review.customerName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <figure className="group flex h-full flex-col rounded-[1.75rem] bg-white p-7 transition-all duration-300 hover:-translate-y-1.5 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <QuoteMark />
        <div
          className="flex items-center gap-1"
          aria-label={`${rating} out of 5 stars`}
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className={cn(
                "size-4",
                index < rating
                  ? "fill-[#ef6a24] text-[#ef6a24]"
                  : "fill-transparent text-[#ef6a24]/30",
              )}
              aria-hidden
            />
          ))}
        </div>
      </div>

      {review.title ? (
        <p className="mt-5 text-base font-semibold tracking-tight text-[#1b2744]">
          {review.title}
        </p>
      ) : null}

      {review.isHtml ? (
        <blockquote
          className={cn(
            "rich-html flex-1 text-base leading-relaxed text-[#1b2744] sm:text-[1.05rem]",
            review.title ? "mt-2" : "mt-6",
          )}
          dangerouslySetInnerHTML={{ __html: review.description }}
        />
      ) : (
        <blockquote
          className={cn(
            "flex-1 text-base leading-relaxed text-[#1b2744] sm:text-[1.05rem]",
            review.title ? "mt-2" : "mt-6",
          )}
        >
          “{review.description}”
        </blockquote>
      )}
      <figcaption className="mt-6 flex items-center gap-3">
        <Avatar size="lg" className="ring-2 ring-white">
          {review.imageUrl ? (
            <AvatarImage src={review.imageUrl} alt={review.customerName} />
          ) : null}
          <AvatarFallback className="bg-[#f8f5ee] text-xs font-semibold text-[#1b2744]">
            {initials || "CU"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-[0.08em] text-[#1b2744] uppercase">
            {review.customerName}
          </p>
          {review.designation ? (
            <p className="truncate text-sm text-[#6d7585]">
              {review.designation}
            </p>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}

export function TestimonialsPageView({
  initialData,
}: TestimonialsPageViewProps) {
  const [items, setItems] = useState<CombinedTestimonial[]>(initialData.items);
  const [page, setPage] = useState<number>(initialData.page);
  const [hasMore, setHasMore] = useState<boolean>(initialData.hasMore);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    setLoadError(null);
    try {
      const nextPage = page + 1;
      const data = await fetchCombinedTestimonialsClient(nextPage, initialData.limit || 9);
      setItems((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const uniqueNext = data.items.filter((item) => !seen.has(item.id));
        return [...prev, ...uniqueNext];
      });
      setPage(data.page);
      setHasMore(data.hasMore);
    } catch {
      setLoadError("Could not load more reviews. Please try again.");
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, initialData.limit, isLoadingMore, page]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  return (
    <section
      className="bg-[#f8f5ee]"
      aria-labelledby="all-testimonials-heading"
    >
      <div className="container-page section-space sm:py-16 lg:py-20">
        <nav
          className="mb-8 text-sm text-muted-foreground"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Testimonials</span>
        </nav>

        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-[0.18em] text-[#ef6a24] uppercase">
            Community voices
          </p>
          <h1
            id="all-testimonials-heading"
            className="mt-5 text-4xl leading-[0.98] font-semibold tracking-[-0.045em] text-foreground sm:text-5xl"
          >
            What our customers say
          </h1>
          <div className="mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-[#ef6a24] to-[#f0d8c9]" />
        </div>

        {items.length === 0 ? (
          <p className="mt-12 text-base text-[#657487]">
            No testimonials or reviews to show yet.
          </p>
        ) : (
          <>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((review) => (
                <TestimonialCard key={review.id} review={review} />
              ))}
            </div>

            <div
              ref={sentinelRef}
              className="mt-10 flex flex-col items-center justify-center gap-3 py-4"
            >
              {isLoadingMore ? (
                <div className="inline-flex items-center gap-2 text-sm text-[#657487]">
                  <Loader2 className="size-4 animate-spin text-[#ef6a24]" />
                  <span>Loading more reviews…</span>
                </div>
              ) : loadError ? (
                <button
                  type="button"
                  onClick={() => void loadMore()}
                  className="rounded-full border border-[#1b2744]/20 bg-white px-5 py-2 text-sm font-medium text-[#1b2744] hover:bg-[#1b2744] hover:text-white transition-colors"
                >
                  {loadError}
                </button>
              ) : null}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
