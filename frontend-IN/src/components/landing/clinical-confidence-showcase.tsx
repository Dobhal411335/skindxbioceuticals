import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { StorefrontClinicalConfidence } from "@/types/clinical-confidence";

function ConfidenceSubCard({
  card,
  index,
}: {
  card: StorefrontClinicalConfidence["cards"][number];
  index: number;
}) {
  const href = card.buttonUrl || "/category";

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl bg-warm-ivory p-3 transition-all duration-200 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-container">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt={card.heading}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 25vw"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-soft-sage/50 font-display text-xl text-forest-green">
            SkinDx
          </div>
        )}
      </div>

      <div className="flex items-start justify-between gap-2 px-1 pt-3 pb-1">
        <div className="min-w-0">
          <span className="text-[10px] font-semibold tracking-[0.12em] text-forest-green uppercase">
            {`Highlight ${String(index + 1).padStart(2, "0")}`}
          </span>
          <h3 className="mt-0.5 truncate font-display text-[17px] font-medium text-charcoal transition-colors group-hover:text-forest-green">
            {card.heading}
          </h3>
          {card.description ? (
            <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
              {card.description}
            </p>
          ) : null}
        </div>
        <ArrowRight
          className="mt-1 size-4 shrink-0 text-forest-green transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

export function ClinicalConfidenceShowcase({
  config,
}: {
  config: StorefrontClinicalConfidence;
}) {
  const cards = (config.cards ?? []).slice(0, 2);

  return (
    <section
      className="bg-white py-16"
      aria-labelledby="clinical-showcase-heading"
    >
      <div className="container-page">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Tall Editorial Feature Panel (COM middle section moved left) */}
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-primary-container shadow-[0_12px_32px_rgba(27,54,47,0.14)] lg:col-span-6 lg:aspect-auto lg:min-h-[34rem]">
            {config.backgroundImageUrl ? (
              <Image
                src={config.backgroundImageUrl}
                alt={config.heading || "Clinical confidence"}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-soft-sage/40 font-display text-3xl text-forest-green">
                SkinDx Clinical
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary-container/60 via-transparent to-primary-container/15" />

            {config.badgeText ? (
              <span className="absolute top-6 left-6 rounded-full bg-white/95 px-4 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase shadow-sm backdrop-blur-sm">
                {config.badgeText}
              </span>
            ) : null}
          </div>

          {/* Right: Editorial Narrative + Two Varied Cards */}
          <div className="flex flex-col gap-7 lg:col-span-6">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
                {config.badgeText || "Clinical Confidence"}
              </span>
              <h2
                id="clinical-showcase-heading"
                className="mt-2 font-display text-[32px] leading-[1.14] font-normal text-balance text-charcoal lg:text-[42px]"
              >
                {config.heading}
              </h2>
              {config.description ? (
                <p className="mt-3 max-w-prose text-[15px] leading-[1.65] text-pretty text-muted-foreground lg:text-[16px]">
                  {config.description}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {config.button1Label ? (
                  <Link
                    href={config.button1Url || "/category"}
                    className="group inline-flex items-center gap-2 rounded-full bg-forest-green px-7 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-primary-container"
                  >
                    <span>{config.button1Label}</span>
                    <ArrowRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                ) : null}
                {config.button2Label ? (
                  <Link
                    href={config.button2Url || "/category"}
                    className="inline-flex items-center gap-2 rounded-full border border-outline-variant px-6 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-charcoal uppercase transition-colors hover:border-forest-green hover:text-forest-green"
                  >
                    {config.button2Label}
                  </Link>
                ) : null}
              </div>
            </div>

            {cards.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                {cards.map((card, index) => (
                  <ConfidenceSubCard
                    key={`${card.heading}-${index}`}
                    card={card}
                    index={index}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
