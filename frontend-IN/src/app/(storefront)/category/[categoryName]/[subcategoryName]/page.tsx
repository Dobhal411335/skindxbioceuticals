import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CategoryShop } from "@/components/catalog/category-shop";
import { CatalogProductSkeleton } from "@/components/catalog/catalog-product-skeleton";
import { getCategoryBySlugOrName } from "@/features/catalog/catalog.service";
import { getProductFacets } from "@/features/products/product.service";

type SubcategoryPageProps = {
  params: Promise<{ categoryName: string; subcategoryName: string }>;
};

export async function generateMetadata({
  params,
}: SubcategoryPageProps): Promise<Metadata> {
  const { categoryName, subcategoryName } = await params;
  const mainDecoded = decodeURIComponent(categoryName);
  const subDecoded = decodeURIComponent(subcategoryName);
  const category = await getCategoryBySlugOrName(mainDecoded);
  const subcategory = category?.subcategories.find(
    (item) =>
      item.slug === subDecoded ||
      item.name.toLowerCase() === subDecoded.toLowerCase(),
  );

  if (!category || !subcategory) {
    return { title: "Subcategory | SkinDx Bioceuticals" };
  }

  return {
    title: `${subcategory.name} | ${category.name} | SkinDx Bioceuticals`,
    description: `Shop ${subcategory.name} products in ${category.name} from SkinDx Bioc.`,
  };
}

export default async function SubcategoryProductsPage({
  params,
}: SubcategoryPageProps) {
  const { categoryName, subcategoryName } = await params;
  const mainDecoded = decodeURIComponent(categoryName);
  const subDecoded = decodeURIComponent(subcategoryName);

  const [category, facets] = await Promise.all([
    getCategoryBySlugOrName(mainDecoded),
    getProductFacets(),
  ]);

  if (!category) {
    notFound();
  }

  const subcategory = category.subcategories.find(
    (item) =>
      item.slug === subDecoded ||
      item.name.toLowerCase() === subDecoded.toLowerCase(),
  );

  if (!subcategory) {
    notFound();
  }

  return (
    <div className="bg-warm-ivory">
      {/* Editorial Header Band */}
      <section className="bg-white py-10">
        <div className="container-page">
          <nav
            aria-label="Breadcrumb"
            className="mb-10 flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase"
          >
            <Link href="/" className="transition-colors hover:text-forest-green hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/category"
              className="transition-colors hover:text-forest-green hover:underline"
            >
              Categories
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/category/${encodeURIComponent(category.slug)}`}
              className="transition-colors hover:text-forest-green hover:underline"
            >
              {category.name}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-charcoal">{subcategory.name}</span>
          </nav>

          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            {category.name}
          </span>
          <h1 className="mt-2 max-w-4xl font-display text-[32px] leading-[1.15] font-normal text-charcoal lg:text-[48px] lg:leading-[1.12]">
            {subcategory.name}
          </h1>
        </div>
      </section>

      {/* Catalog Shop Section */}
      <section className="container-page py-10 lg:py-14">
        <Suspense fallback={<CatalogProductSkeleton viewMode={3} count={6} />}>
          <CategoryShop
            facets={facets}
            lockedCategorySlug={category.slug}
            lockedSubcategorySlug={subcategory.slug}
            hideCarousel
            hideCategoryFilter
          />
        </Suspense>
      </section>
    </div>
  );
}
