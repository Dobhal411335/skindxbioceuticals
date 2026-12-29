"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, ShoppingBag, Star } from "lucide-react";
import { useState } from "react";

import { useCartUi } from "@/components/cart/cart-ui-context";
import { ProductQuickView } from "@/components/landing/product-quick-view";
import {
  buildCartPricingFields,
  priceProductForRole,
} from "@/features/products/product-pricing";
import { prefetchProductQuickView } from "@/features/products/product.service";
import { useCartActions } from "@/hooks/useCartActions";
import { useIsVendor } from "@/hooks/useIsVendor";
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

function FeaturedBestsellerCard({
  product,
  onQuickView,
}: {
  product: PublicProductCard;
  onQuickView: (p: PublicProductCard) => void;
}) {
  const { openCart } = useCartUi();
  const { add } = useCartActions();
  const isVendor = useIsVendor();

  const priced = priceProductForRole({
    price: product.price,
    vendorPrice: product.vendorPrice,
    isVendor,
    coupon: product.coupon ?? null,
  });
  const canAdd = Boolean(product.defaultVariantId) && product.quantity > 0;
  const description = stripHtml(product.description);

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

  return (
    <article className="flex flex-col justify-between rounded-3xl bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md lg:col-span-5">
      <div>
        <div className="group relative aspect-square overflow-hidden rounded-2xl bg-surface-container">
          <Link href={`/products/${product.slug}`} className="block size-full">
            <Image
              src={product.imageUrl || "https://placehold.co/600x600/png?text=SkinDx"}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </Link>
          <span className="absolute top-4 left-4 rounded-full bg-soft-sage px-3.5 py-1 text-[11px] font-semibold tracking-[0.08em] text-charcoal uppercase">
            #1 Bestseller
          </span>
          <button
            type="button"
            aria-label={`Quick view ${product.name}`}
            onMouseEnter={() => prefetchProductQuickView(product.slug)}
            onClick={() => onQuickView(product)}
            className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-white/95 text-charcoal shadow-sm transition-colors hover:text-forest-green"
          >
            <Eye className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-2 pt-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase">
              {product.categoryName ?? "Clinical Formula"}
            </span>
            <span className="inline-flex items-center gap-1 text-[13px] text-charcoal tabular-nums">
              <Star className="size-3.5 fill-forest-green text-forest-green" aria-hidden="true" />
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
          <p className="font-body text-[24px] font-semibold text-charcoal tabular-nums">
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
          className="inline-flex items-center gap-2 rounded-full bg-forest-green px-6 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-primary-container disabled:opacity-50"
        >
          <ShoppingBag className="size-4" aria-hidden="true" />
          Add to Cart
        </button>
      </div>
    </article>
  );
}

function SupportingBestsellerCard({
  product,
  onQuickView,
}: {
  product: PublicProductCard;
  onQuickView: (p: PublicProductCard) => void;
}) {
  const { openCart } = useCartUi();
  const { add } = useCartActions();
  const isVendor = useIsVendor();

  const priced = priceProductForRole({
    price: product.price,
    vendorPrice: product.vendorPrice,
    isVendor,
    coupon: product.coupon ?? null,
  });
  const canAdd = Boolean(product.defaultVariantId) && product.quantity > 0;
  const description = stripHtml(product.description);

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

  return (
    <article className="flex flex-col items-center gap-5 rounded-2xl bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md sm:flex-row">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-surface-container sm:w-36"
      >
        <Image
          src={product.imageUrl || "https://placehold.co/320x320/png?text=SkinDx"}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 hover:scale-105"
          sizes="(max-width: 640px) 100vw, 144px"
        />
      </Link>

      <div className="flex w-full min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold tracking-[0.12em] text-forest-green uppercase">
            {product.categoryName ?? "Clinical Formula"}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[13px] text-muted-foreground tabular-nums">
            <Star className="size-3.5 fill-forest-green text-forest-green" aria-hidden="true" />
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
          <p className="line-clamp-2 text-[13px] text-muted-foreground">{description}</p>
        ) : null}

        <div className="flex items-center justify-between gap-3 pt-2">
          <span className="text-[19px] font-semibold text-charcoal tabular-nums">
            {formatInr(priced.unitPrice)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`Quick view ${product.name}`}
              onMouseEnter={() => prefetchProductQuickView(product.slug)}
              onClick={() => onQuickView(product)}
              className="flex size-9 items-center justify-center rounded-full bg-warm-ivory text-charcoal transition-colors hover:text-forest-green"
            >
              <Eye className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={!canAdd}
              onClick={() => void handleAddToCart()}
              className="rounded-full bg-forest-green px-5 py-2.5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-primary-container disabled:opacity-50"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

type ProductHighlightColumnsProps = {
  highlights: PublicProductHighlights;
  fallbackProducts?: PublicProductCard[];
};

export function ProductHighlightColumns({
  highlights,
  fallbackProducts = [],
}: ProductHighlightColumnsProps) {
  const [quickProduct, setQuickProduct] = useState<PublicProductCard | null>(null);

  const combined = [
    ...highlights.featured,
    ...highlights.bestSellers,
    ...highlights.recent,
    ...fallbackProducts,
  ];
  const unique: PublicProductCard[] = [];
  const seen = new Set<string>();
  for (const item of combined) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      unique.push(item);
    }
  }

  if (unique.length === 0) return null;

  const mainProduct = unique[0]!;
  const supporting = unique.slice(1, 4);

  return (
    <section
      id="featured-products"
      className="container-page py-16 lg:py-24"
      aria-labelledby="bestsellers-heading"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Most Requested
          </span>
          <h2
            id="bestsellers-heading"
            className="mt-1 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
          >
            Clinical Bestsellers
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
        <FeaturedBestsellerCard product={mainProduct} onQuickView={setQuickProduct} />

        {supporting.length > 0 ? (
          <div className="flex flex-col justify-between gap-4 lg:col-span-7">
            {supporting.map((product) => (
              <SupportingBestsellerCard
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
