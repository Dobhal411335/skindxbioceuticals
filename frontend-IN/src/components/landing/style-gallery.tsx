"use client";

import Link from "next/link";
import { ArrowRight, Camera } from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  GALLERY_DESKTOP_COLUMNS,
  GALLERY_MAX_ITEMS_PER_COLUMN,
  GALLERY_MOBILE_COLUMNS,
  packGalleryColumns,
} from "@/lib/gallery-pack";
import { cn } from "@/lib/utils";
import type { GalleryItem } from "@/types/gallery";

const TEXT_CARD_STYLES = [
  {
    wrapper: "bg-soft-sage text-charcoal border border-outline-variant/40",
    body: "text-charcoal/75",
    cta: "bg-forest-green text-white hover:bg-primary-container",
  },
  {
    wrapper: "bg-white text-charcoal border border-outline-variant/60",
    body: "text-muted-foreground",
    cta: "bg-forest-green text-white hover:bg-primary-container",
  },
  {
    wrapper: "bg-forest-green text-white",
    body: "text-soft-sage",
    cta: "bg-white text-forest-green hover:bg-soft-sage",
  },
] as const;

function optionalHref(url: string | undefined): string {
  const trimmed = url?.trim();
  if (!trimmed || trimmed === "#") return "";
  return trimmed;
}

function GalleryMedia({
  item,
  alt,
  priority = false,
  className,
}: {
  item: GalleryItem;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  if (item.mediaType === "video") {
    return (
      <video
        src={item.mediaUrl}
        className={cn("h-auto w-full object-cover", className)}
        muted
        playsInline
        autoPlay
        loop
        preload="metadata"
        aria-label={alt}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- masonry needs natural media height
    <img
      src={item.mediaUrl}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn("h-auto w-full object-cover", className)}
    />
  );
}

function GalleryTextCard({
  item,
  styleIndex,
}: {
  item: GalleryItem;
  styleIndex: number;
}) {
  const href = optionalHref(item.buttonUrl);
  const style = TEXT_CARD_STYLES[styleIndex % TEXT_CARD_STYLES.length]!;

  return (
    <div
      className={cn(
        "flex min-h-[14rem] flex-col justify-between rounded-3xl p-6 shadow-[0_8px_24px_rgba(36,45,41,0.05)] sm:min-h-[16rem] sm:p-7",
        style.wrapper,
      )}
    >
      <div>
        <h3 className="font-display text-2xl font-normal tracking-[-0.02em] sm:text-3xl">
          {item.heading}
        </h3>
        <p className={cn("mt-3 text-sm leading-relaxed", style.body)}>
          {item.description}
        </p>
      </div>
      {item.buttonLabel && href ? (
        <div className="mt-6">
          <Link
            href={href}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors",
              style.cta,
            )}
          >
            <span>{item.buttonLabel}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function GalleryTile({
  item,
  index,
  priority = false,
}: {
  item: GalleryItem;
  index: number;
  priority?: boolean;
}) {
  const alt = `Gallery media ${index + 1}`;
  const delayMs = Math.min(index * 45, 360);

  if (item.mediaType === "text_card") {
    return (
      <div
        role="listitem"
        className="group break-inside-avoid motion-safe:animate-[fade-up_0.55s_ease-out_both] motion-reduce:animate-none"
        style={{ animationDelay: `${delayMs}ms` }}
      >
        <GalleryTextCard item={item} styleIndex={index} />
      </div>
    );
  }

  const href = optionalHref(item.clickUrl);
  const media = (
    <div className="overflow-hidden rounded-3xl border border-outline-variant/40 bg-surface-container shadow-[0_8px_24px_rgba(36,45,41,0.05)] transition-shadow duration-300 group-hover:shadow-[0_14px_32px_rgba(36,45,41,0.1)]">
      <GalleryMedia
        item={item}
        alt={alt}
        priority={priority}
        className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );

  return (
    <div
      role="listitem"
      className="group break-inside-avoid motion-safe:animate-[fade-up_0.55s_ease-out_both] motion-reduce:animate-none"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {href ? (
        <Link href={href} className="block focus-visible:outline-none">
          {media}
        </Link>
      ) : (
        media
      )}
    </div>
  );
}

function PackedMasonry({
  items,
  columnCount,
  className,
}: {
  items: GalleryItem[];
  columnCount: number;
  className?: string;
}) {
  const columns = packGalleryColumns(
    items,
    columnCount,
    GALLERY_MAX_ITEMS_PER_COLUMN,
  );

  return (
    <div className={cn("flex gap-5", className)} role="list">
      {columns.map((column, columnIndex) => (
        <div
          key={`gallery-col-${columnIndex}`}
          className="flex min-w-0 flex-1 flex-col gap-5"
        >
          {column.map((item, rowIndex) => {
            const globalIndex = rowIndex * columnCount + columnIndex;
            return (
              <GalleryTile
                key={item.id}
                item={item}
                index={globalIndex}
                priority={globalIndex < 4}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

function FullscreenGallery({ items }: { items: GalleryItem[] }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="group inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-forest-green px-6 py-3 text-[12px] font-semibold text-white transition-colors hover:bg-primary-container"
        >
          <Camera className="size-4" aria-hidden="true" />
          <span>View Full Gallery</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] w-[min(96vw,72rem)] max-w-6xl overflow-y-auto rounded-3xl border-outline-variant bg-warm-ivory sm:max-w-6xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal text-charcoal">
            Lookbook <span className="italic text-forest-green">Gallery</span>
          </DialogTitle>
        </DialogHeader>
        <div className="columns-1 gap-4 pt-2 sm:columns-2 md:columns-3">
          {items.map((item, index) => (
            <div key={item.id} className="mb-4 break-inside-avoid">
              {item.mediaType === "text_card" ? (
                <GalleryTextCard item={item} styleIndex={index} />
              ) : item.mediaType === "video" ? (
                <video
                  src={item.mediaUrl}
                  className="h-auto w-full rounded-3xl object-cover"
                  muted
                  playsInline
                  controls
                  preload="metadata"
                  aria-label={`Gallery detail ${index + 1}`}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- fullscreen masonry uses natural height
                <img
                  src={item.mediaUrl}
                  alt={`Gallery detail ${index + 1}`}
                  className="h-auto w-full rounded-3xl object-cover"
                  loading="lazy"
                />
              )}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function GalleryRemainderCarousel({
  items,
  startIndex,
  className,
}: {
  items: GalleryItem[];
  startIndex: number;
  className?: string;
}) {
  if (items.length === 0) return null;

  return (
    <div className={cn("mt-5", className)}>
      <Carousel
        opts={{ align: "start", loop: items.length > 2 }}
        className="w-full"
      >
        <CarouselContent className="-ml-5">
          {items.map((item, idx) => (
            <CarouselItem
              key={item.id}
              className="basis-1/2 pl-5 sm:basis-1/3 lg:basis-1/4"
            >
              <GalleryTile item={item} index={startIndex + idx} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-left-3 hidden size-10 border-outline-variant bg-white text-charcoal shadow-md hover:border-forest-green hover:text-forest-green sm:flex" />
        <CarouselNext className="-right-3 hidden size-10 border-outline-variant bg-white text-charcoal shadow-md hover:border-forest-green hover:text-forest-green sm:flex" />
      </Carousel>
    </div>
  );
}

export function StyleGallery({ items }: { items: GalleryItem[] }) {
  if (!items.length) {
    return null;
  }

  const mobileRest = items.slice(4);
  const desktopRest = items.slice(8);

  return (
    <section
      className="container-page py-16 "
      aria-labelledby="gallery-heading"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Visual Journal
          </span>
          <h2
            id="gallery-heading"
            className="mt-2 font-display text-[32px] leading-[1.12] font-normal tracking-[-0.02em] text-charcoal lg:text-[42px]"
          >
            Lookbook <span className="italic text-forest-green">Gallery</span>
          </h2>
        </div>

        <FullscreenGallery items={items} />
      </div>

      <div>
        <PackedMasonry
          items={items.slice(0, 4)}
          columnCount={GALLERY_MOBILE_COLUMNS}
          className="lg:hidden"
        />
        <GalleryRemainderCarousel
          items={mobileRest}
          startIndex={4}
          className="lg:hidden"
        />

        <PackedMasonry
          items={items.slice(0, 8)}
          columnCount={GALLERY_DESKTOP_COLUMNS}
          className="hidden lg:flex"
        />
        <GalleryRemainderCarousel
          items={desktopRest}
          startIndex={8}
          className="hidden lg:block"
        />
      </div>
    </section>
  );
}
