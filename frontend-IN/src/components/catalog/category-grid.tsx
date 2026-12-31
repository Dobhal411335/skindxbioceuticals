import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { hasVisibleHtmlContent } from "@/lib/rich-html";
import type { PublicCategory } from "@/types/catalog";

export type CategoryGridItem = PublicCategory & {
  imageUrl?: string | null;
  productCount?: number;
  subcategoryCount?: number;
};

type CategoryGridProps = {
  categories: CategoryGridItem[];
  showAllCard?: boolean;
};

function countMeta(category: CategoryGridItem): {
  count: number;
  label: string;
} | null {
  if (typeof category.subcategoryCount === "number") {
    return {
      count: category.subcategoryCount,
      label: category.subcategoryCount === 1 ? "Category" : "Categories",
    };
  }
  if (typeof category.productCount === "number") {
    return {
      count: category.productCount,
      label: category.productCount === 1 ? "Product" : "Products",
    };
  }
  return null;
}

function FeaturedCategoryCard({
  category,
  index,
  spanClass,
  aspectClass,
}: {
  category: CategoryGridItem;
  index: number;
  spanClass: string;
  aspectClass: string;
}) {
  const meta = countMeta(category);
  const showDescription = hasVisibleHtmlContent(category.description);
  const href = `/category/${encodeURIComponent(category.slug)}`;
  const order = String(index + 1).padStart(2, "0");

  return (
    <Link
      href={href}
      className={[
        spanClass,
        "group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green",
      ].join(" ")}
    >
      <div className={`relative w-full overflow-hidden bg-white ${aspectClass}`}>
        {category.imageUrl ? (
          <Image
            src={category.imageUrl}
            alt={category.name}
            fill
            className="object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-105 lg:p-5"
            sizes="(max-width: 1024px) 100vw, 55vw"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-soft-sage/40 p-6">
            <span className="font-display text-2xl text-forest-green">{category.name}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2.5 p-4 lg:p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase">
            {order} · {category.name}
          </span>
          {meta ? (
            <span className="shrink-0 rounded-full bg-warm-ivory px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase tabular-nums">
              {meta.count} {meta.label}
            </span>
          ) : null}
        </div>

        <div>
          <h2 className="font-display text-[20px] leading-snug font-normal text-charcoal transition-colors group-hover:text-forest-green lg:text-[22px]">
            {category.name}
          </h2>
          {showDescription ? (
            <div
              className="rich-html mt-1.5 line-clamp-2 text-[13px] leading-[1.5] text-muted-foreground"
              dangerouslySetInnerHTML={{ __html: category.description ?? "" }}
            />
          ) : null}
        </div>

        <div className="inline-flex items-center gap-1.5 pt-1 text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
          <span>Explore Collection</span>
          <ArrowRight
            className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}

function SecondaryCategoryCard({
  category,
  index,
}: {
  category: CategoryGridItem;
  index: number;
}) {
  const meta = countMeta(category);
  const showDescription = hasVisibleHtmlContent(category.description);
  const href = `/category/${encodeURIComponent(category.slug)}`;
  const order = String(index + 1).padStart(2, "0");

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-white">
        {category.imageUrl ? (
          <Image
            src={category.imageUrl}
            alt={category.name}
            fill
            className="object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-soft-sage/40 p-5">
            <span className="font-display text-lg text-forest-green">{category.name}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2.5 p-4 lg:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase">
            {order} · {category.name}
          </span>
          {meta ? (
            <span className="shrink-0 rounded-full bg-warm-ivory px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase tabular-nums">
              {meta.count} {meta.label}
            </span>
          ) : null}
        </div>

        <div>
          <h2 className="font-display text-[18px] leading-snug font-medium text-charcoal transition-colors group-hover:text-forest-green lg:text-[19px]">
            {category.name}
          </h2>
          {showDescription ? (
            <div
              className="rich-html mt-1.5 line-clamp-2 text-[12.5px] leading-[1.5] text-muted-foreground"
              dangerouslySetInnerHTML={{ __html: category.description ?? "" }}
            />
          ) : null}
        </div>

        <div className="inline-flex items-center gap-1.5 pt-0.5 text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase">
          <span>Explore Collection</span>
          <ArrowRight
            className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}

export function CategoryGrid({
  categories,
  showAllCard = false,
}: CategoryGridProps) {
  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-14 text-center">
        <p className="font-display text-2xl text-charcoal">No categories yet</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Published categories will appear here.
        </p>
      </div>
    );
  }

  // Asymmetric editorial layout: top 7/5 pair + 3-column secondary grid
  const featuredPair = categories.length >= 2 ? categories.slice(0, 2) : [];
  const rest = categories.length >= 2 ? categories.slice(2) : categories;

  return (
    <div className="flex flex-col gap-5">
      {featuredPair.length === 2 ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <FeaturedCategoryCard
            category={featuredPair[0]!}
            index={0}
            spanClass="lg:col-span-7"
            aspectClass="aspect-[16/9] lg:aspect-[21/10]"
          />
          <FeaturedCategoryCard
            category={featuredPair[1]!}
            index={1}
            spanClass="lg:col-span-5"
            aspectClass="aspect-[16/10] lg:aspect-[3/2]"
          />
        </div>
      ) : null}

      {rest.length > 0 || showAllCard ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {rest.map((category, idx) => (
            <SecondaryCategoryCard
              key={category.id}
              category={category}
              index={featuredPair.length + idx}
            />
          ))}

          {showAllCard ? (
            <Link
              href="/#featured-products"
              className="group flex flex-col justify-between overflow-hidden rounded-2xl bg-soft-sage p-5 shadow-sm transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green lg:p-6"
            >
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
                  Full Storefront
                </span>
                <h2 className="font-display text-[22px] leading-snug font-normal text-charcoal">
                  View All Formulations
                </h2>
                <p className="text-[13px] leading-[1.5] text-charcoal/75">
                  Browse the complete SkinDx.in catalog with price, availability,
                  and routine filters.
                </p>
              </div>
              <div className="pt-5">
                <span className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest-green px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-colors group-hover:bg-primary-container">
                  <span>Shop All Products</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
