"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Leaf,
  ShieldCheck,
  Sparkles,
  Sun,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { PublicCategory } from "@/types/catalog";
import type { PublicProductCard } from "@/types/product";

type DisplayCard = {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  href: string;
  imageUrl: string;
  icon: LucideIcon;
};

const CARD_ICONS: LucideIcon[] = [Droplets, Sun, ShieldCheck, Sparkles, Leaf];

const FALLBACK_CONCERNS: Omit<DisplayCard, "imageUrl">[] = [
  {
    id: "acne",
    index: "01",
    title: "Acne & Blemishes",
    subtitle: "Sulfur 5%, Salicylic Acid 2% & oil-control cleansers.",
    href: "/category",
    icon: Droplets,
  },
  {
    id: "pigmentation",
    index: "02",
    title: "Pigmentation",
    subtitle: "Kojic Acid, Reduced L-Glutathione & Vitamin C.",
    href: "/category",
    icon: Sun,
  },
  {
    id: "barrier",
    index: "03",
    title: "Barrier Repair",
    subtitle: "Ceramides, shea emulsions & pH-balanced care.",
    href: "/category",
    icon: ShieldCheck,
  },
];

const VALUE_PILLARS: Array<{
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    id: "actives",
    title: "Clinical Actives",
    description: "Responsibly formulated with transparent active percentages.",
    icon: Leaf,
  },
  {
    id: "quality",
    title: "Quality You Can Trust",
    description: "GMP-certified batches tested for purity, stability & safety.",
    icon: ShieldCheck,
  },
  {
    id: "delivery",
    title: "Fast Pan-India Delivery",
    description: "Packed with care & dispatched reliably right to your door.",
    icon: Truck,
  },
];

function CategoryCard({ card }: { card: DisplayCard }) {
  const Icon = card.icon;

  return (
    <Link
      href={card.href}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-outline-variant/60 bg-white shadow-[0_8px_30px_rgba(36,45,41,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(36,45,41,0.1)]"
    >
      <div className="relative h-56 w-full overflow-hidden bg-surface-container">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt={card.title}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 85vw, (max-width: 1280px) 33vw, 20vw"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-soft-sage/50 text-forest-green">
            <Sparkles className="size-8" aria-hidden="true" />
          </div>
        )}

        {/* Subtle editorial split overlay matching the reference card */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-white/55 bg-primary-container/20"
          aria-hidden="true"
        />

        <span className="absolute top-3.5 left-3.5 text-[12px] font-semibold tracking-[0.06em] text-white drop-shadow-sm">
          {card.index}
        </span>

        <span className="absolute top-8 left-1/2 flex size-11 -translate-x-1/2 items-center justify-center rounded-full bg-white text-charcoal shadow-md transition-transform duration-300 group-hover:scale-105 group-hover:text-forest-green">
          <Icon className="size-4.5 stroke-[1.7]" aria-hidden="true" />
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="flex items-center gap-2 font-display text-[15px] leading-snug font-medium tracking-[0.02em] text-charcoal uppercase">
            {/* <span className="h-3.5 w-px bg-charcoal/35" aria-hidden="true" /> */}
            <span className="">{card.title}</span>
          </h3>
        </div>

        <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-charcoal uppercase transition-colors group-hover:text-forest-green">
          <span>Shop Collection</span>
          <ArrowRight
            className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}

type SkinConcernSectionProps = {
  products?: PublicProductCard[];
  categories?: PublicCategory[];
};

export function SkinConcernSection({
  products = [],
  categories = [],
}: SkinConcernSectionProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const productImages = products
    .map((p) => p.imageUrl)
    .filter((url): url is string => Boolean(url));

  const getFallbackImage = (index: number) =>
    productImages[index % Math.max(productImages.length, 1)] || "";

  const cards: DisplayCard[] =
    categories.length > 0
      ? categories.map((cat, idx) => ({
          id: cat.id,
          index: String(idx + 1).padStart(2, "0"),
          title: cat.name,
          subtitle:
            cat.description?.trim() ||
            "Explore dermatologist-guided formulations in this collection.",
          href: `/category/${encodeURIComponent(cat.slug)}`,
          imageUrl: cat.bannerUrl || getFallbackImage(idx),
          icon: CARD_ICONS[idx % CARD_ICONS.length]!,
        }))
      : FALLBACK_CONCERNS.map((item, idx) => ({
          ...item,
          imageUrl: getFallbackImage(idx),
        }));

  const useCarousel = cards.length > 3;

  useEffect(() => {
    if (!api) return;
    const sync = () => {
      setCanPrev(api.canScrollPrev());
      setCanNext(api.canScrollNext());
    };
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);

  return (
    <section
      className="container-page py-12 lg:py-16"
      aria-labelledby="skin-concern-heading"
    >
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.35fr_minmax(0,3.15fr)_1fr]">
        {/* Card 1: Editorial Intro Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-outline-variant/60 bg-white p-7 shadow-[0_8px_30px_rgba(36,45,41,0.05)] xl:p-8">
          <div>
            <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
              Targeted Discovery
            </span>
            <h2
              id="skin-concern-heading"
              className="font-display mt-4 text-[30px] leading-[1.12] font-normal tracking-[-0.02em] text-charcoal lg:text-[34px]"
            >
              From science{" "}
              <br className="hidden xl:block" />
              to{" "}
              <span className="italic text-forest-green">radiance</span>
            </h2>
            <p className="mt-5 max-w-xs text-[14px] leading-[1.6] text-muted-foreground">
              Our clinical formulations help you address real skin concerns with
              transparent active percentages and daily care guidance.
            </p>
          </div>

          <Link
            href="/doctors"
            className="group mt-8 inline-flex w-fit items-center gap-3 text-[11px] font-semibold tracking-[0.12em] text-charcoal uppercase transition-colors hover:text-forest-green"
          >
            <span>Book a Consultation</span>
            <span className="flex size-9 items-center justify-center rounded-full border border-charcoal/30 transition-all duration-200 group-hover:translate-x-0.5 group-hover:border-forest-green group-hover:bg-forest-green group-hover:text-white">
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </div>

        {/* Middle: All Category Cards (Carousel when > 3) */}
        <div className="relative min-w-0">
          {useCarousel ? (
            <>
              <Carousel
                setApi={setApi}
                opts={{ align: "start", loop: false }}
                className="h-full w-full cursor-grab select-none active:cursor-grabbing [&>div]:h-full"
              >
                <CarouselContent className="-ml-5 h-full">
                  {cards.map((card) => (
                    <CarouselItem
                      key={card.id}
                      className="h-full basis-[85%] pl-5 sm:basis-1/2 lg:basis-1/3"
                    >
                      <CategoryCard card={card} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>

              {canPrev ? (
                <button
                  type="button"
                  aria-label="Previous categories"
                  onClick={() => api?.scrollPrev()}
                  className="absolute top-1/2 -left-3 z-20 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-white/95 text-charcoal shadow-md transition-colors hover:border-forest-green hover:text-forest-green sm:flex"
                >
                  <ChevronLeft className="size-4.5" aria-hidden="true" />
                </button>
              ) : null}

              {canNext ? (
                <button
                  type="button"
                  aria-label="Next categories"
                  onClick={() => api?.scrollNext()}
                  className="absolute top-1/2 -right-3 z-20 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-white/95 text-charcoal shadow-md transition-colors hover:border-forest-green hover:text-forest-green sm:flex"
                >
                  <ChevronRight className="size-4.5" aria-hidden="true" />
                </button>
              ) : null}
            </>
          ) : (
            <div className="grid h-full grid-cols-1 gap-5 sm:grid-cols-3">
              {cards.map((card) => (
                <CategoryCard key={card.id} card={card} />
              ))}
            </div>
          )}
        </div>

        {/* Card 5: Dark Journal Feature Card */}
        <Link
          href="/blog"
          className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-3xl bg-primary-container p-7 text-white shadow-[0_8px_30px_rgba(27,54,47,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(27,54,47,0.28)]"
        >
          {/* Decorative soft botanical circle at bottom */}
          <div
            className="pointer-events-none absolute -bottom-16 left-1/2 size-44 -translate-x-1/2 rounded-full bg-forest-green/70 transition-transform duration-500 group-hover:scale-110"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-soft-sage/85 uppercase">
              The SkinDx Journal
            </span>
            <h3 className="font-display mt-4 text-[26px] leading-[1.16] font-normal text-white">
              Stories, science &amp; skincare
            </h3>
            <p className="mt-4 text-[13px] leading-[1.6] text-white/75">
              Explore our journal for ingredient guides, clinical tips, and daily
              rituals for every skin type.
            </p>
          </div>

          <span className="relative z-10 mt-8 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-white uppercase">
            <span>Explore Now</span>
            <ArrowRight
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>

      {/* Bottom Trust & Story Strip */}
      <div className="mt-6 rounded-3xl border border-outline-variant/60 bg-white p-3 shadow-[0_8px_30px_rgba(36,45,41,0.05)] sm:p-4">
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto] xl:gap-0">
          {VALUE_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.id}
                className={[
                  "flex items-center gap-4 px-3 py-2 xl:px-6",
                  idx > 0 ? "xl:border-l xl:border-outline-variant/70" : "",
                ].join(" ")}
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-surface-container text-forest-green">
                  <Icon className="size-5 stroke-[1.6]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold tracking-[0.1em] text-charcoal uppercase">
                    {pillar.title}
                  </p>
                  <p className="mt-1 text-[13px] leading-[1.45] text-muted-foreground">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}

          <Link
            href="/about-us"
            className="group relative flex min-w-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-warm-ivory/80 px-6 py-5 transition-colors hover:bg-soft-sage/55 xl:ml-4"
          >
            <Leaf
              className="pointer-events-none absolute -right-2 -bottom-2 size-20 stroke-[1] text-forest-green/15 transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-6"
              aria-hidden="true"
            />
            <p className="relative z-10 text-[12px] font-semibold tracking-[0.12em] text-charcoal uppercase">
              Skincare With Purpose
            </p>
            <span className="relative z-10 mt-5 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-charcoal uppercase transition-colors group-hover:text-forest-green">
              <span>Learn Our Story</span>
              <ArrowRight
                className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
