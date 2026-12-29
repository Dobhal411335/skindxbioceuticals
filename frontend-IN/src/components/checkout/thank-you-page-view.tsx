"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Package,
  ShoppingBag,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { checkoutService } from "@/features/checkout/checkout.service";
import type { OrderConfirmationResult } from "@/features/checkout/checkout.types";
import { useAuth } from "@/hooks/useAuth";
import { formatInr } from "@/lib/utils";

const CONFIRMATION_TOKEN_KEY = "skindx_order_confirmation_token";

function parseShippingAddress(raw: unknown): {
  fullName?: string;
  line1?: string;
  line2?: string;
  cityStatePin?: string;
  phone?: string;
} | null {
  if (!raw || typeof raw !== "object") return null;
  const addr = raw as Record<string, unknown>;
  const firstName = typeof addr.firstName === "string" ? addr.firstName.trim() : "";
  const lastName = typeof addr.lastName === "string" ? addr.lastName.trim() : "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ");
  const line1 = typeof addr.line1 === "string" ? addr.line1.trim() : "";
  const line2 = typeof addr.line2 === "string" ? addr.line2.trim() : "";
  const city = typeof addr.city === "string" ? addr.city.trim() : "";
  const state = typeof addr.state === "string" ? addr.state.trim() : "";
  const postalCode = typeof addr.postalCode === "string" ? addr.postalCode.trim() : "";
  const cityStatePin = [city, state, postalCode].filter(Boolean).join(", ");
  const phone = typeof addr.phone === "string" ? addr.phone.trim() : "";

  if (!line1 && !fullName) return null;
  return { fullName, line1, line2, cityStatePin, phone };
}

function ThankYouSkeleton() {
  return (
    <div
      className="container-page section-space max-w-3xl space-y-8"
      aria-busy="true"
      aria-label="Loading order confirmation"
    >
      <div className="flex flex-col items-center text-center">
        <Skeleton className="mb-6 size-24 rounded-full" />
        <Skeleton className="h-8 w-64 rounded-lg" />
        <Skeleton className="mt-3 h-4 w-56 rounded-md" />
      </div>

      <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:flex sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-5 w-28" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-5 w-48" />
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-border/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-14 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
    </div>
  );
}

function ThankYouContent() {
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAuth();
  const orderId = searchParams.get("orderId");
  const tokenFromQuery = searchParams.get("confirmationToken");

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<OrderConfirmationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const confirmationToken =
          tokenFromQuery ||
          (typeof window !== "undefined"
            ? sessionStorage.getItem(CONFIRMATION_TOKEN_KEY)
            : null) ||
          undefined;

        if (!orderId && !confirmationToken) {
          setError("Missing order confirmation details.");
          return;
        }

        const data = await checkoutService.getConfirmation({
          orderId: orderId ?? undefined,
          confirmationToken,
        });

        if (cancelled) return;

        if (
          data.paymentStatus !== "CAPTURED" &&
          data.status === "PENDING"
        ) {
          // Attempt status reconciliation once
          if (orderId) {
            const status = await checkoutService.getPaymentStatus({
              orderId,
              guestSessionToken:
                typeof window !== "undefined"
                  ? sessionStorage.getItem("skindx_guest_checkout_token") ??
                    undefined
                  : undefined,
            });
            if (status.paymentStatus === "CAPTURED") {
              const refreshed = await checkoutService.getConfirmation({
                orderId,
                confirmationToken,
              });
              if (!cancelled) setOrder(refreshed);
              return;
            }
          }
        }

        setOrder(data);
      } catch {
        if (!cancelled) {
          setError(
            "We could not load this order confirmation. If you just paid, check your email or sign in with the same address.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [orderId, tokenFromQuery]);

  if (loading) {
    return <ThankYouSkeleton />;
  }

  if (error || !order) {
    return (
      <div className="container-page section-space max-w-lg text-center">
        <h1 className="text-2xl font-semibold">Order confirmation</h1>
        <p className="mt-3 text-muted-foreground">
          {error ?? "Order not found."}
        </p>
        <Button asChild className="mt-6">
          <Link href="/category">Continue shopping</Link>
        </Button>
      </div>
    );
  }

  const isPaid =
    order.paymentStatus === "CAPTURED" ||
    order.status === "CONFIRMED" ||
    order.status === "PROCESSING";

  const shippingAddr = parseShippingAddress(order.shippingAddress);

  return (
    <div className="bg-warm-ivory py-12 lg:py-16">
      <div className="container-page max-w-3xl space-y-6">
        {/* Top Hero with Confirmation Badge */}
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="relative mx-auto mb-6 flex size-20 items-center justify-center">
            {isPaid ? (
              <>
                <span
                  className="absolute inline-flex size-full animate-ping rounded-full bg-forest-green/15 opacity-75 duration-1000"
                  aria-hidden
                />
                <div className="relative flex size-16 items-center justify-center rounded-full bg-forest-green text-white shadow-lg ring-8 ring-soft-sage">
                  <CheckCircle2 className="size-8 stroke-[2.2]" aria-hidden />
                </div>
              </>
            ) : (
              <div className="relative flex size-16 items-center justify-center rounded-full bg-warm-ivory text-forest-green ring-8 ring-surface-container">
                <Loader2 className="size-8 animate-spin" aria-hidden />
              </div>
            )}
          </div>

          <span className="text-[11px] font-semibold tracking-[0.16em] text-forest-green uppercase">
            {isPaid ? "Order Confirmed" : "Processing Payment"}
          </span>
          <h1 className="mt-2 font-display text-[30px] leading-[1.18] font-normal text-charcoal sm:text-[38px]">
            {isPaid ? "Thank you for your order" : "Payment is processing"}
          </h1>
          <p className="mt-2 text-[14px] text-muted-foreground sm:text-[15px]">
            {isPaid ? (
              <>
                Order{" "}
                <span className="font-semibold text-charcoal tabular-nums">
                  #{order.orderNumber}
                </span>{" "}
                has been confirmed.
              </>
            ) : (
              <>
                Order{" "}
                <span className="font-semibold text-charcoal tabular-nums">
                  #{order.orderNumber}
                </span>{" "}
                is awaiting confirmation.
              </>
            )}
          </p>
        </div>

        {/* Card 1: Order Metadata & Status Card */}
        <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:flex sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <span className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Order status
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block size-2 rounded-full ${
                    isPaid ? "bg-forest-green" : "bg-amber-500"
                  }`}
                />
                <span className="font-semibold text-charcoal">{order.status}</span>
              </div>
            </div>

            <div className="min-w-0 space-y-1">
              <span className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Confirmation sent to
              </span>
              <p className="flex items-center gap-1.5 truncate font-medium text-charcoal">
                <Mail className="size-3.5 shrink-0 text-forest-green" />
                <span className="truncate">{order.contactEmail}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Ordered Products Card */}
        <div className="space-y-4 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between border-b border-outline-variant/60 pb-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="size-5 text-forest-green" />
              <h2 className="font-display text-[20px] font-medium text-charcoal">
                Ordered Products
              </h2>
            </div>
            <span className="rounded-full bg-soft-sage px-3 py-0.5 text-[11px] font-semibold text-charcoal uppercase tabular-nums">
              {order.items.reduce((s, i) => s + i.quantity, 0)}{" "}
              {order.items.reduce((s, i) => s + i.quantity, 0) === 1
                ? "item"
                : "items"}
            </span>
          </div>

        <ul className="divide-y divide-border/60">
          {order.items.map((item) => {
            const unit = Number(item.unitPrice);
            const line = Number(item.lineTotal);
            const originalUnit =
              item.originalUnitPrice != null
                ? Number(item.originalUnitPrice)
                : null;
            const hasDiscount =
              originalUnit != null && originalUnit > unit && originalUnit > 0;
            const discountPercent = hasDiscount
              ? Math.round(((originalUnit - unit) / originalUnit) * 100)
              : 0;
            const originalLine = hasDiscount
              ? originalUnit * item.quantity
              : null;

            return (
              <li
                key={item.id}
                className="flex items-start justify-between gap-4 py-4 first:pt-1 last:pb-1"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-muted/30 text-muted-foreground">
                    <Package className="size-6 text-primary/70" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground leading-snug">
                      {item.productName}
                    </p>
                    {item.variantName ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Variant: <span className="font-medium text-foreground/80">{item.variantName}</span>
                      </p>
                    ) : null}
                    <div className="mt-1 flex flex-wrap items-baseline gap-2 text-xs">
                      <span className="font-medium text-foreground">
                        Qty: {item.quantity}
                      </span>
                      <span className="text-muted-foreground">·</span>
                      <span className="font-medium text-foreground">
                        {formatInr(unit)} each
                      </span>
                      {hasDiscount ? (
                        <>
                          <span className="text-muted-foreground line-through">
                            {formatInr(originalUnit)}
                          </span>
                          <span className="rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">
                            {discountPercent}% off
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-foreground">
                    {formatInr(line)}
                  </p>
                  {originalLine != null ? (
                    <p className="text-xs text-muted-foreground line-through">
                      {formatInr(originalLine)}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Card 3: Summary Breakdown & Delivery Destination (with bg-white) */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Delivery Destination */}
        <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-sm sm:p-6 space-y-3">
          <div className="flex items-center gap-2 border-b border-border/60 pb-3">
            <MapPin className="size-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">
              Delivery address
            </h3>
          </div>
          {shippingAddr ? (
            <div className="space-y-1 text-sm text-foreground/90">
              {shippingAddr.fullName ? (
                <p className="font-semibold text-foreground">
                  {shippingAddr.fullName}
                </p>
              ) : null}
              <p className="text-muted-foreground">{shippingAddr.line1}</p>
              {shippingAddr.line2 ? (
                <p className="text-muted-foreground">{shippingAddr.line2}</p>
              ) : null}
              {shippingAddr.cityStatePin ? (
                <p className="text-muted-foreground">{shippingAddr.cityStatePin}</p>
              ) : null}
              {shippingAddr.phone ? (
                <p className="pt-1 text-xs text-muted-foreground">
                  Phone: <span className="text-foreground">{shippingAddr.phone}</span>
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Confirmation sent to {order.contactEmail}
            </p>
          )}
        </div>

        {/* Financial Breakdown */}
        <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-sm sm:p-6 space-y-2.5 text-sm">
          <h3 className="border-b border-border/60 pb-3 text-sm font-semibold text-foreground">
            Payment summary
          </h3>

          {(() => {
            const subtotalNum = Number(order.subtotal);
            const discountNum = Number(order.discountTotal);
            const taxNum = Number(order.taxTotal);
            const shippingNum = Number(order.shippingTotal ?? 0);
            const grandNum = Number(order.grandTotal);
            const isTaxInclusive =
              taxNum > 0 &&
              Math.abs(subtotalNum - discountNum + shippingNum - grandNum) < 0.05;
            const basePriceNum = Math.max(0, grandNum - shippingNum - taxNum);

            return (
              <>
                {isTaxInclusive ? (
                  <>
                    {discountNum > 0 ? (
                      <>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Original price</span>
                          <span>{formatInr(subtotalNum)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-700 font-medium">
                          <span>
                            Discount savings
                            {subtotalNum > 0
                              ? ` (${Math.round((discountNum / subtotalNum) * 100)}% off)`
                              : ""}
                          </span>
                          <span>-{formatInr(discountNum)}</span>
                        </div>
                      </>
                    ) : null}
                    <div className="flex justify-between text-muted-foreground">
                      <span>Base price (excl. tax)</span>
                      <span>{formatInr(basePriceNum)}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span>{formatInr(subtotalNum)}</span>
                    </div>

                    {discountNum > 0 ? (
                      <div className="flex justify-between text-emerald-700 font-medium">
                        <span>
                          Discount savings
                          {subtotalNum > 0
                            ? ` (${Math.round((discountNum / subtotalNum) * 100)}% off)`
                            : ""}
                        </span>
                        <span>-{formatInr(discountNum)}</span>
                      </div>
                    ) : null}
                  </>
                )}
              </>
            );
          })()}

          {Number(order.cgstTotal ?? 0) > 0 ? (
            <div className="flex justify-between text-muted-foreground">
              <span>CGST</span>
              <span>{formatInr(Number(order.cgstTotal))}</span>
            </div>
          ) : null}

          {Number(order.sgstTotal ?? 0) > 0 ? (
            <div className="flex justify-between text-muted-foreground">
              <span>SGST</span>
              <span>{formatInr(Number(order.sgstTotal))}</span>
            </div>
          ) : null}

          {Number(order.taxTotal) > 0 &&
          !(Number(order.cgstTotal ?? 0) > 0 || Number(order.sgstTotal ?? 0) > 0) ? (
            <div className="flex justify-between text-muted-foreground">
              <span>Tax</span>
              <span>{formatInr(Number(order.taxTotal))}</span>
            </div>
          ) : null}

          <div className="flex justify-between text-muted-foreground">
            <span>Shipping</span>
            <span className="font-medium text-emerald-700">Free</span>
          </div>

          <div className="flex justify-between border-t border-border/80 pt-2.5 text-base font-bold text-foreground">
            <span>Grand total</span>
            <span>{formatInr(Number(order.grandTotal))}</span>
          </div>
        </div>
      </div>

      {/* Action Navigation Section */}
      {/* Action Navigation Section */}
      {isPaid && isAuthenticated ? (
        <div className="space-y-5 rounded-2xl bg-white p-6 text-center shadow-sm sm:p-8">
          <p className="text-[14px] text-muted-foreground">
            Your order has been recorded. You can view order progress and invoices anytime in your account.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              asChild
              className="h-auto min-h-12 rounded-full bg-forest-green px-7 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase shadow-sm hover:bg-primary-container"
            >
              <Link href={`/account/orders/${order.orderId}`}>View Order</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-auto min-h-12 rounded-full border-outline-variant bg-warm-ivory px-7 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-charcoal uppercase hover:border-forest-green hover:text-forest-green"
            >
              <Link href="/category" className="inline-flex items-center gap-1.5">
                Continue Shopping
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      ) : null}

      {isPaid && !isAuthenticated ? (
        <div className="space-y-5 rounded-2xl bg-white p-6 text-center shadow-sm sm:p-8">
          <p className="mx-auto max-w-xl text-[14px] leading-relaxed text-muted-foreground">
            We&apos;ve sent your tracking details to{" "}
            <span className="font-semibold text-charcoal">{order.contactEmail}</span>
            . To manage and track all your orders in one place, sign up or sign in using this email.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              asChild
              className="h-auto min-h-12 rounded-full bg-forest-green px-7 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase shadow-sm hover:bg-primary-container"
            >
              <Link href={`/account/orders/${order.orderId}`}>View Order</Link>
            </Button>
            <Button
              asChild
              className="h-auto min-h-12 rounded-full bg-charcoal px-7 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-white uppercase shadow-sm hover:bg-forest-green"
            >
              <Link
                href={`/account/register?email=${encodeURIComponent(order.contactEmail)}&from=guest-order&redirect=${encodeURIComponent(`/account/orders/${order.orderId}`)}`}
              >
                Create Account
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-auto min-h-12 rounded-full border-outline-variant bg-white px-7 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-charcoal uppercase hover:border-forest-green hover:text-forest-green"
            >
              <Link
                href={`/account/login?email=${encodeURIComponent(order.contactEmail)}&from=guest-order&redirect=${encodeURIComponent(`/account/orders/${order.orderId}`)}`}
              >
                Sign In
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="h-auto min-h-12 rounded-full px-6 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-charcoal uppercase hover:bg-soft-sage"
            >
              <Link href="/category" className="inline-flex items-center gap-1.5">
                Continue Shopping
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      ) : null}

      {!isPaid ? (
        <div className="text-center">
          <Button
            asChild
            variant="outline"
            className="h-auto min-h-12 rounded-full border-outline-variant bg-white px-7 py-3.5 text-[12px] font-semibold tracking-[0.12em] text-charcoal uppercase hover:border-forest-green hover:text-forest-green"
          >
            <Link href="/checkout">Return to Checkout</Link>
          </Button>
        </div>
      ) : null}
      </div>
    </div>
  );
}

export function ThankYouPageView() {
  return (
    <Suspense fallback={<ThankYouSkeleton />}>
      <ThankYouContent />
    </Suspense>
  );
}
