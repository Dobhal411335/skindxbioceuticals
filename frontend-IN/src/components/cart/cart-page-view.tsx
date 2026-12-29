"use client";

import Image from "next/image";
import Link from "next/link";
import { ClipboardList, ShieldCheck, ShoppingBag, X } from "lucide-react";

import { CartLinePrice, getCartLinePricing } from "@/components/cart/cart-line-price";
import { CartOrderSummaryRows } from "@/components/cart/cart-order-summary-rows";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { Skeleton } from "@/components/ui/skeleton";
import { cartLineTaxInPaise } from "@/features/cart/cart-tax";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { useAuth } from "@/hooks/useAuth";
import { useCartActions } from "@/hooks/useCartActions";
import { useCartTaxEnrichment } from "@/hooks/useCartTaxEnrichment";
import { useCartTotals } from "@/hooks/useCartTotals";
import { useIsVendor } from "@/hooks/useIsVendor";
import { formatPaiseToInr } from "@/lib/utils";
import { setCartNotes } from "@/store/slices/cartSlice";

export function CartPageView() {
  const dispatch = useAppDispatch();
  const { isLoading: authLoading } = useAuth();
  const isVendor = useIsVendor();
  const { setQuantity, remove } = useCartActions();
  const hydrated = useAppSelector((state) => state.cart.hydrated);
  const status = useAppSelector((state) => state.cart.status);
  const {
    items,
    itemCount,
    extras,
    originalSubtotalInPaise,
    subtotalInPaise,
    discountInPaise,
    discountPercent,
    cgstInPaise,
    sgstInPaise,
    cgstPercent,
    sgstPercent,
    totalInPaise,
  } = useCartTotals();

  const loading =
    items.length === 0 &&
    (authLoading || !hydrated || status === "syncing" || status === "loading");

  useCartTaxEnrichment(items, { enabled: !loading && items.length > 0 });

  return (
    <div className="bg-warm-ivory">
      <div className="container-page py-10 lg:py-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase"
        >
          <Link href="/" className="transition-colors hover:text-forest-green">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-charcoal">Your Cart</span>
        </nav>

        {/* Page Heading */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-outline-variant/60 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
              Shopping Bag
            </span>
            <h1 className="mt-1 font-display text-[32px] leading-[1.15] font-normal text-charcoal lg:text-[42px]">
              Your Cart
            </h1>
          </div>
          {!loading ? (
            <span className="text-[14px] text-muted-foreground tabular-nums">
              {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
            </span>
          ) : null}
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full rounded-2xl bg-white" />
            <Skeleton className="h-28 w-full rounded-2xl bg-white" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
            <p className="font-display text-[26px] text-charcoal">
              Your cart is currently empty
            </p>
            <p className="mt-2 text-[14px] text-muted-foreground">
              Explore our dermatologist-guided formulations to begin your routine.
            </p>
            <Link
              href="/category"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-forest-green px-7 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-primary-container"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Product Table & Seller Notes */}
            <div className="flex flex-col gap-6 lg:col-span-8">
              {/* Column Headers (Desktop) */}
              <div className="hidden grid-cols-12 gap-4 border-b border-outline-variant/60 pb-3 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase md:grid">
                <span className="col-span-5">Product</span>
                <span className="col-span-2 text-right">Price</span>
                <span className="col-span-1 text-right">CGST</span>
                <span className="col-span-1 text-right">SGST</span>
                <span className="col-span-2 text-center">Qty</span>
                <span className="col-span-1 text-right">Total</span>
              </div>

              <ul className="flex flex-col gap-4">
                {items.map((item) => {
                  const tax = cartLineTaxInPaise(item);
                  const pricing = getCartLinePricing(item);
                  const cgstPercentLine = item.cgstPercent ?? 0;
                  const sgstPercentLine = item.sgstPercent ?? 0;

                  return (
                    <li
                      key={item.id}
                      className="rounded-2xl bg-white p-4 shadow-sm sm:p-5"
                    >
                      <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
                        <div className="flex min-w-0 items-center gap-4 md:col-span-5">
                          <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-warm-ivory">
                            <Image
                              src={
                                item.image ||
                                "https://placehold.co/160x160/png?text=SkinDx"
                              }
                              alt={item.alt}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          </div>
                          <div className="flex min-w-0 flex-col gap-0.5">
                            {item.categoryName ? (
                              <p className="truncate text-[10px] font-semibold tracking-[0.1em] text-forest-green uppercase">
                                {item.categoryName}
                              </p>
                            ) : null}
                            <Link
                              href={`/products/${item.slug}`}
                              className="line-clamp-2 text-[15px] leading-snug font-semibold text-charcoal transition-colors hover:text-forest-green"
                            >
                              {item.name}
                            </Link>
                            {item.productCode ? (
                              <p className="text-[12px] text-muted-foreground">
                                Code: {item.productCode}
                              </p>
                            ) : null}
                            {item.variantLabel ? (
                              <p className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                                {item.variantLabel}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:col-span-2 md:justify-end">
                          <span className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase md:hidden">
                            Price
                          </span>
                          <div className="text-right">
                            <CartLinePrice
                              item={item}
                              mode="unit"
                              hideDiscount={isVendor}
                            />
                            {tax.cgstInPaise > 0 || tax.sgstInPaise > 0 ? (
                              <div className="mt-1 space-y-0.5 text-[11px] text-muted-foreground md:hidden">
                                {tax.cgstInPaise > 0 ? (
                                  <p>
                                    CGST {cgstPercentLine}% ·{" "}
                                    {formatPaiseToInr(tax.cgstInPaise)}
                                  </p>
                                ) : null}
                                {tax.sgstInPaise > 0 ? (
                                  <p>
                                    SGST {sgstPercentLine}% ·{" "}
                                    {formatPaiseToInr(tax.sgstInPaise)}
                                  </p>
                                ) : null}
                              </div>
                            ) : null}
                          </div>
                        </div>

                        <div className="hidden text-right md:col-span-1 md:block">
                          <p className="text-[13px] text-muted-foreground tabular-nums">
                            {formatPaiseToInr(tax.cgstInPaise)}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {cgstPercentLine}%
                          </p>
                        </div>

                        <div className="hidden text-right md:col-span-1 md:block">
                          <p className="text-[13px] text-muted-foreground tabular-nums">
                            {formatPaiseToInr(tax.sgstInPaise)}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {sgstPercentLine}%
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 md:col-span-2 md:justify-center">
                          <QuantityStepper
                            size="sm"
                            value={item.quantity}
                            max={Math.max(1, item.availableQuantity ?? 99)}
                            onChange={(quantity) =>
                              void setQuantity(item.id, quantity)
                            }
                          />
                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => void remove(item.id)}
                            className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-warm-ivory hover:text-destructive"
                          >
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between md:col-span-1 md:justify-end">
                          <span className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase md:hidden">
                            Total
                          </span>
                          <div className="text-right">
                            <CartLinePrice
                              item={item}
                              mode="line"
                              hideDiscount={isVendor}
                            />
                            {pricing.hasDiscount ? (
                              <p className="sr-only">
                                Line savings on {item.name}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      {item.note?.trim() ? (
                        <div className="mt-3 flex items-start gap-2 rounded-xl bg-warm-ivory px-3 py-2 text-[12px]">
                          <ClipboardList className="mt-0.5 size-3.5 shrink-0 text-forest-green" />
                          <p className="leading-snug break-words text-charcoal">
                            <span className="font-semibold text-muted-foreground">
                              Note:{" "}
                            </span>
                            {item.note}
                          </p>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>

              {/* Special Instructions for Seller */}
              <div className="flex flex-col gap-3 rounded-2xl bg-white p-6 shadow-sm">
                <label
                  htmlFor="cart-notes"
                  className="text-[12px] font-semibold tracking-[0.14em] text-charcoal uppercase"
                >
                  Special Instructions for Seller
                </label>
                <textarea
                  id="cart-notes"
                  rows={3}
                  value={extras.notes}
                  onChange={(event) => dispatch(setCartNotes(event.target.value))}
                  placeholder="Add delivery preferences, gift notes, or formulation batch requests..."
                  className="w-full rounded-xl border border-outline-variant/60 bg-warm-ivory px-4 py-3 text-[14px] text-charcoal placeholder:text-muted-foreground focus:border-forest-green focus:ring-1 focus:ring-forest-green focus:outline-none"
                />
                <div className="flex items-center gap-2 pt-1 text-forest-green">
                  <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                  <span className="text-[13px] text-muted-foreground">
                    Secure shopping guarantee · Sealed clinical packaging &amp;
                    encrypted payments
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Sticky Order Summary */}
            <aside className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-28 lg:col-span-4 lg:p-7">
              <h2 className="border-b border-outline-variant/60 pb-3 font-display text-[22px] font-medium text-charcoal">
                Order Summary
              </h2>

              <CartOrderSummaryRows
                className="space-y-2.5 text-[14px]"
                originalSubtotalInPaise={originalSubtotalInPaise}
                subtotalInPaise={subtotalInPaise}
                discountInPaise={discountInPaise}
                discountPercent={discountPercent}
                hideDiscount={isVendor}
                cgstInPaise={cgstInPaise}
                sgstInPaise={sgstInPaise}
                cgstPercent={cgstPercent}
                sgstPercent={sgstPercent}
                totalInPaise={totalInPaise}
              />

              <div className="flex flex-col gap-3 pt-2">
                <Link
                  href="/checkout"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest-green py-3.5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-primary-container"
                >
                  <ShoppingBag className="size-4" aria-hidden="true" />
                  <span>Proceed to Checkout</span>
                </Link>
                <Link
                  href="/category"
                  className="inline-flex w-full items-center justify-center rounded-full bg-warm-ivory py-3 text-[12px] font-semibold tracking-[0.12em] text-charcoal uppercase transition-colors hover:bg-soft-sage"
                >
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
