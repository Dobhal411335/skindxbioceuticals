"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

import type { StorefrontCollectionBanner } from "@/types/collection-banner";

type CollectionBannerSectionProps = {
  banner: StorefrontCollectionBanner;
};

export function CollectionBannerSection({ banner }: CollectionBannerSectionProps) {
  const items = banner.items;
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) {
    return null;
  }

  const active = items[activeIndex % items.length]!;
  const subCards = items.filter((_, idx) => idx !== activeIndex % items.length).slice(0, 2);

  return (
    <section
      className="bg-white py-16 lg:py-24"
      aria-labelledby="collection-banner-heading"
    >
      <div className="container-page">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Tall Editorial Image */}
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-surface-container lg:col-span-6">
            {active.imageUrl ? (
              <Image
                src={active.imageUrl}
                alt={active.alt || active.title}
                fill
                className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-soft-sage/40 text-muted-foreground">
                {active.title}
              </div>
            )}
            <span className="absolute top-6 left-6 rounded-full bg-white/95 px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase shadow-sm">
              Collection {String((activeIndex % items.length) + 1).padStart(2, "0")} ·{" "}
              {active.title}
            </span>
          </div>

          {/* Right Editorial Narrative + Two Sub-Cards */}
          <div className="flex flex-col gap-6 lg:col-span-6">
            <div>
              <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
                {banner.sectionLabel || "Featured Collections"}
              </span>
              <h2
                id="collection-banner-heading"
                className="mt-2 font-display text-[30px] leading-[1.18] font-normal text-balance text-charcoal lg:text-[42px]"
              >
                {active.title || banner.sectionHeading}
              </h2>
              <p className="mt-3 max-w-prose text-[16px] leading-[1.6] text-pretty text-muted-foreground">
                {active.description || banner.sectionHeading}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={active.button1Url || active.href || "/category"}
                  className="inline-flex items-center gap-2 rounded-full bg-forest-green px-7 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-primary-container"
                >
                  {active.button1Label || "Explore Collection"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href={active.button2Url || "/category"}
                  className="inline-flex items-center gap-2 rounded-full border border-outline-variant px-6 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-charcoal uppercase transition-colors hover:border-forest-green hover:text-forest-green"
                >
                  {active.button2Label || "All Collections"}
                </Link>
              </div>
            </div>

            {subCards.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                {subCards.map((item) => {
                  const originalIndex = items.findIndex((x) => x.id === item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (originalIndex >= 0) setActiveIndex(originalIndex);
                      }}
                      className="group rounded-2xl bg-warm-ivory p-3 text-left transition-shadow duration-200 hover:shadow-md"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-container">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.alt || item.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            sizes="(max-width: 1024px) 50vw, 25vw"
                          />
                        ) : null}
                      </div>
                      <div className="flex items-center justify-between gap-2 px-1 pt-3">
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold tracking-[0.1em] text-forest-green uppercase">
                            Edit {String(originalIndex + 1).padStart(2, "0")}
                          </span>
                          <h3 className="mt-0.5 truncate text-[16px] font-semibold text-charcoal">
                            {item.title}
                          </h3>
                        </div>
                        <ArrowRight
                          className="size-4 shrink-0 text-forest-green transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
