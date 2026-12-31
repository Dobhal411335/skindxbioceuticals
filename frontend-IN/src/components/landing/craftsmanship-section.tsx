"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import type {
  CraftsmanshipCard,
  StorefrontCraftsmanship,
} from "@/types/craftsmanship";

function isExternalUrl(url: string) {
  return url.startsWith("http://") || url.startsWith("https://");
}

function CraftsmanshipCardItem({ card }: { card: CraftsmanshipCard }) {
  const cardBody = (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-[#eae7e1] transition-shadow duration-300 hover:shadow-[0_10px_28px_rgba(36,45,41,0.09)]">
      <div className="relative aspect-square w-full overflow-hidden bg-[#dfdace]">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt={card.heading}
            fill
            draggable={false}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 78vw, (max-width: 1024px) 44vw, 23vw"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-xs tracking-widest text-muted-foreground uppercase">
            No image
          </div>
        )}

        {card.badgeName ? (
          <span className="absolute top-3 right-3 rounded-full bg-[#1e261f] px-3 py-1 text-[9.5px] font-semibold tracking-[0.08em] text-white uppercase shadow-sm">
            {card.badgeName}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-start px-4 py-4 lg:px-5 lg:py-4.5">
        <h3 className="font-display text-[17px] leading-snug font-medium text-charcoal lg:text-[18px]">
          {card.heading}
        </h3>
        {card.description ? (
          <p className="mt-1.5 flex items-start gap-2 text-[10.5px] leading-[1.45] tracking-[0.06em] text-muted-foreground uppercase">
            <span
              className="mt-[5px] size-1.5 shrink-0 rounded-full bg-charcoal/55"
              aria-hidden="true"
            />
            <span>{card.description}</span>
          </p>
        ) : null}
      </div>
    </article>
  );

  if (!card.url) return cardBody;

  if (isExternalUrl(card.url)) {
    return (
      <a
        href={card.url}
        target="_blank"
        rel="noopener noreferrer"
        draggable={false}
        className="block h-full"
      >
        {cardBody}
      </a>
    );
  }

  return (
    <Link href={card.url} draggable={false} className="block h-full">
      {cardBody}
    </Link>
  );
}

export function CraftsmanshipSection({
  config,
}: {
  config: StorefrontCraftsmanship;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [snapCount, setSnapCount] = useState(0);

  const cards = config.cards;
  const isCarousel = cards.length > 4;

  useEffect(() => {
    if (!api || !isCarousel) return;
    const sync = () => {
      setSelected(api.selectedScrollSnap());
      setSnapCount(api.scrollSnapList().length);
    };
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api, isCarousel]);

  if (!config.mainHeading && cards.length === 0) return null;

  return (
    <section
      id="craftsmanship"
      className="overflow-x-clip bg-warm-ivory py-16 lg:py-24"
      aria-labelledby="craftsmanship-heading"
    >
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-lg">
            {config.miniHeading ? (
              <span className="block text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                {config.miniHeading}
              </span>
            ) : null}
            {config.mainHeading ? (
              <h2
                id="craftsmanship-heading"
                className="mt-3 font-display text-[36px] leading-[1.08] font-normal tracking-[-0.02em] text-charcoal lg:text-[46px]"
              >
                {config.mainHeading}
              </h2>
            ) : null}
            {config.description ? (
              <p className="mt-4 text-[13.5px] leading-[1.6] text-muted-foreground lg:text-[14px]">
                {config.description}
              </p>
            ) : null}
          </div>

          {isCarousel ? (
            <div className="flex shrink-0 items-center gap-3 pb-1 text-[12px] text-muted-foreground">
              <span>Drag to explore</span>
              <span className="h-px w-8 bg-charcoal/40" aria-hidden="true" />
              <ArrowRight className="size-3.5 text-charcoal/70" aria-hidden="true" />
            </div>
          ) : null}
        </div>

        {cards.length > 0 ? (
          isCarousel ? (
            <div className="mt-10">
              <Carousel
                setApi={setApi}
                opts={{
                  align: "start",
                  loop: false,
                  dragFree: true,
                }}
                className="w-full cursor-grab select-none active:cursor-grabbing"
              >
                <CarouselContent className="-ml-5">
                  {cards.map((card) => (
                    <CarouselItem
                      key={card.id}
                      className="basis-[78%] pl-5 sm:basis-[44%] md:basis-[30%] lg:basis-[22.222%]"
                    >
                      <CraftsmanshipCardItem card={card} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>

              {snapCount > 1 ? (
                <div
                  className="mt-8 flex items-center justify-center gap-2"
                  role="tablist"
                  aria-label="Craftsmanship carousel pagination"
                >
                  {Array.from({ length: snapCount }, (_, index) => {
                    const active = selected === index;
                    return (
                      <button
                        key={index}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Go to slide ${index + 1}`}
                        onClick={() => api?.scrollTo(index)}
                        className={[
                          "h-[2.5px] cursor-pointer rounded-full transition-all duration-300",
                          active
                            ? "w-8 bg-[#1e261f]"
                            : "w-5 bg-[#d4d0c8] hover:bg-[#a8a399]",
                        ].join(" ")}
                      />
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {cards.map((card) => (
                <CraftsmanshipCardItem key={card.id} card={card} />
              ))}
            </div>
          )
        ) : null}
      </div>
    </section>
  );
}
