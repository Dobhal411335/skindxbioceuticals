"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, Heart, ShoppingCart, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useCartUi } from "@/components/cart/cart-ui-context";
import { ProductQuickView } from "@/components/landing/product-quick-view";
import { ProductWhatsAppButton } from "@/components/product/product-whatsapp-button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  buildCartPricingFields,
  priceProductForRole,
} from "@/features/products/product-pricing";
import { prefetchProductQuickView } from "@/features/products/product.service";
import { useCarouselAutoplay } from "@/hooks/useCarouselAutoplay";
import { useCartActions } from "@/hooks/useCartActions";
import { useIsVendor } from "@/hooks/useIsVendor";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { showError } from "@/lib/toast";
import type { PublicProductCard, PublicProductHighlights } from "@/types/product";

function stripHtml(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function FeaturedHighlightCard({
  product,
  onQuickView,
}: {
  product: PublicProductCard;
  onQuickView: (product: PublicProductCard) => void;
}) {
  const { openCart } = useCartUi();
  const { add } = useCartActions();
  const { isInWishlist, toggle } = useWishlistActions();
  const isVendor = useIsVendor();

  const priced = priceProductForRole({
    price: product.price,
    vendorPrice: product.vendorPrice,
    isVendor,
    coupon: product.coupon ?? null,
  });
  const canAdd = Boolean(product.defaultVariantId) && product.quantity > 0;
  const description = stripHtml(product.description);
  const wished = isInWishlist(product.id);

  async function handleAddToCart() {
    if (!product.defaultVariantId || product.quantity <= 0) {
      showError("This product is out of stock.");
      return;
    }
    const pricing = buildCartPricingFields(product.price, product.coupon ?? null, {
      isVendor,
      vendorPrice: product.vendorPrice,
      b2cPrice: product.price,
    });
    const ok = await add({
      productId: product.id,
      variantId: product.defaultVariantId,
      slug: product.slug,
      name: product.name,
      image: product.imageUrl ?? "",
      alt: product.name,
      categoryName: product.categoryName,
      unitPriceInPaise: pricing.unitPriceInPaise,
      originalUnitPriceInPaise: pricing.originalUnitPriceInPaise,
      discountCode: pricing.discountCode,
      discountInPaise: pricing.discountInPaise,
      cgstPercent: product.tax?.cgst ?? 0,
      sgstPercent: product.tax?.sgst ?? 0,
      availableQuantity: product.quantity,
      quantity: 1,
    });
    if (ok) openCart();
  }

  async function handleToggleWishlist() {
    await toggle({
      productId: product.id,
      variantId: product.defaultVariantId,
      productName: product.name,
      productSlug: product.slug,
      categoryName: product.categoryName,
      imageUrl: product.imageUrl,
      price: String(priced.unitPrice),
      available: product.quantity > 0,
      quantity: 1,
      cgstPercent: product.tax?.cgst ?? 0,
      sgstPercent: product.tax?.sgst ?? 0,
    });
  }

  return (
    <article className="flex h-full flex-col justify-between rounded-3xl bg-white p-6 shadow-sm transition-all duration-200 hover:shadow-md">
      <div>
        <div className="group relative aspect-square overflow-hidden rounded-2xl bg-surface-container">
          <Link href={`/products/${product.slug}`} className="block size-full">
            <Image
              src={product.imageUrl || "https://placehold.co/600x600/png?text=SkinDx"}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </Link>
          <span className="absolute top-4 left-4 rounded-full bg-soft-sage px-3.5 py-1 text-[11px] font-semibold tracking-[0.08em] text-charcoal uppercase">
            #1 Featured
          </span>
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <button
              type="button"
              aria-label={wished ? `Remove ${product.name} from wishlist` : `Wishlist ${product.name}`}
              aria-pressed={wished}
              onClick={() => void handleToggleWishlist()}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-charcoal shadow-sm transition-colors hover:text-forest-green"
            >
              <Heart
                className={
                  wished
                    ? "size-4 fill-forest-green text-forest-green"
                    : "size-4"
                }
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              aria-label={`Quick view ${product.name}`}
              onMouseEnter={() => prefetchProductQuickView(product.slug)}
              onFocus={() => prefetchProductQuickView(product.slug)}
              onClick={() => onQuickView(product)}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-charcoal opacity-0 shadow-sm transition-all duration-200 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-forest-green hover:text-white"
            >
              <Eye className="size-4" aria-hidden="true" />
            </button>
            <ProductWhatsAppButton
              productName={product.name}
              productSlug={product.slug}
              className="size-9 border border-outline-variant/60 opacity-0 shadow-sm transition-all duration-200 group-hover:opacity-100 focus-visible:opacity-100"
              iconClassName="size-4"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase">
              {product.categoryName ?? "Featured Formula"}
            </span>
            <span className="inline-flex items-center gap-1 text-[13px] text-charcoal tabular-nums">
              <Star
                className="size-3.5 fill-forest-green text-forest-green"
                aria-hidden="true"
              />
              {product.averageRating > 0 ? product.averageRating.toFixed(1) : "4.9"}
            </span>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="font-display text-[26px] leading-snug font-normal text-charcoal transition-colors hover:text-forest-green"
          >
            {product.name}
          </Link>

          {description ? (
            <p className="line-clamp-3 text-[14px] leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2 pt-1">
            {product.categoryName ? (
              <span className="rounded-full bg-soft-sage px-3 py-1 text-[11px] font-semibold text-charcoal">
                {product.categoryName}
              </span>
            ) : null}
            <span className="rounded-full bg-soft-sage px-3 py-1 text-[11px] font-semibold text-charcoal">
              {product.quantity > 0 ? "In Stock" : "Out of Stock"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-outline-variant/60 pt-5">
        <div>
          <p className="text-[24px] font-semibold text-charcoal tabular-nums">
            {formatInr(priced.unitPrice)}
          </p>
          {priced.originalPrice != null && priced.originalPrice > priced.unitPrice ? (
            <p className="text-[13px] text-muted-foreground line-through tabular-nums">
              {formatInr(priced.originalPrice)}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          disabled={!canAdd}
          onClick={() => void handleAddToCart()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-forest-green px-7 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingCart className="size-4" aria-hidden="true" />
          <span>Add to Cart</span>
        </button>
      </div>
    </article>
  );
}

function PopularSupportingCard({
  product,
  onQuickView,
}: {
  product: PublicProductCard;
  onQuickView: (product: PublicProductCard) => void;
}) {
  const { openCart } = useCartUi();
  const { add } = useCartActions();
  const { isInWishlist, toggle } = useWishlistActions();
  const isVendor = useIsVendor();

  const priced = priceProductForRole({
    price: product.price,
    vendorPrice: product.vendorPrice,
    isVendor,
    coupon: product.coupon ?? null,
  });
  const canAdd = Boolean(product.defaultVariantId) && product.quantity > 0;
  const description = stripHtml(product.description);
  const wished = isInWishlist(product.id);

  async function handleAddToCart() {
    if (!product.defaultVariantId || product.quantity <= 0) {
      showError("This product is out of stock.");
      return;
    }
    const pricing = buildCartPricingFields(product.price, product.coupon ?? null, {
      isVendor,
      vendorPrice: product.vendorPrice,
      b2cPrice: product.price,
    });
    const ok = await add({
      productId: product.id,
      variantId: product.defaultVariantId,
      slug: product.slug,
      name: product.name,
      image: product.imageUrl ?? "",
      alt: product.name,
      categoryName: product.categoryName,
      unitPriceInPaise: pricing.unitPriceInPaise,
      originalUnitPriceInPaise: pricing.originalUnitPriceInPaise,
      discountCode: pricing.discountCode,
      discountInPaise: pricing.discountInPaise,
      cgstPercent: product.tax?.cgst ?? 0,
      sgstPercent: product.tax?.sgst ?? 0,
      availableQuantity: product.quantity,
      quantity: 1,
    });
    if (ok) openCart();
  }

  async function handleToggleWishlist() {
    await toggle({
      productId: product.id,
      variantId: product.defaultVariantId,
      productName: product.name,
      productSlug: product.slug,
      categoryName: product.categoryName,
      imageUrl: product.imageUrl,
      price: String(priced.unitPrice),
      available: product.quantity > 0,
      quantity: 1,
      cgstPercent: product.tax?.cgst ?? 0,
      sgstPercent: product.tax?.sgst ?? 0,
    });
  }

  return (
    <article className="group flex flex-col items-center gap-5 rounded-2xl bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md sm:flex-row">
      <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-surface-container sm:w-36">
        <Link href={`/products/${product.slug}`} className="block size-full">
          <Image
            src={product.imageUrl || "https://placehold.co/320x320/png?text=SkinDx"}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 144px"
          />
        </Link>
        <div className="absolute top-2 right-2 flex flex-col gap-1.5">
          <button
            type="button"
            aria-label={`Quick view ${product.name}`}
            onMouseEnter={() => prefetchProductQuickView(product.slug)}
            onFocus={() => prefetchProductQuickView(product.slug)}
            onClick={() => onQuickView(product)}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/95 text-charcoal opacity-0 shadow-sm transition-all duration-200 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-forest-green hover:text-white"
          >
            <Eye className="size-3.5" aria-hidden="true" />
          </button>
          <ProductWhatsAppButton
            productName={product.name}
            productSlug={product.slug}
            className="size-8 border border-outline-variant/60 opacity-0 shadow-sm transition-all duration-200 group-hover:opacity-100 focus-visible:opacity-100"
            iconClassName="size-3.5"
          />
        </div>
      </div>

      <div className="flex w-full min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase">
            {product.categoryName ?? "Popular"}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[13px] text-muted-foreground tabular-nums">
            <Star
              className="size-3.5 fill-forest-green text-forest-green"
              aria-hidden="true"
            />
            {product.averageRating > 0 ? product.averageRating.toFixed(1) : "4.8"}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="truncate font-display text-[21px] font-medium text-charcoal transition-colors hover:text-forest-green"
        >
          {product.name}
        </Link>

        {description ? (
          <p className="line-clamp-2 text-[13px] text-muted-foreground">
            {description}
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-4 pt-2">
          <span className="text-[19px] font-semibold text-charcoal tabular-nums">
            {formatInr(priced.unitPrice)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={wished ? `Remove ${product.name} from wishlist` : `Wishlist ${product.name}`}
              aria-pressed={wished}
              onClick={() => void handleToggleWishlist()}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-warm-ivory text-charcoal transition-colors hover:text-forest-green"
            >
              <Heart
                className={
                  wished
                    ? "size-4 fill-forest-green text-forest-green"
                    : "size-4"
                }
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              disabled={!canAdd}
              onClick={() => void handleAddToCart()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest-green px-5 py-2.5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart className="size-3.5" aria-hidden="true" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

type ProductHighlightColumnsProps = {
  highlights: PublicProductHighlights;
};

/** Shows Featured (carousel with in-view autoplay when > 1) + up to 5 Popular products. */
export function ProductHighlightColumns({
  highlights,
}: ProductHighlightColumnsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [quickProduct, setQuickProduct] = useState<PublicProductCard | null>(null);

  const featured = highlights.featured ?? [];
  const popular = highlights.bestSellers ?? [];

  const featuredSlides = featured.length > 0 ? featured : popular.slice(0, 1);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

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
    enabled: featuredSlides.length > 1,
    intervalMs: 4500,
    paused: !isInView || isPaused,
  });

  if (featuredSlides.length === 0) return null;

  const featuredIds = new Set(featuredSlides.map((p) => p.id));
  const supporting: PublicProductCard[] = [];
  const seen = new Set<string>();
  for (const item of [...popular, ...featured]) {
    if (seen.has(item.id)) continue;
    if (featuredIds.has(item.id) && popular.length > 1) continue;
    seen.add(item.id);
    supporting.push(item);
    if (supporting.length >= 5) break;
  }

  // Fallback if every popular product also overlapped featuredSlides.
  if (supporting.length === 0) {
    for (const item of popular) {
      if (item.id !== featuredSlides[0]?.id && !seen.has(item.id)) {
        seen.add(item.id);
        supporting.push(item);
      }
      if (supporting.length >= 5) break;
    }
  }

  return (
    <section
      ref={sectionRef}
      id="product-highlights"
      className="container-page py-16"
      aria-labelledby="product-highlights-heading"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Featured &amp; Popular
          </span>
          <h2
            id="product-highlights-heading"
            className="mt-1 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
          >
            Product Highlights
          </h2>
        </div>
        <Link
          href="/category"
          className="text-[12px] font-semibold tracking-[0.12em] text-charcoal underline underline-offset-4 uppercase transition-colors hover:text-forest-green"
        >
          Shop All Products
        </Link>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div
          className="relative flex h-full flex-col lg:col-span-5"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {featuredSlides.length === 1 ? (
            <FeaturedHighlightCard
              product={featuredSlides[0]!}
              onQuickView={setQuickProduct}
            />
          ) : (
            <div className="relative flex h-full flex-1 flex-col">
              <Carousel
                setApi={setApi}
                opts={{ loop: true, align: "start" }}
                className="h-full w-full [&>div]:h-full"
              >
                <CarouselContent className="-ml-4 h-full">
                  {featuredSlides.map((product) => (
                    <CarouselItem
                      key={product.id}
                      className="h-full basis-full pl-4"
                    >
                      <FeaturedHighlightCard
                        product={product}
                        onQuickView={setQuickProduct}
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>

              <button
                type="button"
                aria-label="Previous featured product"
                onClick={() => api?.scrollPrev()}
                className="absolute top-1/2 -left-3 z-20 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-white/95 text-charcoal shadow-md transition-colors hover:border-forest-green hover:text-forest-green sm:-left-4"
              >
                <ChevronLeft className="size-4.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Next featured product"
                onClick={() => api?.scrollNext()}
                className="absolute top-1/2 -right-3 z-20 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-white/95 text-charcoal shadow-md transition-colors hover:border-forest-green hover:text-forest-green sm:-right-4"
              >
                <ChevronRight className="size-4.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {supporting.length > 0 ? (
          <div className="flex h-full flex-col justify-between gap-4 lg:col-span-7">
            {supporting.map((product) => (
              <PopularSupportingCard
                key={product.id}
                product={product}
                onQuickView={setQuickProduct}
              />
            ))}
          </div>
        ) : null}
      </div>

      <ProductQuickView
        slug={quickProduct?.slug ?? null}
        categoryName={quickProduct?.categoryName}
        open={Boolean(quickProduct)}
        onOpenChange={(open) => {
          if (!open) setQuickProduct(null);
        }}
      />
    </section>
  );
}
