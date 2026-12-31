"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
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

/** Shared frame matching frontend-COM hero height across every layout. */
const HERO_FRAME = "h-[40rem] w-full overflow-hidden sm:h-[48rem] lg:h-[40rem]";

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return isMobile;
}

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
    <div className="absolute right-6 bottom-6 left-6 flex items-center justify-between gap-4 bg-white/95 p-4 shadow-md backdrop-blur-sm sm:right-auto sm:w-80">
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

function accentLastWord(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const lastSpace = trimmed.lastIndexOf(" ");
  if (lastSpace === -1) {
    return <span className="font-display italic font-medium">{trimmed}</span>;
  }

  return (
    <>
      {trimmed.slice(0, lastSpace)}{" "}
      <span className="font-display italic font-medium text-[#e8b87d]">
        {trimmed.slice(lastSpace + 1)}
      </span>
    </>
  );
}

function FullWidthSlide({
  slide,
  priority,
  featuredProduct,
}: {
  slide: StorefrontHeroSlide;
  priority?: boolean;
  featuredProduct?: PublicProductCard | null;
}) {
  const isMobile = useIsMobileViewport();
  const src =
    (isMobile ? slide.mobileImageUrl : slide.desktopImageUrl) ||
    slide.desktopImageUrl ||
    slide.mobileImageUrl;

  if (!src) return null;

  return (
    <div className={`relative ${HERO_FRAME}`}>
      <HeroClickable
        href={slide.buttonUrl || "/category"}
        className="block size-full overflow-hidden"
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

function SplitCopy({ slide }: { slide: StorefrontHeroSlide }) {
  return (
    <>
      {slide.miniHeading ? (
        <p className="text-xs font-medium tracking-[0.14em] text-soft-sage uppercase sm:text-sm">
          {slide.miniHeading}
        </p>
      ) : null}
      <h1 className="font-display mt-2.5 text-3xl font-normal tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
        {slide.mainHeading}
      </h1>
      {slide.description ? (
        <p className="mt-3 max-w-md text-sm leading-relaxed text-soft-sage sm:mt-4">
          {slide.description}
        </p>
      ) : null}
      <div className="mt-6 flex w-full max-w-sm flex-col gap-3 sm:mt-7 sm:flex-row sm:justify-center">
        {slide.buttonLabel ? (
          <Button
            asChild
            size="lg"
            className="rounded-full bg-white px-8 py-5 text-xs font-semibold tracking-[0.12em] text-forest-green uppercase transition-colors hover:bg-soft-sage hover:text-forest-green"
          >
            <Link href={slide.buttonUrl}>
              {slide.buttonLabel} <ArrowUpRight className="ml-2 size-4" />
            </Link>
          </Button>
        ) : null}
        {slide.button2Label ? (
          <Button
            asChild
            variant="outline"
            size="lg"
            className="rounded-full border border-soft-sage/50 bg-transparent px-8 py-5 text-xs font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-primary-container hover:text-white"
          >
            <Link href={slide.button2Url}>
              {slide.button2Label} <ArrowUpRight className="ml-2 size-4" />
            </Link>
          </Button>
        ) : null}
      </div>
    </>
  );
}

function SplitDualSlide({
  slide,
  priority,
}: {
  slide: StorefrontHeroSlide;
  priority?: boolean;
}) {
  const isMobile = useIsMobileViewport();
  const mobileSrc = slide.leftImageUrl || slide.rightImageUrl;

  if (isMobile) {
    const mobileImageClickUrl = slide.leftImageUrl
      ? slide.leftImageClickUrl
      : slide.rightImageClickUrl;

    return (
      <div className={`relative ${HERO_FRAME}`}>
        {mobileSrc ? (
          <HeroClickable
            href={mobileImageClickUrl}
            className="absolute inset-0"
            ariaLabel="Open hero image"
          >
            <Image
              src={mobileSrc}
              alt={slide.mainHeading || "SkinDx Bioceuticals banner"}
              fill
              className="object-cover transition-transform duration-300 ease-out hover:scale-[1.03]"
              sizes="100vw"
              priority={priority}
            />
          </HeroClickable>
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-forest-green/75" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 py-10 text-center text-white">
          <SplitCopy slide={slide} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`grid ${HERO_FRAME} lg:grid-cols-[minmax(0,500px)_minmax(0,1fr)_minmax(0,500px)]`}
    >
      <div className="relative h-full min-h-0 bg-surface-container">
        {slide.leftImageUrl ? (
          <HeroClickable
            href={slide.leftImageClickUrl}
            className="relative block size-full overflow-hidden"
            ariaLabel="Open left hero image"
          >
            <Image
              src={slide.leftImageUrl}
              alt={slide.mainHeading || "Left hero image"}
              fill
              className="object-cover transition-transform duration-300 ease-out hover:scale-[1.03]"
              sizes="500px"
              priority={priority}
            />
          </HeroClickable>
        ) : null}
      </div>

      <div className="flex h-full flex-col items-center justify-center bg-forest-green px-6 py-10 text-center text-white">
        <SplitCopy slide={slide} />
      </div>

      <div className="relative h-full min-h-0 bg-surface-container">
        {slide.rightImageUrl ? (
          <HeroClickable
            href={slide.rightImageClickUrl}
            className="relative block size-full overflow-hidden"
            ariaLabel="Open right hero image"
          >
            <Image
              src={slide.rightImageUrl}
              alt={slide.mainHeading || "Right hero image"}
              fill
              className="object-cover transition-transform duration-300 ease-out hover:scale-[1.03]"
              sizes="500px"
              priority={priority}
            />
          </HeroClickable>
        ) : null}
      </div>
    </div>
  );
}

function MultiImageSlide({ slide }: { slide: StorefrontHeroSlide }) {
  const images = slide.gridImages;
  const cols = 3;
  const remainder = images.length % cols;
  const lastRowStart = images.length - (remainder === 0 ? cols : remainder);

  return (
    <div
      className={`relative flex ${HERO_FRAME} items-center justify-center border-b border-outline-variant/60 bg-forest-green text-white`}
    >
      <div className="container-page flex h-full w-full flex-col items-center justify-center gap-4 py-4 sm:gap-5 sm:py-6 lg:flex-row lg:justify-center lg:gap-[12%] lg:py-8">
        <div className="order-2 max-w-xl text-center lg:order-1 lg:text-left">
          {slide.miniHeading ? (
            <div className="flex items-center justify-center gap-3 text-[11px] font-semibold tracking-[0.18em] text-soft-sage uppercase lg:justify-start">
              <span className="h-px w-8 bg-soft-sage/60" aria-hidden />
              <span>{slide.miniHeading}</span>
            </div>
          ) : null}
          <h2 className="font-display mt-2 text-2xl leading-[1.04] font-normal tracking-[-0.02em] text-white sm:mt-3 sm:text-4xl lg:mt-4 lg:text-5xl">
            {accentLastWord(slide.mainHeading)}
          </h2>
          {slide.description ? (
            <p className="mt-2 line-clamp-2 max-w-lg text-xs leading-relaxed text-soft-sage sm:mt-3 sm:line-clamp-3 sm:text-sm lg:mt-4 lg:text-base">
              {slide.description}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:mt-5 sm:gap-3 lg:mt-6 lg:justify-start">
            {slide.buttonLabel ? (
              <Button
                asChild
                size="lg"
                className="rounded-full bg-white px-5 py-3 text-xs font-semibold tracking-[0.1em] text-forest-green uppercase transition-colors hover:bg-soft-sage hover:text-forest-green sm:px-6 sm:py-5"
              >
                <Link href={slide.buttonUrl}>
                  {slide.buttonLabel} <ArrowUpRight className="ml-1.5 size-4 sm:ml-2" />
                </Link>
              </Button>
            ) : null}
            {slide.button2Label ? (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border border-soft-sage/50 bg-transparent px-5 py-3 text-xs font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-primary-container hover:text-white sm:px-6 sm:py-5"
              >
                <Link href={slide.button2Url}>
                  {slide.button2Label} <ArrowUpRight className="ml-1.5 size-4 sm:ml-2" />
                </Link>
              </Button>
            ) : null}
          </div>

          {/* <div className="mt-3 hidden items-center gap-3 sm:mt-4 sm:flex sm:justify-center lg:mt-5 lg:justify-start">
            <div className="flex -space-x-2.5" aria-label="Leadership team testimonials">
              {["person1.jpg", "person2.jpg", "person3.jpg", "person4.jpg"].map(
                (person, index) => (
                  <div
                    key={person}
                    className="relative size-8 overflow-hidden rounded-full border-2 border-forest-green bg-primary-container shadow-sm lg:size-9"
                  >
                    <Image
                      src={`/person/${person}`}
                      alt={`Leadership team member ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="36px"
                    />
                  </div>
                ),
              )}
            </div>
            <div className="text-left">
              <div
                className="text-xs leading-none tracking-[0.18em] text-warm-ivory sm:text-sm"
                aria-label="5 out of 5 stars"
              >
                ★★★★★
              </div>
              <p className="mt-1 text-xs font-medium text-soft-sage">
                Trusted by 180+ leadership teams worldwide
              </p>
            </div>
          </div> */}
        </div>

        <div
          className="order-1 grid shrink-0 grid-cols-3 overflow-hidden rounded-xl border border-soft-sage/35 bg-primary-container/30 lg:order-2"
          role="list"
          aria-label="Associate brands"
        >
          {images.map((image, index) => {
            const isNotRightCol = (index + 1) % cols !== 0;
            const isNotLastRow = index < lastRowStart;

            return (
              <div
                key={image.id}
                role="listitem"
                className={[
                  "relative h-[110px] w-[120px] overflow-hidden sm:h-[140px] sm:w-[155px] lg:h-[220px] lg:w-[220px]",
                  isNotRightCol ? "border-r border-soft-sage/35" : "",
                  isNotLastRow ? "border-b border-soft-sage/35" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <HeroClickable
                  href={image.clickUrl}
                  className="group relative block size-full overflow-hidden"
                  ariaLabel={`Open ${image.alt}`}
                >
                  {image.src ? (
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      className="object-contain p-2 transition-transform duration-300 ease-out hover:scale-[1.04] sm:p-3 lg:p-4"
                      sizes="(max-width: 640px) 120px, (max-width: 1024px) 155px, 220px"
                    />
                  ) : (
                    <span
                      className="flex size-full items-center justify-center text-sm font-bold tracking-wide text-soft-sage transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                      aria-hidden
                    >
                      {image.alt
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase() || "SB"}
                    </span>
                  )}
                </HeroClickable>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function EditorialSplitSlide({
  slide,
  priority,
  featuredProduct,
}: {
  slide: StorefrontHeroSlide;
  priority?: boolean;
  featuredProduct?: PublicProductCard | null;
}) {
  const imageSrc = slide.desktopImageUrl || slide.mobileImageUrl;

  return (
    <div className={`container-page py-4 lg:py-5 ${HERO_FRAME}`}>
      <div className="grid h-full grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left Forest Green Editorial Panel */}
        <div className="flex h-full min-h-0 flex-col justify-between overflow-hidden rounded-2xl bg-forest-green p-8 text-white lg:col-span-5 lg:p-12">
          <div className="flex flex-col gap-4">
            {slide.miniHeading ? (
              <span className="text-[11px] font-semibold tracking-[0.14em] text-soft-sage uppercase">
                {slide.miniHeading}
              </span>
            ) : null}
            <h1 className="font-display text-[32px] leading-[1.14] font-normal tracking-[-0.02em] text-balance text-white lg:text-[48px] lg:leading-[1.1]">
              {slide.mainHeading}
            </h1>
            {slide.description ? (
              <p className="max-w-prose text-[15px] leading-[1.6] text-pretty text-soft-sage lg:text-[16px]">
                {slide.description}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-8">
            {slide.buttonLabel ? (
              <HeroClickable
                href={slide.buttonUrl || "/category"}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-forest-green uppercase transition-colors hover:bg-soft-sage"
              >
                <span>{slide.buttonLabel}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </HeroClickable>
            ) : null}
            {slide.button2Label ? (
              <HeroClickable
                href={slide.button2Url || "#science"}
                className="inline-flex items-center justify-center rounded-full border border-soft-sage/50 px-6 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-primary-container"
              >
                <span>{slide.button2Label}</span>
              </HeroClickable>
            ) : null}
          </div>
        </div>

        {/* Right Photographic Hero + Floating Highlight Card */}
        <div className="relative h-full min-h-[240px] overflow-hidden rounded-2xl bg-surface-container lg:col-span-7">
          {imageSrc ? (
               <Image
                src={imageSrc}
                alt={slide.mainHeading || "SkinDx Bioceuticals banner"}
                fill
                className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 58vw"
                priority={priority}
              />
          ) : (
            <div className="flex size-full items-center justify-center bg-soft-sage/45 p-10 text-center font-display text-3xl text-forest-green">
              SkinDx Bioceuticals
            </div>
          )}
          <FloatingHighlightCard product={featuredProduct} />
        </div>
      </div>
    </div>
  );
}

function HeroSlideView({
  slide,
  priority,
  featuredProduct,
}: {
  slide: StorefrontHeroSlide;
  priority?: boolean;
  featuredProduct?: PublicProductCard | null;
}) {
  if (slide.layoutType === "FULL_WIDTH") {
    return (
      <FullWidthSlide
        slide={slide}
        priority={priority}
        featuredProduct={featuredProduct}
      />
    );
  }
  if (slide.layoutType === "SPLIT_DUAL") {
    return <SplitDualSlide slide={slide} priority={priority} />;
  }
  if (slide.layoutType === "EDITORIAL_SPLIT") {
    return (
      <EditorialSplitSlide
        slide={slide}
        priority={priority}
        featuredProduct={featuredProduct}
      />
    );
  }
  return <MultiImageSlide slide={slide} />;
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
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {activeSlides.length === 1 ? (
        <HeroSlideView
          slide={activeSlides[0]!}
          priority
          featuredProduct={featuredProduct}
        />
      ) : (
        <div className="relative">
          <Carousel setApi={setApi} opts={{ loop: true, align: "start" }} className="w-full">
            <CarouselContent className="ml-0">
              {activeSlides.map((slide, index) => (
                <CarouselItem key={slide.id} className="basis-full pl-0">
                  <HeroSlideView
                    slide={slide}
                    priority={index === 0}
                    featuredProduct={index === 0 ? featuredProduct : null}
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => api?.scrollPrev()}
            className="absolute top-1/2 left-3 z-20 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-outline-variant/80 bg-white/85 text-charcoal shadow-md backdrop-blur-sm transition-all hover:border-forest-green hover:bg-white hover:text-forest-green sm:left-5 sm:size-11"
          >
            <ChevronLeft className="size-5" />
          </button>

          <button
            type="button"
            aria-label="Next slide"
            onClick={() => api?.scrollNext()}
            className="absolute top-1/2 right-3 z-20 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-outline-variant/80 bg-white/85 text-charcoal shadow-md backdrop-blur-sm transition-all hover:border-forest-green hover:bg-white hover:text-forest-green sm:right-5 sm:size-11"
          >
            <ChevronRight className="size-5" />
          </button>

          <div
            className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 shadow-sm backdrop-blur-sm sm:bottom-5"
            role="tablist"
            aria-label="Hero slides"
          >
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
                    "h-2 cursor-pointer rounded-full transition-all duration-300",
                    active
                      ? "w-7 bg-forest-green"
                      : "w-2 bg-charcoal/30 hover:bg-forest-green/60",
                  ].join(" ")}
                />
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
