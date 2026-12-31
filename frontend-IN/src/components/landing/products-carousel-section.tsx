"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  FlaskConical,
  Heart,
  Leaf,
  ShoppingCart,
} from "lucide-react";
import { useEffect, useState } from "react";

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
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function ProductCarouselCard({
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
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-outline-variant/50 bg-white shadow-[0_8px_28px_rgba(36,45,41,0.05)] transition-shadow duration-300 hover:shadow-[0_14px_34px_rgba(36,45,41,0.1)]">
      <div className="relative aspect-square w-full overflow-hidden bg-white">
        <Link href={`/products/${product.slug}`} className="block size-full">
          <Image
            src={product.imageUrl || "https://placehold.co/600x600/png?text=SkinDx"}
            alt={product.name}
            fill
            className="object-contain transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 85vw, (max-width: 1024px) 48vw, 25vw"
          />
        </Link>
        <div className="absolute top-3.5 right-3.5 flex flex-col gap-2">
          <button
            type="button"
            aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={wished}
            onClick={() => void handleToggleWishlist()}
            className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-charcoal shadow-sm transition-all duration-200 hover:scale-105 hover:text-forest-green"
          >
            <Heart
              className={
                wished
                  ? "size-4 fill-forest-green text-forest-green"
                  : "size-4 stroke-[1.7]"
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
            className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-charcoal opacity-0 shadow-sm transition-all duration-200 group-hover:opacity-100 focus-visible:opacity-100 hover:scale-105 hover:bg-forest-green hover:text-white"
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

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <span className="block truncate text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {product.categoryName ?? "Clinical Formula"}
          </span>
          <Link
            href={`/products/${product.slug}`}
            className="mt-1.5 block truncate font-display text-[21px] leading-snug font-normal text-charcoal transition-colors hover:text-forest-green"
          >
            {product.name}
          </Link>
          {description ? (
            <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.5] text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-[17px] font-semibold text-charcoal tabular-nums">
              {formatInr(priced.unitPrice)}
            </span>
            {priced.originalPrice != null && priced.originalPrice > priced.unitPrice ? (
              <span className="text-[12px] text-muted-foreground line-through tabular-nums">
                {formatInr(priced.originalPrice)}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            disabled={!canAdd}
            aria-label={`Add ${product.name} to cart`}
            onClick={() => void handleAddToCart()}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-forest-green px-4 py-2.5 text-[11px] font-semibold tracking-[0.06em] text-white uppercase transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ShoppingCart className="size-3.5" aria-hidden="true" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </article>
  );
}

type ProductsCarouselSectionProps = {
  highlights: PublicProductHighlights;
  fallbackProducts?: PublicProductCard[];
};

export function ProductsCarouselSection({
  highlights,
  fallbackProducts = [],
}: ProductsCarouselSectionProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [snapCount, setSnapCount] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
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

  useEffect(() => {
    if (!api) return;
    const sync = () => {
      setSelected(api.selectedScrollSnap());
      setSnapCount(api.scrollSnapList().length);
      setCanPrev(api.canScrollPrev());
      setCanNext(api.canScrollNext());
    };
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);

  if (unique.length === 0) return null;

  return (
    <section
      id="products"
      className="container-page py-16"
      aria-labelledby="products-heading"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
        <div className="flex shrink-0 flex-col items-start lg:w-[270px] xl:w-[290px]">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Fresh Finds, Clinical Care
          </span>
          <h2
            id="products-heading"
            className="mt-4 font-display text-[38px] leading-[1.08] font-normal tracking-[-0.02em] text-charcoal lg:text-[44px]"
          >
            Our
            <br />
            <span className="italic text-forest-green">Products</span>
          </h2>
          <p className="mt-5 max-w-xs text-[14px] leading-[1.6] text-muted-foreground">
            Thoughtfully formulated essentials to bring clinical efficacy,
            comfort, and balance into your everyday skincare ritual.
          </p>
          <Link
            href="/category"
            className="group mt-7 inline-flex items-center gap-2.5 rounded-full bg-forest-green px-6 py-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-primary-container"
          >
            <span>Explore All Products</span>
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="relative min-w-0 flex-1">
          <Carousel
            setApi={setApi}
            opts={{ align: "start", loop: false }}
            className="w-full cursor-grab select-none active:cursor-grabbing"
          >
            <CarouselContent className="-ml-5">
              {unique.map((product) => (
                <CarouselItem
                  key={product.id}
                  className="basis-[85%] pl-5 sm:basis-[48%] lg:basis-[34%]"
                >
                  <ProductCarouselCard product={product} onQuickView={setQuickProduct} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          {canPrev ? (
            <button
              type="button"
              aria-label="Previous products"
              onClick={() => api?.scrollPrev()}
              className="absolute top-[42%] left-2 z-10 hidden size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-white text-charcoal shadow-md transition-all hover:border-forest-green hover:text-forest-green sm:flex"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
          ) : null}

          {canNext ? (
            <button
              type="button"
              aria-label="Next products"
              onClick={() => api?.scrollNext()}
              className="absolute top-[42%] -right-3 z-10 hidden size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-white text-charcoal shadow-md transition-all hover:border-forest-green hover:text-forest-green sm:flex lg:-right-5"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          ) : null}

          {snapCount > 1 ? (
            <div
              className="mt-6 flex items-center gap-2"
              role="tablist"
              aria-label="Product carousel pages"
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
                      "h-1.5 cursor-pointer rounded-full transition-all duration-300",
                      active
                        ? "w-7 bg-forest-green"
                        : "w-2 bg-outline-variant hover:bg-forest-green/50",
                    ].join(" ")}
                  />
                );
              })}
            </div>
          ) : null}
        </div>
      </div>

      {/* Static Feature Banner Strip */}
      <div className="mt-14 grid grid-cols-1 overflow-hidden rounded-[2rem] border border-outline-variant/60 bg-white shadow-[0_8px_30px_rgba(36,45,41,0.06)] transition-shadow duration-300 hover:shadow-[0_14px_38px_rgba(36,45,41,0.1)] lg:grid-cols-[1.05fr_1.6fr_1.05fr]">
        {/* Left Dark Card: Clinical Services */}
        <Link
          href="/doctors"
          className="group flex origin-center items-end justify-between gap-4 bg-primary-container p-7 text-white transition-all duration-300 ease-out hover:z-10 hover:scale-[1.02] hover:bg-forest-green"
        >
          <div className="flex h-full min-w-0 flex-1 flex-col justify-between gap-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.14em] text-soft-sage uppercase transition-colors duration-300 group-hover:text-white">
                Clinical Services
              </span>
              <h3 className="mt-2 font-display text-[23px] leading-[1.16] font-normal text-white transition-colors duration-300 group-hover:text-soft-sage">
                Formulated for your skin
              </h3>
              <p className="mt-2 text-[12px] leading-relaxed text-white/75 transition-colors duration-300 group-hover:text-white/90">
                Work with our experts to build routines made for you.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2.5 text-[11px] font-semibold text-white transition-colors duration-300 group-hover:text-soft-sage">
              <span>Explore Services</span>
              <span className="flex size-7 items-center justify-center rounded-full border border-white/40 transition-all duration-300 group-hover:border-soft-sage group-hover:bg-white/15">
                <ArrowRight
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </span>
          </div>
          <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-t-full bg-forest-green/40">
            <Image
              src="/person/Doctor_Register_Banner.webp"
              alt="Clinical dermatology services"
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              sizes="112px"
            />
          </div>
        </Link>

        {/* Middle White Card: 3 Value Pillars */}
        <div className="grid grid-cols-1 divide-y divide-outline-variant/50 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            {
              icon: Leaf,
              title: "Clean Actives",
              desc: "Transparent percentages for calmer, healthier skin.",
            },
            {
              icon: FlaskConical,
              title: "Exclusive Formulas",
              desc: "Targeted blends backed by dermatologists.",
            },
            {
              icon: Heart,
              title: "Loved by Many",
              desc: "Trusted by skincare routines across India.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group flex origin-center flex-col justify-center gap-2.5 px-6 py-7 transition-all duration-300 ease-out hover:z-10 hover:scale-[1.03] hover:bg-warm-ivory/60"
            >
              <span className="flex size-9 items-center justify-center rounded-full border border-outline-variant/70 text-forest-green transition-all duration-300 group-hover:scale-105 group-hover:border-forest-green group-hover:bg-forest-green group-hover:text-white">
                <Icon className="size-4 stroke-[1.6]" aria-hidden="true" />
              </span>
              <h3 className="font-display text-[17px] leading-snug text-charcoal transition-colors duration-300 group-hover:text-forest-green">
                {title}
              </h3>
              <p className="text-[12px] leading-relaxed text-muted-foreground transition-colors duration-300 group-hover:text-charcoal/80">
                {desc}
              </p>
              <span
                className="mt-1 h-px w-8 bg-charcoal/40 transition-all duration-300 group-hover:w-14 group-hover:bg-forest-green"
                aria-hidden="true"
              />
            </div>
          ))}
        </div>

        {/* Right Dark Card: The SkinDx Journal */}
        <Link
          href="/blog"
          className="group flex origin-center items-end justify-between gap-4 bg-primary-container p-7 text-white transition-all duration-300 ease-out hover:z-10 hover:scale-[1.02] hover:bg-forest-green"
        >
          <div className="flex h-full min-w-0 flex-1 flex-col justify-between gap-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.14em] text-soft-sage uppercase transition-colors duration-300 group-hover:text-white">
                The SkinDx Journal
              </span>
              <h3 className="mt-2 font-display text-[23px] leading-[1.16] font-normal text-white transition-colors duration-300 group-hover:text-soft-sage">
                Stories, tips &amp; skincare
              </h3>
            </div>
            <span className="inline-flex w-fit items-center gap-2.5 text-[11px] font-semibold text-white transition-colors duration-300 group-hover:text-soft-sage">
              <span>Explore More</span>
              <span className="flex size-7 items-center justify-center rounded-full border border-white/40 transition-all duration-300 group-hover:border-soft-sage group-hover:bg-white/15">
                <ArrowRight
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </span>
          </div>
          <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-t-full bg-forest-green/40">
            <Image
              src="/person/Doctor_Register.webp"
              alt="The SkinDx Journal"
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              sizes="112px"
            />
          </div>
        </Link>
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
