"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { FALLBACK_ABOUT_US_BANNER } from "@/features/about-us-banner/about-us-banner.defaults";
import type { StorefrontAboutCard } from "@/types/about-us-banner";

type AboutSplitProps = {
  cards?: StorefrontAboutCard[];
};

function AboutCard({ card }: { card: StorefrontAboutCard }) {
  return (
    <article className="group relative min-h-[26rem] overflow-hidden rounded-3xl border border-outline-variant/40 bg-primary-container shadow-[0_12px_32px_rgba(27,54,47,0.14)] sm:min-h-[29rem]">
      <Image
        src={card.image.src}
        alt={card.image.alt}
        fill
        className="object-cover [filter:grayscale(100%)] transition-[filter,transform] duration-700 ease-in-out will-change-[filter,transform] group-hover:[filter:grayscale(0%)]"
        sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-primary-container/95 via-primary-container/40 to-transparent" />

      <div className="pointer-events-none absolute inset-3 rounded-2xl border border-white/25 transition-colors duration-300 group-hover:border-white/45" />

      <div className="relative flex min-h-[26rem] flex-col justify-end p-6 sm:min-h-[29rem] sm:p-7">
        <span className="w-fit rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-soft-sage uppercase backdrop-blur-sm">
          {card.label}
        </span>
        <h3 className="mt-3 max-w-[18rem] font-display text-[24px] leading-[1.15] font-normal text-white">
          {card.title}
        </h3>
        <p className="mt-2 line-clamp-2 max-w-[20rem] text-[13px] leading-relaxed text-white/80">
          {card.body}
        </p>
        <Link
          href={card.cta.href}
          className="group/btn mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[11px] font-semibold tracking-[0.1em] text-forest-green uppercase transition-colors hover:bg-soft-sage"
        >
          <span>{card.cta.label}</span>
          <ArrowUpRight
            className="size-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}

export function AboutSplit({
  cards = FALLBACK_ABOUT_US_BANNER.aboutCards,
}: AboutSplitProps) {
  if (cards.length === 0) {
    return null;
  }

  return (
    <section
      className="container-page py-16"
      aria-labelledby="about-cards-heading"
    >
      <div className="mb-10 max-w-2xl">
        <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
          About Us
        </span>
        <h2
          id="about-cards-heading"
          className="mt-2 font-display text-[32px] leading-[1.12] font-normal tracking-[-0.02em] text-charcoal lg:text-[42px]"
        >
          Science-led care translated into everyday{" "}
          <span className="italic text-forest-green">confidence.</span>
        </h2>
      </div>

      <div className="relative md:hidden">
        <Carousel
          opts={{ align: "start", loop: cards.length > 1 }}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {cards.map((card) => (
              <CarouselItem key={card.id} className="basis-full pl-4">
                <AboutCard card={card} />
              </CarouselItem>
            ))}
          </CarouselContent>
          {cards.length > 1 ? (
            <>
              <CarouselPrevious className="left-2 size-10 border-outline-variant bg-white/95 text-charcoal shadow-md hover:border-forest-green hover:text-forest-green" />
              <CarouselNext className="right-2 size-10 border-outline-variant bg-white/95 text-charcoal shadow-md hover:border-forest-green hover:text-forest-green" />
            </>
          ) : null}
        </Carousel>
      </div>

      <div className="hidden gap-6 md:grid md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <AboutCard key={card.id} card={card} />
        ))}
      </div>
    </section>
  );
}
