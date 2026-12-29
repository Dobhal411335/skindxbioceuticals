"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";

import type { PublicProductCard } from "@/types/product";

type ConcernItem = {
  id: "acne" | "pigmentation" | "ageing" | "dry" | "brightening";
  badge: string;
  title: string;
  mosaicTitle: string;
  subtitle: string;
  href: string;
  cardClass: string;
};

const CONCERNS: ConcernItem[] = [
  {
    id: "acne",
    badge: "Clarifying",
    title: "Acne & Blemishes",
    mosaicTitle: "Acne & Blemishes",
    subtitle: "Sulfur 5%, Salicylic Acid 2% & oil-control cleansers",
    href: "/category",
    cardClass: "aspect-[4/5]",
  },
  {
    id: "pigmentation",
    badge: "Tone & Radiance",
    title: "Pigmentation & Uneven Tone",
    mosaicTitle: "Pigmentation & Brightening",
    subtitle: "Kojic Acid, Reduced L-Glutathione & Vitamin C",
    href: "/category",
    cardClass: "aspect-[4/3]",
  },
  {
    id: "ageing",
    badge: "Overnight Renewal",
    title: "Skin Ageing & Renewal",
    mosaicTitle: "Skin Ageing & Firmness",
    subtitle: "Retinol overnight creams & cellular peptide support",
    href: "/category",
    cardClass: "aspect-[4/5]",
  },
  {
    id: "dry",
    badge: "Barrier Repair",
    title: "Dry & Compromised Barrier",
    mosaicTitle: "Dry & Sensitive Skin",
    subtitle: "pH-balanced syndet bars, ceramides & shea emulsions",
    href: "/category",
    cardClass: "aspect-[4/3]",
  },
  {
    id: "brightening",
    badge: "UV Defense",
    title: "Skin Brightening & UV Defense",
    mosaicTitle: "Brightening & UV Defense",
    subtitle: "AquaGel SPF 50 & antioxidant daily protection",
    href: "/category",
    cardClass: "aspect-[4/3]",
  },
];

type SkinConcernSectionProps = {
  products?: PublicProductCard[];
};

export function SkinConcernSection({ products = [] }: SkinConcernSectionProps) {
  const [activeId, setActiveId] = useState<ConcernItem["id"]>("acne");
  const productImages = products.map((p) => p.imageUrl).filter((url): url is string => Boolean(url));

  const mosaicLeft = [CONCERNS[0]!, CONCERNS[3]!];
  const mosaicRight = [CONCERNS[1]!, CONCERNS[2]!];

  const getImageFor = (index: number) =>
    productImages[index % Math.max(productImages.length, 1)] || "";

  return (
    <section className="container-page py-16 lg:py-24" aria-labelledby="skin-concern-heading">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Sticky Editorial Index */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:col-span-5">
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Targeted Discovery
          </span>
          <h2
            id="skin-concern-heading"
            className="font-display text-[30px] leading-[1.18] font-normal text-balance text-charcoal lg:text-[40px]"
          >
            Shop by Skin Concern
          </h2>
          <p className="max-w-md text-[14px] leading-[1.6] text-pretty text-muted-foreground">
            Select your primary concern to explore dermatologist-guided formulations
            calibrated with transparent active percentages.
          </p>

          <div className="mt-2 divide-y divide-outline-variant/60 border-t border-outline-variant/60">
            {CONCERNS.map((concern) => (
              <Link
                key={concern.id}
                href={concern.href}
                onMouseEnter={() => setActiveId(concern.id)}
                onFocus={() => setActiveId(concern.id)}
                className="group flex items-center justify-between gap-4 py-4 transition-all duration-200 hover:pl-2"
              >
                <div>
                  <span className="font-display text-[21px] font-medium text-charcoal transition-colors group-hover:text-forest-green">
                    {concern.title}
                  </span>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">{concern.subtitle}</p>
                </div>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-forest-green shadow-sm transition-colors group-hover:bg-forest-green group-hover:text-white">
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Right: Staggered Image-Led Mosaic */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
          <div className="flex flex-col gap-6">
            {mosaicLeft.map((item, idx) => {
              const img = getImageFor(idx);
              const isHighlighted = activeId === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={[
                    "group relative overflow-hidden rounded-2xl bg-surface-container shadow-sm transition-all duration-200 hover:shadow-md",
                    item.cardClass,
                    isHighlighted ? "ring-2 ring-forest-green" : "",
                  ].join(" ")}
                >
                  {img ? (
                    <Image
                      src={img}
                      alt={item.mosaicTitle}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 28vw"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-container/95 via-primary-container/50 to-transparent" />
                  <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-forest-green uppercase">
                        {item.badge}
                      </span>
                      <h3 className="mt-2 font-display text-[22px] leading-tight font-medium text-white">
                        {item.mosaicTitle}
                      </h3>
                    </div>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-forest-green">
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="flex flex-col gap-6 sm:pt-10">
            {mosaicRight.map((item, idx) => {
              const img = getImageFor(idx + 2);
              const isHighlighted = activeId === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={[
                    "group relative overflow-hidden rounded-2xl bg-surface-container shadow-sm transition-all duration-200 hover:shadow-md",
                    item.cardClass,
                    isHighlighted ? "ring-2 ring-forest-green" : "",
                  ].join(" ")}
                >
                  {img ? (
                    <Image
                      src={img}
                      alt={item.mosaicTitle}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 28vw"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-container/95 via-primary-container/50 to-transparent" />
                  <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-forest-green uppercase">
                        {item.badge}
                      </span>
                      <h3 className="mt-2 font-display text-[22px] leading-tight font-medium text-white">
                        {item.mosaicTitle}
                      </h3>
                    </div>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-forest-green">
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
