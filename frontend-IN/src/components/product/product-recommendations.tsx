"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProductCard } from "@/components/landing/product-card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { PublicRelatedProduct } from "@/types/product";

type ProductRecommendationsProps = {
  products: PublicRelatedProduct[];
};

export function ProductRecommendations({ products }: ProductRecommendationsProps) {
  if (products.length === 0) return null;

  return (
    <section className="bg-warm-ivory py-10">
      <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)] lg:items-center">
        <div>
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Continue Exploring
          </span>
          <h2
            id="you-may-also-like-heading"
            className="mt-1.5 max-w-xl font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[42px]"
          >
            You May Also Like
          </h2>
          <p className="mt-3 max-w-sm text-[14px] leading-[1.6] text-muted-foreground">
            Pair complementary clinical formulations designed to support your daily routine.
          </p>
          <Link
            href="/category"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-forest-green px-7 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-primary-container"
          >
            <span>Browse Categories</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="relative min-w-0">
          <Carousel opts={{ align: "start" }} className="w-full">
            <CarouselContent className="-ml-4">
              {products.map((product) => (
                <CarouselItem
                  key={product.id}
                  className="flex basis-[80%] pl-4 sm:basis-1/2 lg:basis-1/3"
                >
                  <ProductCard product={product} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="-left-3 hidden border-outline-variant bg-white size-12  text-charcoal md:flex" />
            <CarouselNext className="-right-3 size-12 hidden border-outline-variant bg-white text-charcoal md:flex" />
          </Carousel>
        </div>
      </div>
    </section>
  );
}
