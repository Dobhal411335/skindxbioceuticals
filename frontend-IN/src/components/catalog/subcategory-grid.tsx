import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { hasVisibleHtmlContent } from "@/lib/rich-html";
import type { PublicSubcategory } from "@/types/catalog";

type SubcategoryGridProps = {
  mainSlug: string;
  mainName: string;
  subcategories: PublicSubcategory[];
};

function FeaturedSubcategoryCard({
  subcategory,
  href,
  index,
  spanClass,
  aspectClass,
}: {
  subcategory: PublicSubcategory;
  href: string;
  index: number;
  spanClass: string;
  aspectClass: string;
}) {
  const productCount = subcategory.products.length;
  const showDescription = hasVisibleHtmlContent(subcategory.description);
  const tag = `${String(index + 1).padStart(2, "0")} · ${subcategory.name}`;

  return (
    <Link
      href={href}
      className={[
        spanClass,
        "group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green",
      ].join(" ")}
    >
      <div className={`relative w-full overflow-hidden bg-surface-container ${aspectClass}`}>
        {subcategory.bannerUrl ? (
          <Image
            src={subcategory.bannerUrl}
            alt={subcategory.name}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 1024px) 100vw, 55vw"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-soft-sage/40 p-6">
            <span className="font-display text-2xl text-forest-green">
              {subcategory.name}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-6 lg:p-8">
        <div className="flex items-center justify-between gap-4">
          <span className="truncate text-[12px] font-semibold tracking-[0.12em] text-forest-green uppercase">
            {tag}
          </span>
          <span className="shrink-0 rounded-full bg-soft-sage px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-charcoal uppercase tabular-nums">
            {productCount} {productCount === 1 ? "Product" : "Products"}
          </span>
        </div>

        <div>
          <h3 className="font-display text-[26px] leading-snug font-normal text-charcoal transition-colors group-hover:text-forest-green lg:text-[28px]">
            {subcategory.name}
          </h3>
          {showDescription ? (
            <div
              className="rich-html mt-2 line-clamp-3 text-[14px] leading-[1.6] text-muted-foreground"
              dangerouslySetInnerHTML={{
                __html: subcategory.description ?? "",
              }}
            />
          ) : null}
        </div>

        <div className="inline-flex items-center gap-2 pt-1 text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
          <span>Explore Collection</span>
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}

function SecondarySubcategoryCard({
  subcategory,
  href,
  index,
}: {
  subcategory: PublicSubcategory;
  href: string;
  index: number;
}) {
  const productCount = subcategory.products.length;
  const showDescription = hasVisibleHtmlContent(subcategory.description);
  const tag = `${String(index + 1).padStart(2, "0")} · ${subcategory.name}`;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-container">
        {subcategory.bannerUrl ? (
          <Image
            src={subcategory.bannerUrl}
            alt={subcategory.name}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-soft-sage/40 p-6">
            <span className="font-display text-xl text-forest-green">
              {subcategory.name}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[12px] font-semibold tracking-[0.12em] text-forest-green uppercase">
            {tag}
          </span>
          <span className="shrink-0 rounded-full bg-soft-sage px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.08em] text-charcoal uppercase tabular-nums">
            {productCount} {productCount === 1 ? "Product" : "Products"}
          </span>
        </div>

        <div>
          <h3 className="font-display text-[22px] leading-snug font-medium text-charcoal transition-colors group-hover:text-forest-green">
            {subcategory.name}
          </h3>
          {showDescription ? (
            <div
              className="rich-html mt-2 line-clamp-3 text-[13px] leading-[1.6] text-muted-foreground"
              dangerouslySetInnerHTML={{
                __html: subcategory.description ?? "",
              }}
            />
          ) : null}
        </div>

        <div className="inline-flex items-center gap-2 pt-1 text-[12px] font-semibold tracking-[0.12em] text-forest-green uppercase">
          <span>Explore Collection</span>
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}

export function SubcategoryGrid({
  mainSlug,
  mainName,
  subcategories,
}: SubcategoryGridProps) {
  if (subcategories.length === 0) {
    return (
      <div className="flex flex-col justify-between gap-6 rounded-3xl bg-surface-container-low p-8 md:flex-row md:items-center lg:p-10">
        <div>
          <p className="font-display text-[26px] leading-snug text-charcoal">
            All {mainName} Formulations in One View
          </p>
          <p className="mt-1.5 max-w-2xl text-[14px] leading-[1.6] text-muted-foreground">
            This focused collection has no nested subcollections—explore the curated
            formulations directly below or browse all categories.
          </p>
        </div>
        <Link
          href="/category"
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-forest-green px-6 py-3 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-primary-container"
        >
          <span>All Categories</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const subHref = (slug: string) =>
    `/category/${encodeURIComponent(mainSlug)}/${encodeURIComponent(slug)}`;

  // 1 or 2 subcategories
  if (subcategories.length <= 2) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {subcategories.map((sub, idx) => (
          <FeaturedSubcategoryCard
            key={sub.id}
            subcategory={sub}
            href={subHref(sub.slug)}
            index={idx}
            spanClass={
              subcategories.length === 2
                ? idx === 0
                  ? "lg:col-span-7"
                  : "lg:col-span-5"
                : "lg:col-span-12"
            }
            aspectClass={
              idx === 0 ? "aspect-[16/10]" : "aspect-[4/3] lg:aspect-[5/4]"
            }
          />
        ))}
      </div>
    );
  }

  // 3+ subcategories: Featured Top Pair (7 / 5) + Responsive Secondary Row
  const topTwo = subcategories.slice(0, 2);
  const rest = subcategories.slice(2);
  const restCols = rest.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3";

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <FeaturedSubcategoryCard
          subcategory={topTwo[0]!}
          href={subHref(topTwo[0]!.slug)}
          index={0}
          spanClass="lg:col-span-7"
          aspectClass="aspect-[16/10]"
        />
        <FeaturedSubcategoryCard
          subcategory={topTwo[1]!}
          href={subHref(topTwo[1]!.slug)}
          index={1}
          spanClass="lg:col-span-5"
          aspectClass="aspect-[4/3] lg:aspect-[5/4]"
        />
      </div>

      <div className={`grid grid-cols-1 gap-8 ${restCols}`}>
        {rest.map((sub, idx) => (
          <SecondarySubcategoryCard
            key={sub.id}
            subcategory={sub}
            href={subHref(sub.slug)}
            index={idx + 2}
          />
        ))}
      </div>
    </div>
  );
}
