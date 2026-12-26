"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { FALLBACK_HERO_SLIDES } from "@/features/hero-banner/hero-banner.defaults";
import { useCarouselAutoplay } from "@/hooks/useCarouselAutoplay";
import type { StorefrontHeroSlide } from "@/types/hero-banner";
import type { PublicProductCard } from "@/types/product";

type HeroSectionProps = {
  slides?: StorefrontHeroSlide[];
  featuredProduct?: PublicProductCard | null;
};

function HeroClickable({
  href,
  className,
  children,
  ariaLabel,
}: {
  href?: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  const target = href?.trim();
  if (!target || target === "#") {
    return <div className={className}>{children}</div>;
  }
  const isExternal = /^https?:\/\//i.test(target);
  if (isExternal) {
    return (
      <a
        href={target}
        className={className}
        aria-label={ariaLabel}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={target} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}

function FloatingHighlightCard({ product }: { product?: PublicProductCard | null }) {
  if (!product) return null;
  const priceLabel = Number.isFinite(product.price)
    ? `₹${product.price.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : "";

  return (
    <div className="absolute right-6 bottom-6 left-6 flex items-center justify-between gap-4 rounded-2xl bg-white/95 p-4 shadow-md backdrop-blur-sm sm:right-auto sm:w-80">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase">
          Daily Essential
        </span>
        <h2 className="truncate font-display text-[20px] leading-tight font-medium text-charcoal">
          {product.name}
        </h2>
        <span className="truncate text-[13px] text-muted-foreground tabular-nums">
          {product.categoryName ? `${product.categoryName} · ` : ""}
          {priceLabel}
        </span>
      </div>
      <Link
        href={`/products/${product.slug}`}
        aria-label={`View ${product.name}`}
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-forest-green text-white transition-colors hover:bg-primary-container"
      >
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

function KaveSplitSlide({
  slide,
  priority,
  featuredProduct,
}: {
  slide: StorefrontHeroSlide;
  priority?: boolean;
  featuredProduct?: PublicProductCard | null;
}) {
  const heroImg =
    slide.desktopImageUrl ||
    slide.rightImageUrl ||
    slide.leftImageUrl ||
    slide.gridImages?.[0]?.src ||
    slide.mobileImageUrl ||
    "";

  const miniHeading = slide.miniHeading?.trim() || "Clinical Bioceuticals · India";
  const mainHeading =
    slide.mainHeading?.trim() || "Where Skin Science Meets the Art of Care.";
  const description =
    slide.description?.trim() ||
    "Thoughtfully formulated skincare, haircare, and nutritional essentials—built with transparent actives and clear daily guidance.";
  const primaryLabel = slide.buttonLabel?.trim() || "Shop Formulations";
  const primaryHref = slide.buttonUrl?.trim() || "/category";
  const secondaryLabel = slide.button2Label?.trim() || "Our Science";
  const secondaryHref = slide.button2Url?.trim() || "#science";

  return (
    <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
      {/* Left Forest Green Editorial Panel */}
      <div className="flex min-h-[420px] flex-col justify-between rounded-2xl bg-forest-green p-8 text-white lg:col-span-5 lg:min-h-[520px] lg:p-10">
        <div className="flex flex-col gap-4">
          <span className="text-[12px] font-semibold tracking-[0.14em] text-soft-sage uppercase">
            {miniHeading}
          </span>
          <h1 className="font-display text-[32px] leading-[1.16] font-normal tracking-[-0.02em] text-balance text-white lg:text-[52px] lg:leading-[1.12]">
            {mainHeading}
          </h1>
          <p className="max-w-prose text-[15px] leading-[1.6] text-pretty text-soft-sage lg:text-[16px]">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-8">
          <HeroClickable
            href={primaryHref}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase transition-colors hover:bg-soft-sage"
          >
            <span>{primaryLabel}</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </HeroClickable>
          <HeroClickable
            href={secondaryHref}
            className="inline-flex items-center justify-center rounded-full border border-soft-sage/50 px-6 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-primary-container"
          >
            <span>{secondaryLabel}</span>
          </HeroClickable>
        </div>
      </div>

      {/* Right Photographic Hero + Floating Highlight Card */}
      <div className="relative min-h-[380px] overflow-hidden rounded-2xl bg-surface-container lg:col-span-7 lg:min-h-[520px]">
        {heroImg ? (
          <HeroClickable
            href={primaryHref}
            className="block size-full"
            ariaLabel={mainHeading}
          >
            <Image
              src={heroImg}
              alt={mainHeading}
              fill
              className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 58vw"
              priority={priority}
            />
          </HeroClickable>
        ) : (
          <div className="flex size-full items-center justify-center bg-soft-sage/50 p-10 text-center">
            <p className="font-display text-3xl text-forest-green">SkinDx Bioceuticals</p>
          </div>
        )}
        <FloatingHighlightCard product={featuredProduct} />
      </div>
    </div>
  );
}

function FullWidthImageSlide({
  slide,
  priority,
  featuredProduct,
}: {
  slide: StorefrontHeroSlide;
  priority?: boolean;
  featuredProduct?: PublicProductCard | null;
}) {
  const src = slide.desktopImageUrl || slide.mobileImageUrl;
  if (!src) return <KaveSplitSlide slide={slide} priority={priority} featuredProduct={featuredProduct} />;

  return (
    <div className="relative min-h-[420px] w-full overflow-hidden rounded-2xl bg-surface-container lg:min-h-[520px]">
      <HeroClickable
        href={slide.buttonUrl || "/category"}
        className="block size-full"
        ariaLabel={slide.mainHeading || "Hero banner"}
      >
        <Image
          src={src}
          alt={slide.mainHeading || "SkinDx Bioceuticals banner"}
          fill
          className="object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
          sizes="100vw"
          priority={priority}
        />
      </HeroClickable>
      <FloatingHighlightCard product={featuredProduct} />
    </div>
  );
}

export function HeroSection({
  slides = FALLBACK_HERO_SLIDES,
  featuredProduct = null,
}: HeroSectionProps) {
  const activeSlides = slides.length > 0 ? slides : FALLBACK_HERO_SLIDES;
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  useCarouselAutoplay(api, {
    enabled: activeSlides.length > 1,
    intervalMs: 6500,
    paused: isPaused,
  });

  return (
    <section
      aria-label="Hero"
      className="container-page pt-4 pb-6 lg:pt-6 lg:pb-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {activeSlides.length === 1 ? (
        activeSlides[0]!.layoutType === "FULL_WIDTH" &&
        !activeSlides[0]!.mainHeading?.trim() ? (
          <FullWidthImageSlide
            slide={activeSlides[0]!}
            priority
            featuredProduct={featuredProduct}
          />
        ) : (
          <KaveSplitSlide
            slide={activeSlides[0]!}
            priority
            featuredProduct={featuredProduct}
          />
        )
      ) : (
        <div className="relative">
          <Carousel setApi={setApi} opts={{ loop: true, align: "start" }} className="w-full">
            <CarouselContent className="-ml-4">
              {activeSlides.map((slide, index) => (
                <CarouselItem key={slide.id} className="basis-full pl-4">
                  {slide.layoutType === "FULL_WIDTH" && !slide.mainHeading?.trim() ? (
                    <FullWidthImageSlide
                      slide={slide}
                      priority={index === 0}
                      featuredProduct={index === 0 ? featuredProduct : null}
                    />
                  ) : (
                    <KaveSplitSlide
                      slide={slide}
                      priority={index === 0}
                      featuredProduct={index === 0 ? featuredProduct : null}
                    />
                  )}
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
              {activeSlides.map((slide, index) => {
                const active = selected === index;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Go to slide ${index + 1}`}
                    onClick={() => api?.scrollTo(index)}
                    className={[
                      "h-2 rounded-full transition-all duration-300",
                      active
                        ? "w-7 bg-forest-green"
                        : "w-2 bg-outline-variant hover:bg-forest-green/60",
                    ].join(" ")}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => api?.scrollPrev()}
                className="flex size-9 items-center justify-center rounded-full border border-outline-variant bg-white text-charcoal transition-colors hover:border-forest-green hover:text-forest-green"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => api?.scrollNext()}
                className="flex size-9 items-center justify-center rounded-full border border-outline-variant bg-white text-charcoal transition-colors hover:border-forest-green hover:text-forest-green"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
