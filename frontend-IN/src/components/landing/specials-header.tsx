"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { FALLBACK_ABOUT_US_BANNER } from "@/features/about-us-banner/about-us-banner.defaults";
import { cn } from "@/lib/utils";
import type { StorefrontPromoHeader } from "@/types/about-us-banner";

type SpecialsHeaderProps = {
  promo?: StorefrontPromoHeader;
};

export function SpecialsHeader({
  promo = FALLBACK_ABOUT_US_BANNER.promo,
}: SpecialsHeaderProps) {
  const [expanded, setExpanded] = useState(false);
  const hasMoreContent = Boolean(promo.subtitle?.trim()) || promo.cards.length > 0;

  return (
    <section
      className="border-y border-outline-variant/60 bg-surface-container-low py-16 "
      aria-labelledby="specials-heading"
    >
      <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.35fr)] lg:gap-16">
        <div className="lg:sticky lg:top-50 lg:self-start">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            {promo.label}
          </span>
          <h2
            id="specials-heading"
            className="mt-3 max-w-md font-display text-[34px] leading-[1.08] font-normal tracking-[-0.02em] text-charcoal lg:text-[46px]"
          >
            {promo.title}
          </h2>
          <div className="mt-5 h-0.5 w-16 rounded-full bg-forest-green/40" />
        </div>

        <div className="min-w-0">
          <p className="max-w-3xl font-display text-[22px] leading-[1.42] font-normal text-charcoal sm:text-[26px]">
            {promo.description}
          </p>

          {hasMoreContent ? (
            <div className="mt-5 md:hidden">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-outline-variant bg-white px-5 py-2.5 text-[12px] font-semibold text-forest-green shadow-sm transition-colors hover:bg-forest-green hover:text-white"
              >
                <span>{expanded ? "Read less" : "Read more"}</span>
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform duration-300",
                    expanded && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>
            </div>
          ) : null}

          <div
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-300 ease-out md:grid-rows-[1fr] md:opacity-100",
              expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
            )}
          >
            <div className="min-h-0 overflow-hidden">
              {promo.subtitle ? (
                <p className="mt-5 max-w-3xl text-[15px] leading-[1.65] text-muted-foreground">
                  {promo.subtitle}
                </p>
              ) : null}

              {promo.cards.length > 0 ? (
                <div className="mt-10 grid gap-5 sm:grid-cols-2">
                  {promo.cards.map((card, index) => (
                    <article
                      key={card.id}
                      className="flex flex-col justify-between rounded-3xl border border-outline-variant/60 bg-white p-6 shadow-[0_8px_24px_rgba(36,45,41,0.04)] transition-shadow duration-200 hover:shadow-[0_12px_30px_rgba(36,45,41,0.08)]"
                    >
                      <div>
                        <span className="inline-flex size-9 items-center justify-center rounded-full bg-soft-sage text-[12px] font-semibold text-forest-green tabular-nums">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h3 className="mt-4 font-display text-[20px] leading-snug font-medium text-charcoal">
                          {card.title}
                        </h3>
                        <p className="mt-2 text-[13px] leading-[1.6] text-muted-foreground sm:text-[14px]">
                          {card.body}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
