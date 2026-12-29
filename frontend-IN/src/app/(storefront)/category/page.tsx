import Link from "next/link";
import type { Metadata } from "next";

import { CategoryGrid } from "@/components/catalog/category-grid";
import { getCategories } from "@/features/catalog/catalog.service";
import { getProductFacets } from "@/features/products/product.service";

const CATEGORY_EYEBROW = "Curated Collections";
const CATEGORY_TITLE = "Advanced & Innovative Skincare Range";
const CATEGORY_DESCRIPTION =
  "Explore dermatologist-guided formulations organized by daily routine—designed for barrier clarity, targeted treatment, and long-term scalp and skin health.";

export const metadata: Metadata = {
  title: "Categories | SkinDx Bioceuticals",
  description: CATEGORY_DESCRIPTION,
};

export default async function CategoryIndexPage() {
  const [categories, facets] = await Promise.all([
    getCategories(),
    getProductFacets(),
  ]);

  const facetBySlug = new Map(
    facets.categories.map((item) => [item.slug, item] as const),
  );

  const gridItems = categories.map((category) => {
    const facet = facetBySlug.get(category.slug);
    return {
      ...category,
      imageUrl: category.bannerUrl || facet?.imageUrl || null,
      productCount: facet?.productCount,
    };
  });

  return (
    <div className="bg-warm-ivory">
      {/* Breadcrumb & Editorial Heading */}
      <section className="bg-white py-12 lg:py-16">
        <div className="container-page">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase"
          >
            <Link href="/" className="transition-colors hover:text-forest-green">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-charcoal">Categories</span>
            <span aria-hidden="true">/</span>
            <span className="text-charcoal">SkinDx Bioceuticals Range</span>
          </nav>

          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
                {CATEGORY_EYEBROW}
              </span>
              <h1 className="mt-2 font-display text-[32px] leading-[1.15] font-normal text-balance text-charcoal lg:text-[52px] lg:leading-[1.12]">
                {CATEGORY_TITLE}
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-[14px] leading-[1.6] text-pretty text-muted-foreground">
                {CATEGORY_DESCRIPTION}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Asymmetric Category Grid */}
      <section
        aria-label="Product categories"
        className="container-page py-16 lg:py-20"
      >
        <CategoryGrid categories={gridItems} showAllCard />
      </section>
    </div>
  );
}
