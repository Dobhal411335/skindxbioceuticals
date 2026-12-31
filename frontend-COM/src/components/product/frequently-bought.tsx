"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Eye, Heart, ShoppingCart } from "lucide-react";

import {
  ProductDiscountBadge,
  ProductPriceDisplay,
} from "@/components/catalog/product-price-display";
import { useCartUi } from "@/components/cart/cart-ui-context";
import { ProductQuickView } from "@/components/landing/product-quick-view";
import { ProductRatingStars } from "@/components/landing/product-rating-stars";
import { ProductWhatsAppButton } from "@/components/product/product-whatsapp-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { prefetchProductQuickView } from "@/features/products/product.service";
import {
  buildCartPricingFields,
  discountPercentForBadge,
  priceProductForRole,
} from "@/features/products/product-pricing";
import { useCartActions } from "@/hooks/useCartActions";
import { useIsVendor } from "@/hooks/useIsVendor";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { showError, showSuccess } from "@/lib/toast";
import { cn, formatInr } from "@/lib/utils";
import type { PublicRelatedProduct } from "@/types/product";

type FrequentlyBoughtProps = {
  products: PublicRelatedProduct[];
};

export function FrequentlyBought({ products }: FrequentlyBoughtProps) {
  const bundle = products.slice(0, 6);
  const bundleKey = bundle.map((item) => item.id).join(",");

  const { add: addToCartAction, addMany: addManyToCartAction } = useCartActions();
  const { openCart } = useCartUi();
  const isVendor = useIsVendor();
  const {
    toggle: toggleWishlist,
    isInWishlist,
    authLoading: wishlistAuthLoading,
  } = useWishlistActions();
  const [wishlistPendingId, setWishlistPendingId] = useState<string | null>(null);
  const [cartPendingId, setCartPendingId] = useState<string | null>(null);
  const [quickView, setQuickView] = useState<{
    slug: string;
    categoryName: string | null;
  } | null>(null);
  const [selected, setSelected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(bundle.map((item) => [item.id, true])),
  );

  useEffect(() => {
    const ids = bundleKey.split(",").filter(Boolean);
    setSelected(Object.fromEntries(ids.map((id) => [id, true])));
  }, [bundleKey]);

  const selectedItems = useMemo(
    () => bundle.filter((item) => selected[item.id]),
    [bundle, selected],
  );

  const total = selectedItems.reduce((sum, item) => {
    const priced = priceProductForRole({
      price: item.price,
      vendorPrice: item.vendorPrice,
      isVendor,
      coupon: item.coupon ?? null,
    });
    return sum + priced.unitPrice;
  }, 0);

  function toCartAddInput(item: PublicRelatedProduct) {
    if (!item.defaultVariantId || item.quantity <= 0) return null;
    const pricing = buildCartPricingFields(item.price, item.coupon ?? null, {
      isVendor,
      vendorPrice: item.vendorPrice,
      b2cPrice: item.price,
    });
    return {
      productId: item.id,
      variantId: item.defaultVariantId,
      slug: item.slug,
      name: item.name,
      image: item.imageUrl ?? "",
      alt: item.name,
      categoryName: item.categoryName,
      unitPriceInPaise: pricing.unitPriceInPaise,
      originalUnitPriceInPaise: pricing.originalUnitPriceInPaise,
      discountCode: pricing.discountCode,
      discountInPaise: pricing.discountInPaise,
      cgstPercent: item.tax?.cgst ?? 0,
      sgstPercent: item.tax?.sgst ?? 0,
      availableQuantity: item.quantity,
      quantity: 1,
    };
  }

  async function addItemToCart(item: PublicRelatedProduct): Promise<boolean> {
    const input = toCartAddInput(item);
    if (!input) {
      showError("This product is out of stock.", { id: "fbt.cart.error" });
      return false;
    }
    return addToCartAction(input);
  }

  async function onAddToCart(item: PublicRelatedProduct) {
    if (cartPendingId) return;
    setCartPendingId(item.id);
    try {
      const ok = await addItemToCart(item);
      if (ok) openCart();
    } finally {
      setCartPendingId(null);
    }
  }

  async function onWishlist(item: PublicRelatedProduct) {
    if (wishlistPendingId || wishlistAuthLoading) return;
    setWishlistPendingId(item.id);
    try {
      await toggleWishlist({
        productId: item.id,
        variantId: item.defaultVariantId,
        productName: item.name,
        productSlug: item.slug,
        categoryName: item.categoryName,
        imageUrl: item.imageUrl,
        price: String(item.price),
        currency: "INR",
        available: item.quantity > 0,
        quantity: item.quantity,
        cgstPercent: item.tax?.cgst ?? 0,
        sgstPercent: item.tax?.sgst ?? 0,
        coupon: item.coupon ?? null,
      });
    } finally {
      setWishlistPendingId(null);
    }
  }

  async function addAll() {
    if (selectedItems.length === 0) {
      showError("Select at least one product.", { id: "cart.add.bundle.empty" });
      return;
    }

    const inputs = selectedItems
      .map((item) => toCartAddInput(item))
      .filter((input): input is NonNullable<typeof input> => input !== null);

    if (inputs.length === 0) {
      showError("Selected products are out of stock.", { id: "cart.add.error" });
      return;
    }

    const added = await addManyToCartAction(inputs);

    if (added > 0) {
      showSuccess(
        added === 1 ? "Added selected item to cart." : `Added ${added} selected items to cart.`,
        { id: "cart.add.bundle" },
      );
      openCart();
      return;
    }

    showError("Could not add items to cart.", { id: "cart.add.error" });
  }

  if (bundle.length === 0) return null;

  return (
    <section className="w-full section-space bg-[#f7f3eb]">
      <div className="container-page mx-auto px-4 sm:px-6">
        <h2 id="frequently-bought-together-heading" className="max-w-xl font-serif text-3xl md:text-5xl leading-[0.98] tracking-[-0.04em] text-[#1c2a2e] mb-5"
        >Frequently bought together</h2>
        <div className="mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-[#ef6a24] to-[#f0d8c9]" />
        <div className="flex flex-col xl:flex-row gap-8 items-start w-full mt-5">
          <div className="relative min-w-0 flex-1 px-1 sm:px-4">
            <Carousel opts={{ align: "start", loop: bundle.length > 3 }} className="w-full">
              <CarouselContent className="-ml-4">
                {bundle.map((item) => {
                  const priced = priceProductForRole({
                    price: item.price,
                    vendorPrice: item.vendorPrice,
                    isVendor,
                    coupon: item.coupon ?? null,
                  });
                  const discountPercent = discountPercentForBadge(priced);
                  const imageUrl = item.imageUrl || "https://placehold.co/600x600/png?text=SkinDx";
                  const checked = Boolean(selected[item.id]);
                  const canAdd = Boolean(item.defaultVariantId) && item.quantity > 0;
                  const inWishlist = isInWishlist(item.id);
                  const href = `/products/${item.slug}`;

                  return (
                    <CarouselItem
                      key={item.id}
                      className="basis-1/4 pl-4 sm:basis-1/2 lg:basis-1/3"
                    >
                      <article
                        className={cn(
                          "group relative flex h-full w-full min-w-0 flex-col rounded-xl border bg-card p-2 shadow-none transition-[border-color,box-shadow,opacity] duration-300",
                          checked
                            ? "border-border hover:border-primary hover:shadow-sm"
                            : "border-border/70 opacity-70",
                        )}
                      >
                        <div className="absolute top-3 left-3 z-20">
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(value) =>
                              setSelected((prev) => ({
                                ...prev,
                                [item.id]: value === true,
                              }))
                            }
                            aria-label={`Include ${item.name} in bundle`}
                            className="size-5 border-2 bg-card shadow-sm data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                          />
                        </div>

                        <div className="relative aspect-square overflow-hidden rounded-lg bg-surface">
                          <Link
                            href={href}
                            className="absolute inset-0 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Image
                              src={imageUrl}
                              alt={item.name}
                              fill
                              className="object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                              sizes="(max-width: 640px) 80vw, 260px"
                            />
                          </Link>

                          {discountPercent != null ? (
                            <ProductDiscountBadge
                              percent={discountPercent}
                              className="absolute top-2 left-10 z-10"
                            />
                          ) : null}

                          <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-2">
                            <Button
                              type="button"
                              size="icon"
                              variant="secondary"
                              className={cn(
                                "size-9 rounded-full border-2 bg-card shadow-sm transition-all duration-200",
                                "translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 focus-visible:translate-x-0 focus-visible:opacity-100",
                                inWishlist
                                  ? "border-primary text-primary opacity-100"
                                  : "border-primary/50 text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground",
                              )}
                              aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                              disabled={wishlistPendingId === item.id || wishlistAuthLoading}
                              onClick={() => void onWishlist(item)}
                            >
                              <Heart className={cn("size-3.5", inWishlist ? "fill-primary" : "")} />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="secondary"
                              className={cn(
                                "size-9 rounded-full border-2 border-foreground/40 bg-card text-foreground shadow-sm",
                                "translate-x-1 opacity-0 transition-all duration-200 delay-75",
                                "group-hover:translate-x-0 group-hover:opacity-100 focus-visible:translate-x-0 focus-visible:opacity-100",
                                "hover:border-foreground hover:bg-foreground hover:text-background",
                              )}
                              aria-label="Quick look"
                              onMouseEnter={() => prefetchProductQuickView(item.slug)}
                              onFocus={() => prefetchProductQuickView(item.slug)}
                              onClick={() =>
                                setQuickView({
                                  slug: item.slug,
                                  categoryName: item.categoryName,
                                })
                              }
                            >
                              <Eye className="size-3.5" />
                            </Button>
                            <ProductWhatsAppButton
                              productName={item.name}
                              productSlug={item.slug}
                              className={cn(
                                "size-9 border-primary/50",
                                "translate-x-1 opacity-0 transition-all duration-200 delay-100",
                                "group-hover:translate-x-0 group-hover:opacity-100 focus-visible:translate-x-0 focus-visible:opacity-100",
                              )}
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex flex-1 flex-col gap-2 px-0.5">
                          <p className="text-[11px] font-semibold tracking-[0.08em] text-primary uppercase">
                            {item.categoryName ?? "Product"}
                          </p>
                          <Link
                            href={href}
                            className="line-clamp-2 text-base leading-snug font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {item.name}
                          </Link>
                          <ProductRatingStars
                            averageRating={item.averageRating}
                            reviewCount={item.reviewCount}
                            className="text-foreground"
                          />
                          <ProductPriceDisplay
                            price={item.price}
                            vendorPrice={item.vendorPrice}
                            isVendor={isVendor}
                            coupon={item.coupon}
                            priced={priced}
                            showBadge={false}
                            size="lg"
                          />

                          <Button
                            type="button"
                            className={cn(
                              "mt-auto w-full rounded-full p-5 font-semibold transition-colors duration-300",
                              canAdd ? "bg-primary text-primary-foreground" : "",
                            )}
                            disabled={!canAdd || cartPendingId === item.id}
                            onClick={() => void onAddToCart(item)}
                          >
                            {canAdd ? (
                              <>
                                <ShoppingCart className="size-4" />
                                <span>Add To Cart</span>
                              </>
                            ) : (
                              "Out of stock"
                            )}
                          </Button>
                        </div>
                      </article>
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
              <CarouselPrevious className="-left-3 hidden size-10 lg:flex" />
              <CarouselNext className="-right-3 hidden size-10 lg:flex" />
            </Carousel>
          </div>

                  <div className="mx-auto w-full max-w-sm flex-shrink-0 xl:mx-0 xl:sticky xl:top-24">
            <div className="bg-card rounded-xl border border-border px-8 py-6 flex flex-col gap-5 shadow-sm justify-center">
              <div className="flex flex-col items-center justify-center">
                <p className="text-xl font-semibold text-black">Total for selected</p>
                <span className="font-bold text-3xl mt-1 block text-black">{formatInr(total)}</span>
                <p className="text-xs text-muted-foreground mt-1">
                  {selectedItems.length} product
                  {selectedItems.length === 1 ? "" : "s"} selected
                </p>
              </div>
              <Button
                size="lg"
                className="w-full mt-2 rounded-full border border-gray-500 hover:bg-primary hover:text-white cursor-pointer"
                type="button"
                onClick={() => void addAll()}
              >
                <ShoppingCart className="size-4" />
                Add selected to cart
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ProductQuickView
        slug={quickView?.slug ?? null}
        categoryName={quickView?.categoryName}
        open={Boolean(quickView)}
        onOpenChange={(open) => {
          if (!open) setQuickView(null);
        }}
      />
    </section>
  );
}
