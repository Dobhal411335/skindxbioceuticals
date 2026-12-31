"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";

import type {
  StorefrontAboutUsBanner,
  StorefrontService,
} from "@/types/about-us-banner";

type OurServicesProps = Pick<
  StorefrontAboutUsBanner,
  "servicesHeading" | "servicesViewAll" | "services"
>;

function ServiceMosaicCard({
  service,
  aspectClass,
  isHighlighted,
  fallbackHref,
  onActivate,
}: {
  service: StorefrontService;
  aspectClass: string;
  isHighlighted: boolean;
  fallbackHref: string;
  onActivate: () => void;
}) {
  const href = service.doctor?.cta?.href || fallbackHref;
  const badgeText = service.buttonLabel || service.doctor?.designation || "Service";

  return (
    <Link
      href={href}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      className={[
        "group relative overflow-hidden rounded-2xl bg-surface-container shadow-sm transition-all duration-200 hover:shadow-md",
        aspectClass,
        isHighlighted ? "ring-2 ring-forest-green" : "",
      ].join(" ")}
    >
      {service.image.src ? (
        <Image
          src={service.image.src}
          alt={service.image.alt || service.heading}
          fill
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 28vw"
        />
      ) : (
        <div className="flex size-full items-center justify-center bg-soft-sage/50 font-display text-2xl text-forest-green">
          SkinDx Care
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-primary-container/15 via-primary-container/10 to-transparent" />

      <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-forest-green uppercase">
            {badgeText}
          </span>
          <h3 className="mt-2 line-clamp-2 font-display text-[22px] leading-tight font-medium text-white">
            {service.heading}
          </h3>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-forest-green transition-transform duration-200 group-hover:scale-105">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export function OurServices({
  servicesHeading,
  servicesViewAll,
  services,
}: OurServicesProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (services.length === 0) return null;

  const mosaicItems = services.slice(0, 4).map((service, index) => ({
    service,
    index,
  }));
  const mosaicLeft = mosaicItems.filter((_, i) => i % 2 === 0);
  const mosaicRight = mosaicItems.filter((_, i) => i % 2 === 1);

  return (
    <section
      className="container-page py-16"
      aria-labelledby="our-services-heading"
    >
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Sticky Editorial Intro & Interactive Services Directory */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:col-span-5">
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Our Services
          </span>
          <h2
            id="our-services-heading"
            className="font-display text-[30px] leading-[1.18] font-normal text-balance text-charcoal lg:text-[40px]"
          >
            {servicesHeading}
          </h2>
          <p className="max-w-md text-[14px] leading-[1.6] text-pretty text-muted-foreground">
            Explore our dermatologist-guided clinical services designed to support
            your skin health at every step.
          </p>

          <div className="mt-2 divide-y divide-outline-variant/60 border-t border-outline-variant/60">
            {services.map((service, index) => {
              const active = activeIndex === index;
              const href = service.doctor?.cta?.href || servicesViewAll.href;
              return (
                <Link
                  key={service.id}
                  href={href}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  className="group flex items-center justify-between gap-4 py-4 transition-all duration-200 hover:pl-2"
                >
                  <div className="min-w-0">
                    <span
                      className={[
                        "font-display text-[21px] font-medium transition-colors group-hover:text-forest-green",
                        active ? "text-forest-green" : "text-charcoal",
                      ].join(" ")}
                    >
                      {service.buttonLabel || service.heading}
                    </span>
                    {service.description ? (
                      <p className="mt-0.5 line-clamp-2 text-[13px] text-muted-foreground">
                        {service.description}
                      </p>
                    ) : null}
                  </div>
                  <span
                    className={[
                      "flex size-9 shrink-0 items-center justify-center rounded-full shadow-sm transition-colors group-hover:bg-forest-green group-hover:text-white",
                      active
                        ? "bg-forest-green text-white"
                        : "bg-white text-forest-green",
                    ].join(" ")}
                  >
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>

          <Link
            href={servicesViewAll.href}
            className="group mt-3 inline-flex w-fit items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-forest-green uppercase transition-colors hover:text-primary-container"
          >
            <span>{servicesViewAll.label}</span>
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Right: Staggered Image-Led Services Mosaic */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
          <div className="flex flex-col gap-6">
            {mosaicLeft.map(({ service, index }, rowIdx) => (
              <ServiceMosaicCard
                key={service.id}
                service={service}
                aspectClass={rowIdx === 0 ? "aspect-[4/5]" : "aspect-[4/3]"}
                isHighlighted={activeIndex === index}
                fallbackHref={servicesViewAll.href}
                onActivate={() => setActiveIndex(index)}
              />
            ))}
          </div>

          {mosaicRight.length > 0 ? (
            <div className="flex flex-col gap-6 sm:pt-10">
              {mosaicRight.map(({ service, index }, rowIdx) => (
                <ServiceMosaicCard
                  key={service.id}
                  service={service}
                  aspectClass={rowIdx === 0 ? "aspect-[4/3]" : "aspect-[4/5]"}
                  isHighlighted={activeIndex === index}
                  fallbackHref={servicesViewAll.href}
                  onActivate={() => setActiveIndex(index)}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
