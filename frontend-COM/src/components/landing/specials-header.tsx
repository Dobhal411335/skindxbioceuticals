"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import type { StorefrontPromoHeader } from "@/types/about-us-banner";
import { FALLBACK_ABOUT_US_BANNER } from "@/features/about-us-banner/about-us-banner.defaults";
import { cn } from "@/lib/utils";

type SpecialsHeaderProps = {
  promo?: StorefrontPromoHeader;
};

export function SpecialsHeader({ promo = FALLBACK_ABOUT_US_BANNER.promo }: SpecialsHeaderProps) {
  const [expanded, setExpanded] = useState(false);
  const hasMoreContent = Boolean(promo.subtitle?.trim()) || promo.cards.length > 0;

  return (
    <section className="border-y border-border bg-surface-warm" aria-labelledby="specials-heading">
      <div className="container-page section-space grid gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.35fr)] lg:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="text-sm font-semibold tracking-[0.18em] text-primary uppercase">
            <span>{promo.label}</span>
          </div>
          <h2
            id="specials-heading"
            className="mt-8 max-w-md text-3xl md:text-6xl leading-[0.96] font-semibold tracking-[-0.05em] text-foreground"
          >
            {promo.title}
          </h2>
          <div className="mt-8 h-1 w-20 rounded-full bg-gradient-to-r from-primary to-soft-mint" />
        </div>

        <div className="min-w-0 lg:pr-3">
          <p className="max-w-3xl text-justify text-2xl leading-[1.42] tracking-[-0.025em] text-foreground sm:text-3xl">
            {promo.description}
          </p>

          {hasMoreContent ? (
            <div className="mt-5 md:hidden">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-primary/30 bg-card px-4 py-2 text-sm font-semibold text-primary shadow-2xs transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                <p className="mt-8 max-w-3xl text-justify text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {promo.subtitle}
                </p>
              ) : null}

              {promo.cards.length > 0 ? (
                <div className="mt-12 grid gap-x-8 gap-y-0 sm:grid-cols-2">
                  {promo.cards.map((card, index) => (
                    <article
                      key={card.id}
                      className="grid grid-cols-[3.4rem_minmax(0,1fr)] gap-4 border-t border-border py-7"
                    >
                      <p className="pt-1 text-3xl font-semibold tracking-[-0.06em] text-primary">
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      <div className="border-l border-primary/35 pl-4">
                        <h3 className="text-base font-semibold text-foreground sm:text-lg">
                          {card.title}
                        </h3>
                        <p className="mt-3 text-sm text-justify leading-relaxed text-muted-foreground sm:text-base">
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
