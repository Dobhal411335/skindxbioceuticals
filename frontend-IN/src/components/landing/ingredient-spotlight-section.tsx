"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, ShoppingCart } from "lucide-react";
import { useState } from "react";

import { useCartUi } from "@/components/cart/cart-ui-context";
import { ProductQuickView } from "@/components/landing/product-quick-view";
import { ProductWhatsAppButton } from "@/components/product/product-whatsapp-button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  buildCartPricingFields,
  priceProductForRole,
} from "@/features/products/product-pricing";
import { prefetchProductQuickView } from "@/features/products/product.service";
import { useCartActions } from "@/hooks/useCartActions";
import { useIsVendor } from "@/hooks/useIsVendor";
import { showError } from "@/lib/toast";
import type { PublicProductCard } from "@/types/product";

function stripHtml(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function RecentProductCard({
  product,
  onQuickView,
}: {
  product: PublicProductCard;
  onQuickView: (product: PublicProductCard) => void;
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
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-warm-ivory">
        <Link href={`/products/${product.slug}`} className="block size-full">
          <Image
            src={product.imageUrl || "https://placehold.co/480x360/png?text=SkinDx"}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 85vw, (max-width: 1024px) 50vw, 20vw"
          />
        </Link>

        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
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

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <Link href={`/products/${product.slug}`} className="block">
          <span className="block truncate text-[11px] font-semibold tracking-[0.1em] text-forest-green uppercase">
            {product.categoryName ?? "New Arrival"}
          </span>
          <h3 className="mt-1 line-clamp-1 text-[16px] font-semibold text-charcoal transition-colors group-hover:text-forest-green">
            {product.name}
          </h3>
          {description ? (
            <p className="mt-1 line-clamp-2 text-[13px] leading-[1.55] text-muted-foreground">
              {description}
            </p>
          ) : null}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-[15px] font-semibold text-charcoal tabular-nums">
            {formatInr(priced.unitPrice)}
          </span>
          <button
            type="button"
            disabled={!canAdd}
            aria-label={`Add ${product.name} to cart`}
            onClick={() => void handleAddToCart()}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-forest-green px-3.5 py-2 text-[11px] font-semibold tracking-[0.06em] text-white uppercase transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ShoppingCart className="size-3.5" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </article>
  );
}

type IngredientSpotlightSectionProps = {
  products?: PublicProductCard[];
};

/** Connected to API recent products; shows a carousel with arrows when > 5 items. */
export function IngredientSpotlightSection({
  products = [],
}: IngredientSpotlightSectionProps) {
  const [quickProduct, setQuickProduct] = useState<PublicProductCard | null>(null);

  if (products.length === 0) return null;

  const useCarousel = products.length > 5;

  return (
    <section
      id="recent-products"
      className="bg-soft-sage py-16"
      aria-labelledby="recent-products-heading"
    >
      <div className="container-page">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
              Just Added
            </span>
            <h2
              id="recent-products-heading"
              className="mt-1 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
            >
              Recently Added Products
            </h2>
          </div>
          <p className="max-w-md text-[14px] leading-[1.6] text-charcoal/75">
            Explore our latest dermatologist-guided formulations, newly added to
            the SkinDx collection.
          </p>
        </div>

        {useCarousel ? (
          <div className="relative">
            <Carousel
              opts={{ align: "start", loop: false }}
              className="w-full cursor-grab select-none active:cursor-grabbing"
            >
              <CarouselContent className="-ml-4">
                {products.map((product) => (
                  <CarouselItem
                    key={product.id}
                    className="basis-[80%] pl-4 sm:basis-1/2 md:basis-1/3 lg:basis-1/5"
                  >
                    <RecentProductCard
                      product={product}
                      onQuickView={setQuickProduct}
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="-left-3 hidden size-10 border-outline-variant bg-white text-charcoal shadow-md hover:border-forest-green hover:text-forest-green sm:flex">
                <ChevronLeft className="size-5" aria-hidden="true" />
              </CarouselPrevious>
              <CarouselNext className="-right-3 hidden size-10 border-outline-variant bg-white text-charcoal shadow-md hover:border-forest-green hover:text-forest-green sm:flex">
                <ChevronRight className="size-5" aria-hidden="true" />
              </CarouselNext>
            </Carousel>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {products.map((product) => (
              <RecentProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickProduct}
              />
            ))}
          </div>
        )}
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
