"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, ShoppingCart, X } from "lucide-react";

import {
  ProductDiscountBadge,
  ProductPriceDisplay,
} from "@/components/catalog/product-price-display";
import { useCartUi } from "@/components/cart/cart-ui-context";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchProductBySlugClient } from "@/features/products/product.service";
import {
  buildCartPricingFields,
  discountPercentForBadge,
  priceProductForRole,
  stockQtyBadgeClass,
} from "@/features/products/product-pricing";
import { useIsVendor } from "@/hooks/useIsVendor";
import type { WishlistItem } from "@/features/wishlist/wishlist.types";
import { wishlistService } from "@/features/wishlist/wishlist.service";
import { useAuth } from "@/hooks/useAuth";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { writeGuestWishlist } from "@/lib/guest-wishlist-storage";
import { showError } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { setWishlistItems } from "@/store/slices/wishlistSlice";

export function WishlistPageView() {
  const dispatch = useAppDispatch();
  const { isLoading: authLoading, isAuthenticated, user } = useAuth();
  const usesAccountWishlist = isAuthenticated && user?.role === "CUSTOMER";
  const isVendor = useIsVendor();
  const { items, remove, toggle } = useWishlistActions();
  const { add: addToCartAction } = useCartActions();
  const { openCart } = useCartUi();
  const status = useAppSelector((state) => state.wishlist.status);
  const hydrated = useAppSelector((state) => state.wishlist.hydrated);
  const error = useAppSelector((state) => state.wishlist.error);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [cartPendingId, setCartPendingId] = useState<string | null>(null);
  const [stockRefreshDone, setStockRefreshDone] = useState(false);

  // Wait for auth bootstrap + CartWishlistSyncBridge hydrate before empty state.
  const loading =
    authLoading ||
    !hydrated ||
    status === "syncing" ||
    status === "loading";

  useEffect(() => {
    setStockRefreshDone(false);
  }, [usesAccountWishlist]);

  // Refresh live catalog fields: wishlist API for customers; PDP for guests/vendors
  // (localStorage snapshots become stale after admin stock/price updates).
  useEffect(() => {
    if (loading || items.length === 0 || stockRefreshDone) return;

    let cancelled = false;

    void (async () => {
      if (usesAccountWishlist) {
        try {
          const wishlist = await wishlistService.get();
          if (!cancelled) {
            dispatch(setWishlistItems(wishlist.items));
            setStockRefreshDone(true);
          }
        } catch {
          if (!cancelled) setStockRefreshDone(true);
        }
        return;
      }

      const withSlug = items.filter((item) => Boolean(item.productSlug));
      if (withSlug.length === 0) {
        setStockRefreshDone(true);
        return;
      }

      type LiveCatalogFields = {
        quantity: number;
        price: string | null;
        coupon: WishlistItem["coupon"];
        cgstPercent: number;
        sgstPercent: number;
      };

      const liveByProductId = new Map<string, LiveCatalogFields>();
      await Promise.all(
        withSlug.map(async (item) => {
          const detail = await fetchProductBySlugClient(item.productSlug);
          if (!detail) return;
          const variant =
            (item.variantId
              ? detail.variants.find((row) => row.id === item.variantId)
              : null) ?? detail.variants[0];
          const quantity = variant?.quantity ?? 0;
          liveByProductId.set(item.productId, {
            quantity,
            price:
              variant != null && Number.isFinite(variant.price)
                ? String(variant.price)
                : null,
            coupon: detail.coupon ?? null,
            cgstPercent: detail.tax?.cgst ?? 0,
            sgstPercent: detail.tax?.sgst ?? 0,
          });
        }),
      );

      if (cancelled) return;

      if (liveByProductId.size > 0) {
        const nextItems = items.map((item) => {
          const live = liveByProductId.get(item.productId);
          if (!live) return item;
          return {
            ...item,
            quantity: live.quantity,
            available: live.quantity > 0,
            price: live.price,
            coupon: live.coupon,
            cgstPercent: live.cgstPercent,
            sgstPercent: live.sgstPercent,
          };
        });
        dispatch(setWishlistItems(nextItems));
        writeGuestWishlist(
          nextItems.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            productName: item.productName,
            productSlug: item.productSlug,
            imageUrl: item.imageUrl,
            price: item.price,
            currency: item.currency,
            available: item.available,
            quantity: item.quantity,
            categoryName: item.categoryName ?? null,
            productCode: item.productCode ?? null,
            cgstPercent: item.cgstPercent,
            sgstPercent: item.sgstPercent,
            coupon: item.coupon ?? null,
          })),
        );
      }
      setStockRefreshDone(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch, usesAccountWishlist, items, loading, stockRefreshDone]);

  const removeItem = async (itemId: string) => {
    if (pendingId) return;
    setPendingId(itemId);
    try {
      await remove(itemId);
    } finally {
      setPendingId(null);
    }
  };
  async function onAddToCart(item: WishlistItem) {
    if (cartPendingId) return;
    if (!item.variantId || !item.available) {
      showError("This product is out of stock.", { id: "wishlist.cart.error" });
      return;
    }
    const listPrice = item.price != null ? Number(item.price) : NaN;
    if (Number.isNaN(listPrice)) {
      showError("Price unavailable for this product.", {
        id: "wishlist.cart.price",
      });
      return;
    }

    setCartPendingId(item.id);
    try {
      const pricing = buildCartPricingFields(listPrice, item.coupon ?? null, {
        isVendor,
        vendorPrice: isVendor ? listPrice : null,
        b2cPrice: listPrice,
      });
      const ok = await addToCartAction({
        productId: item.productId,
        variantId: item.variantId,
        slug: item.productSlug,
        name: item.productName,
        image: item.imageUrl ?? "",
        alt: item.productName,
        categoryName: item.categoryName ?? null,
        productCode: item.productCode ?? null,
        unitPriceInPaise: pricing.unitPriceInPaise,
        originalUnitPriceInPaise: pricing.originalUnitPriceInPaise,
        discountCode: pricing.discountCode,
        discountInPaise: pricing.discountInPaise,
        cgstPercent: item.cgstPercent ?? 0,
        sgstPercent: item.sgstPercent ?? 0,
        quantity: 1,
      });
      if (ok) openCart();
    } finally {
      setCartPendingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-outline-variant/60 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
            Saved Formulations
          </span>
          <h1 className="mt-1 font-display text-[32px] leading-[1.15] font-normal text-charcoal lg:text-[42px]">
            Wishlist
          </h1>
          <p className="mt-2 text-[14px] text-muted-foreground">
            Products you have saved for later.
            {!usesAccountWishlist
              ? " Sign in as a customer anytime to sync across devices."
              : null}
          </p>
        </div>
        {!loading && items.length > 0 ? (
          <span className="text-[14px] text-muted-foreground tabular-nums">
            {items.length} saved {items.length === 1 ? "item" : "items"}
          </span>
        ) : null}
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-80 w-full rounded-2xl bg-white" />
          <Skeleton className="h-80 w-full rounded-2xl bg-white" />
        </div>
      ) : items.length === 0 ? (
        <Card className="rounded-3xl border-0 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-soft-sage text-forest-green">
              <Heart className="size-7" />
            </span>
            <div>
              <p className="font-display text-[24px] text-charcoal">
                Your wishlist is empty
              </p>
              <p className="mt-1 text-[14px] text-muted-foreground">
                Save your favorite formulations to revisit them anytime.
              </p>
            </div>
            <Button
              asChild
              className="mt-2 rounded-full bg-forest-green px-7 py-5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-primary-container"
            >
              <Link href="/category">Discover Products</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const listPrice = item.price != null ? Number(item.price) : NaN;
            const hasPrice = !Number.isNaN(listPrice);
            const priced = hasPrice
              ? priceProductForRole({
                  price: listPrice,
                  vendorPrice: isVendor ? listPrice : null,
                  isVendor,
                  coupon: item.coupon ?? null,
                })
              : null;
            const discountPercent =
              priced && !isVendor ? discountPercentForBadge(priced) : null;
            // Prefer API/guest `quantity`; never treat a missing guest cache value as 0 stock.
            const qtyLeft =
              typeof item.quantity === "number" ? item.quantity : null;
            const inStock =
              qtyLeft != null ? qtyLeft > 0 : Boolean(item.available);
            const canAdd = Boolean(item.variantId) && inStock;

            return (
              <article
                key={item.id}
                className="group flex flex-col rounded-2xl bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-warm-ivory">
                  {item.productSlug ? (
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="absolute inset-0 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          className="object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                          sizes="(max-width: 768px) 50vw, 25vw"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-base text-muted-foreground">
                          No image
                        </div>
                      )}
                    </Link>
                  ) : item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      className="object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-base text-muted-foreground">
                      No image
                    </div>
                  )}

                  {discountPercent != null ? (
                    <ProductDiscountBadge
                      percent={discountPercent}
                      className="absolute top-2 left-2 z-10"
                    />
                  ) : null}
                </div>

                <div className="mt-4 flex flex-1 flex-col gap-2.5 px-0.5">
                  <h2 className="line-clamp-2 font-display text-[20px] leading-snug font-medium text-charcoal">
                    {item.productSlug ? (
                      <Link
                        href={`/products/${item.productSlug}`}
                        className="transition-colors hover:text-forest-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
                      >
                        {item.productName}
                      </Link>
                    ) : (
                      item.productName
                    )}
                  </h2>

                  {hasPrice && priced ? (
                    <ProductPriceDisplay
                      price={listPrice}
                      vendorPrice={isVendor ? listPrice : null}
                      isVendor={isVendor}
                      coupon={item.coupon}
                      priced={priced}
                      showBadge={false}
                      size="md"
                    />
                  ) : (
                    <p className="text-sm font-medium text-muted-foreground">
                      Price unavailable
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-[13px]">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em]",
                        inStock
                          ? "bg-soft-sage text-charcoal"
                          : "bg-destructive/10 text-destructive",
                      )}
                    >
                      {inStock ? "In stock" : "Out of stock"}
                    </span>
                    {qtyLeft != null ? (
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums",
                          stockQtyBadgeClass(qtyLeft),
                        )}
                      >
                        {qtyLeft} left
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-auto flex items-center gap-2 pt-2">
                    {item.productSlug ? (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="min-w-0 flex-1 rounded-full border-outline-variant bg-warm-ivory py-5 text-[11px] font-semibold tracking-[0.1em] text-charcoal uppercase hover:border-forest-green hover:text-forest-green"
                      >
                        <Link href={`/products/${item.productSlug}`}>
                          View Details
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled
                        className="min-w-0 flex-1 rounded-full py-5"
                      >
                        Details Unavailable
                      </Button>
                    )}
                    <button
                      type="button"
                      disabled={pendingId === item.id}
                      aria-label="Remove"
                      onClick={() => void removeItem(item.id)}
                      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-warm-ivory text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </div>

                  <Button
                    type="button"
                    className={cn(
                      "w-full rounded-full py-5 text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors",
                      canAdd
                        ? "bg-forest-green text-white hover:bg-primary-container"
                        : "",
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
            );
          })}
        </div>
      )}
    </div>
  );
}
