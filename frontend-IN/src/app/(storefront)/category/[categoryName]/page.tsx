import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, BadgeCheck, Droplets, Leaf, Star } from "lucide-react";

import { SubcategoryGrid } from "@/components/catalog/subcategory-grid";
import {
  getCategories,
  getCategoryBySlugOrName,
} from "@/features/catalog/catalog.service";
import { getLandingProducts } from "@/features/products/product.service";

type CategoryPageProps = {
  params: Promise<{ categoryName: string }>;
};

const PHILOSOPHY_PILLARS = [
  {
    icon: BadgeCheck,
    title: "Full Composition",
    text: "Complete active percentages and pack sizes listed transparently on every bottle.",
  },
  {
    icon: Droplets,
    title: "pH-Balanced Bases",
    text: "Formulated to respect the skin's natural acid mantle during daily cleansing and care.",
  },
  {
    icon: Leaf,
    title: "Daily Layering",
    text: "Designed to layer effortlessly across morning protection and evening renewal.",
  },
] as const;

function stripHtml(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { categoryName } = await params;
  const decoded = decodeURIComponent(categoryName);
  const category = await getCategoryBySlugOrName(decoded);

  if (!category) {
    return {
      title: "Category | SkinDx Bioceuticals",
    };
  }

  return {
    title: `${category.name} | SkinDx Bioceuticals`,
    description:
      stripHtml(category.description) ||
      `Browse ${category.name} subcategories from SkinDx Bioceuticals.`,
  };
}

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({
    categoryName: category.slug,
  }));
}

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const { categoryName } = await params;
  const decoded = decodeURIComponent(categoryName);
  const [category, allCategories, landingProducts] = await Promise.all([
    getCategoryBySlugOrName(decoded),
    getCategories(),
    getLandingProducts(12),
  ]);

  if (!category) {
    notFound();
  }

  const subCount = category.subcategories.length;
  const totalProducts = category.subcategories.reduce(
    (sum, sub) => sum + sub.products.length,
    0,
  );
  const heroImage =
    category.bannerUrl ||
    category.subcategories.find((s) => s.bannerUrl)?.bannerUrl ||
    landingProducts[0]?.imageUrl ||
    "";
  const storyImage =
    category.subcategories[1]?.bannerUrl ||
    category.subcategories[0]?.bannerUrl ||
    heroImage;

  // Match products belonging to this category's subcategories, else fall back cleanly
  const categoryProductIds = new Set(
    category.subcategories.flatMap((sub) => sub.products.map((p) => p.id)),
  );
  const matchedProducts = landingProducts.filter((p) =>
    categoryProductIds.has(p.id),
  );
  const featuredProducts = (
    matchedProducts.length > 0 ? matchedProducts : landingProducts
  ).slice(0, 4);

  const relatedCategories = allCategories
    .filter((item) => item.slug !== category.slug)
    .slice(0, 4);

  const plainDescription =
    stripHtml(category.description) ||
    "Explore dermatologist-guided formulations organized by daily routine—crafted for barrier clarity, targeted treatment, and long-term scalp and skin health.";

  return (
    <div className="bg-warm-ivory">
      {/* SECTION 1: Category Hero (Kave + Nove Asymmetric Editorial Discovery) */}
      <section className="bg-white pt-6 pb-12 lg:pb-16">
        <div className="container-page">
          {/* Dynamic Breadcrumb & Parent Category Switcher */}
          <div className="flex flex-col gap-4 pb-8 md:flex-row md:items-center md:justify-between">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase"
            >
              <Link href="/" className="transition-colors hover:text-forest-green">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                href="/category"
                className="transition-colors hover:text-forest-green"
              >
                Categories
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-charcoal">{category.name}</span>
            </nav>

            {allCategories.length > 1 ? (
              <div
                className="flex flex-wrap items-center gap-2"
                role="tablist"
                aria-label="Switch parent category"
              >
                {allCategories.slice(0, 5).map((cat) => {
                  const isActive = cat.slug === category.slug;
                  return (
                    <Link
                      key={cat.id}
                      href={`/category/${encodeURIComponent(cat.slug)}`}
                      className={[
                        "rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors",
                        isActive
                          ? "bg-forest-green text-white"
                          : "bg-warm-ivory text-muted-foreground hover:bg-surface-container hover:text-charcoal",
                      ].join(" ")}
                    >
                      {cat.name}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Asymmetric Editorial Hero Grid */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col gap-5 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
                  Curated Collection
                </span>
                <span className="rounded-full bg-soft-sage px-3.5 py-1 text-[11px] font-semibold tracking-[0.08em] text-charcoal uppercase tabular-nums">
                  {subCount > 0
                    ? `${subCount} Subcollection${subCount === 1 ? "" : "s"} · ${totalProducts} Products`
                    : `${totalProducts} Formulations`}
                </span>
              </div>

              <h1 className="font-display text-[32px] leading-[1.14] font-normal text-balance text-charcoal lg:text-[48px] lg:leading-[1.12]">
                {category.name}
              </h1>

              <p className="max-w-xl text-[16px] leading-[1.6] text-pretty text-muted-foreground">
                {plainDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#featured-products"
                  className="inline-flex items-center gap-2 rounded-full bg-forest-green px-7 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-primary-container"
                >
                  <span>Explore Formulations</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
                <a
                  href="#subcategories"
                  className="inline-flex items-center gap-2 rounded-full bg-warm-ivory px-6 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-charcoal uppercase transition-colors hover:bg-surface-container"
                >
                  <span>Browse Subcollections</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-surface-container shadow-sm lg:aspect-[5/4]">
                {heroImage ? (
                  <Image
                    src={heroImage}
                    alt={category.name}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center bg-soft-sage/40 p-10 text-center">
                    <span className="font-display text-3xl text-forest-green">
                      {category.name}
                    </span>
                  </div>
                )}
                <div className="absolute right-4 bottom-4 left-4 rounded-2xl bg-primary-container px-5 py-3.5 text-white shadow-md sm:right-auto">
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-soft-sage uppercase">
                    Formulation Focus
                  </p>
                  <p className="mt-0.5 font-display text-[16px] text-white">
                    Barrier Clarity · Daily Routine Architecture
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Explore Subcategories (Adaptive Kave + Nove Asymmetric Grid) */}
      <section id="subcategories" className="py-16 lg:py-20">
        <div className="container-page">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
                Subcollections
              </span>
              <h2 className="mt-1.5 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]">
                Explore by Routine &amp; Concern
              </h2>
            </div>
            <span className="w-fit rounded-full bg-soft-sage px-4 py-1.5 text-[11px] font-semibold tracking-[0.08em] text-charcoal uppercase tabular-nums">
              {subCount > 0
                ? `${subCount} Subcollection${subCount === 1 ? "" : "s"}`
                : "Direct Collection"}
            </span>
          </div>

          <SubcategoryGrid
            mainSlug={category.slug}
            mainName={category.name}
            subcategories={category.subcategories}
          />
        </div>
      </section>

      {/* SECTION 3: Featured Products in This Category */}
      {featuredProducts.length > 0 ? (
        <section id="featured-products" className="bg-white py-16 lg:py-20">
          <div className="container-page">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
                  Clinical Essentials
                </span>
                <h2 className="mt-1.5 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]">
                  Featured in {category.name}
                </h2>
              </div>
              <Link
                href="/category"
                className="inline-flex w-fit items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase transition-colors hover:text-primary-container"
              >
                <span>View Full Catalog</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-warm-ivory shadow-sm transition-all duration-200 hover:shadow-md"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container"
                  >
                    <Image
                      src={
                        product.imageUrl ||
                        "https://placehold.co/480x600/png?text=SkinDx"
                      }
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-soft-sage px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-charcoal uppercase">
                      {product.quantity > 0 ? "In Stock" : "Out of Stock"}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-muted-foreground">
                        <span className="truncate text-[11px] font-semibold tracking-[0.08em] uppercase">
                          {product.categoryName ?? "Clinical Formula"}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold tabular-nums">
                          <Star
                            className="size-3.5 fill-forest-green text-forest-green"
                            aria-hidden="true"
                          />
                          {product.averageRating > 0
                            ? product.averageRating.toFixed(1)
                            : "4.9"}
                        </span>
                      </div>
                      <Link href={`/products/${product.slug}`}>
                        <h3 className="line-clamp-2 font-display text-[20px] leading-snug font-medium text-charcoal transition-colors group-hover:text-forest-green">
                          {product.name}
                        </h3>
                      </Link>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2">
                      <span className="font-display text-[22px] text-charcoal tabular-nums">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                      <Link
                        href={`/products/${product.slug}`}
                        className="rounded-full bg-forest-green px-4 py-2 text-[11px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-primary-container"
                      >
                        View Formula
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 4: Category Benefits & Formulation Philosophy */}
      <section className="bg-surface-container-low py-16 lg:py-20">
        <div className="container-page">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-surface-container shadow-sm">
                {storyImage ? (
                  <Image
                    src={storyImage}
                    alt={`${category.name} formulation studio`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 42vw"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center bg-soft-sage/40 font-display text-2xl text-forest-green">
                    SkinDx Lab
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-7">
              <div>
                <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
                  Formulation Philosophy
                </span>
                <h2 className="mt-2 font-display text-[30px] leading-[1.18] font-normal text-balance text-charcoal lg:text-[40px]">
                  Structured Routines Built Around Skin Barrier Clarity
                </h2>
                <p className="mt-4 text-[16px] leading-[1.6] text-pretty text-muted-foreground">
                  Every SkinDx Bioceuticals collection pairs purposeful active
                  concentrations with supportive textures—removing guesswork from daily
                  skincare so each step complements the next.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
                {PHILOSOPHY_PILLARS.map(({ icon: Icon, title, text }) => (
                  <div
                    key={title}
                    className="flex flex-col gap-2 rounded-2xl bg-white p-5 shadow-sm"
                  >
                    <Icon className="size-5 text-forest-green" aria-hidden="true" />
                    <h3 className="font-display text-[17px] font-medium text-charcoal">
                      {title}
                    </h3>
                    <p className="text-[13px] leading-[1.55] text-muted-foreground">
                      {text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Related Categories */}
      {relatedCategories.length > 0 ? (
        <section className="py-16 lg:py-20">
          <div className="container-page">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
                  Continue Exploring
                </span>
                <h2 className="mt-1.5 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]">
                  Related Collections
                </h2>
              </div>
              <p className="max-w-md text-[14px] leading-[1.6] text-muted-foreground">
                Discover adjacent collections formulated with the same clinical rigor
                and transparent ingredient standards.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedCategories.map((other) => (
                <Link
                  key={other.id}
                  href={`/category/${encodeURIComponent(other.slug)}`}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-200 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-container">
                    {other.bannerUrl ? (
                      <Image
                        src={other.bannerUrl}
                        alt={other.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center bg-soft-sage/40 p-4 text-center">
                        <span className="font-display text-lg text-forest-green">
                          {other.name}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                    <h3 className="font-display text-[20px] leading-snug font-medium text-charcoal transition-colors group-hover:text-forest-green">
                      {other.name}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.12em] text-muted-foreground uppercase transition-colors group-hover:text-forest-green">
                      <span>Explore</span>
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 6: Final Category CTA */}
      <section className="pb-16 lg:pb-20">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-8 rounded-3xl bg-forest-green p-8 text-white lg:flex-row lg:items-center lg:p-12">
            <div className="max-w-2xl">
              <span className="text-[12px] font-semibold tracking-[0.14em] text-soft-sage uppercase">
                Complete Storefront
              </span>
              <h2 className="mt-2 font-display text-[28px] leading-[1.2] font-normal text-balance text-white lg:text-[38px]">
                Ready to explore the complete {category.name} catalog?
              </h2>
              <p className="mt-3 text-[14px] leading-[1.6] text-pretty text-soft-sage">
                Filter by skin concern, active ingredient, and daily routine step with
                full composition details on every formulation.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href="/category"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-charcoal uppercase transition-colors hover:bg-soft-sage"
              >
                <span>Shop All Categories</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/cart"
                className="inline-flex items-center gap-2 rounded-full border border-soft-sage/40 px-6 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-primary-container"
              >
                <span>View Bag</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
