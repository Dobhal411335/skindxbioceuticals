"use client";

import Image from "next/image";
import { useState } from "react";
import { Star } from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useCarouselAutoplay } from "@/hooks/useCarouselAutoplay";
import { cn } from "@/lib/utils";
import type { PublicProductDetail, PublicProductEditorialReview } from "@/types/product";

type ProductReviewsSectionProps = {
  product: PublicProductDetail;
};

function ReviewCard({ review }: { review: PublicProductEditorialReview }) {
  const rating = Math.min(5, Math.max(1, Math.round(review.rating)));
  const initials = review.createdByName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <figure className="flex h-full w-full flex-col justify-between rounded-2xl bg-warm-ivory p-7 text-left shadow-sm sm:p-8">
      <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(
              "size-4",
              index < rating
                ? "fill-forest-green text-forest-green"
                : "fill-transparent text-outline-variant",
            )}
            aria-hidden
          />
        ))}
      </div>
      {review.title ? (
        <p className="mt-3 text-[16px] font-semibold text-charcoal">
          {review.title}
        </p>
      ) : null}
      <blockquote
        className="rich-html mt-2 line-clamp-8 flex-1 text-[14px] leading-[1.6] text-muted-foreground"
        dangerouslySetInnerHTML={{ __html: review.body }}
      />
      <figcaption className="mt-6 flex items-center gap-3 border-t border-outline-variant/60 pt-4">
        {review.imageUrl ? (
          <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-surface-container">
            <Image
              src={review.imageUrl}
              alt=""
              fill
              className="object-cover"
              sizes="44px"
            />
          </div>
        ) : (
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-soft-sage text-[12px] font-semibold text-forest-green">
            {initials || "CU"}
          </div>
        )}
        <div>
          <p className="text-[14px] font-semibold text-charcoal">
            {review.createdByName}
          </p>
          <p className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Verified customer
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

export function ProductReviewsSection({ product }: ProductReviewsSectionProps) {
  const reviews = product.editorialReviews ?? [];
  const [api, setApi] = useState<CarouselApi>();

  useCarouselAutoplay(api, {
    enabled: reviews.length > 1,
    intervalMs: 5000,
  });

  if (reviews.length === 0 && product.reviewCount === 0) {
    return null;
  }

  const filled = Math.round(Math.min(5, Math.max(0, product.averageRating)));

  return (
    <section
      id="product-reviews"
      className="scroll-mt-24 overflow-hidden border-y border-outline-variant/60 bg-white py-16 lg:py-24"
      aria-labelledby="product-reviews-heading"
    >
      <div className="container-page">
        <div className="mb-10">
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Community Voices
          </span>
          <h2
            id="product-reviews-heading"
            className="mt-1.5 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
          >
            What Customers Say
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[14px] text-muted-foreground">
            <div
              className="flex items-center gap-0.5"
              aria-label={`Average rating ${product.averageRating} out of 5`}
            >
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={cn(
                    "size-4",
                    index < filled
                      ? "fill-forest-green text-forest-green"
                      : "fill-transparent text-outline-variant",
                  )}
                  aria-hidden
                />
              ))}
            </div>
            <span className="font-semibold text-charcoal tabular-nums">
              {product.averageRating.toFixed(1)}
            </span>
            <span>
              from {product.reviewCount}{" "}
              {product.reviewCount === 1 ? "verified review" : "verified reviews"}
            </span>
          </div>
        </div>

        {reviews.length > 0 ? (
          <Carousel
            setApi={setApi}
            opts={{ align: "start", loop: reviews.length > 1 }}
            className="w-full"
          >
            <CarouselContent className="-ml-5 py-2">
              {reviews.map((review) => (
                <CarouselItem
                  key={review.id}
                  className="flex basis-full pl-5 sm:basis-1/2 lg:basis-1/3"
                >
                  <ReviewCard review={review} />
                </CarouselItem>
              ))}
            </CarouselContent>
            {reviews.length > 1 ? (
              <>
                <CarouselPrevious className="-left-4 hidden size-10 border-outline-variant bg-white text-charcoal shadow-sm md:flex" />
                <CarouselNext className="-right-4 hidden size-10 border-outline-variant bg-white text-charcoal shadow-sm md:flex" />
              </>
            ) : null}
          </Carousel>
        ) : null}
      </div>
    </section>
  );
}
