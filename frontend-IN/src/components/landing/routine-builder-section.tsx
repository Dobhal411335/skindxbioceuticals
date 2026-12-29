"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useCartUi } from "@/components/cart/cart-ui-context";
import {
  buildCartPricingFields,
  priceProductForRole,
} from "@/features/products/product-pricing";
import { useCartActions } from "@/hooks/useCartActions";
import { useIsVendor } from "@/hooks/useIsVendor";
import { showError, showSuccess } from "@/lib/toast";
import type { PublicProductCard } from "@/types/product";

const AM_LABELS = ["Step 01 · Cleanse", "Step 02 · Support", "Step 03 · Protect"];
const PM_LABELS = ["Step 01 · Clarify", "Step 02 · Scalp", "Step 03 · Renew"];

type RoutineBuilderSectionProps = {
  products?: PublicProductCard[];
};

export function RoutineBuilderSection({ products = [] }: RoutineBuilderSectionProps) {
  const [mode, setMode] = useState<"am" | "pm">("am");
  const [adding, setAdding] = useState(false);
  const { openCart } = useCartUi();
  const { add } = useCartActions();
  const isVendor = useIsVendor();

  if (products.length < 3) return null;

  const amProducts = products.slice(0, 3);
  const pmProducts =
    products.length >= 6 ? products.slice(3, 6) : products.slice(0, 3).reverse();

  const currentItems = mode === "am" ? amProducts : pmProducts;
  const currentLabels = mode === "am" ? AM_LABELS : PM_LABELS;
  const coverImage = currentItems[0]?.imageUrl || "";

  const total = currentItems.reduce((sum, p) => {
    const priced = priceProductForRole({
      price: p.price,
      vendorPrice: p.vendorPrice,
      isVendor,
      coupon: p.coupon ?? null,
    });
    return sum + priced.unitPrice;
  }, 0);

  async function handleAddRoutine() {
    setAdding(true);
    let addedCount = 0;
    try {
      for (const product of currentItems) {
        if (!product.defaultVariantId || product.quantity <= 0) continue;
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
        if (ok) addedCount += 1;
      }

      if (addedCount > 0) {
        showSuccess(
          mode === "am"
            ? "Added Morning Clarity Routine to bag"
            : "Added Evening Renewal Routine to bag",
        );
        openCart();
      } else {
        showError("Routine products are currently out of stock.");
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <section
      className="container-page py-16 lg:py-24"
      aria-labelledby="routine-builder-heading"
    >
      <div className="rounded-3xl bg-white p-6 shadow-sm lg:p-10">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-[12px] font-semibold tracking-[0.14em] text-forest-green uppercase">
              Routine Builder
            </span>
            <h2
              id="routine-builder-heading"
              className="mt-1 font-display text-[30px] leading-[1.18] font-normal text-charcoal lg:text-[40px]"
            >
              Simple 3-Step Daily Routines
            </h2>
          </div>

          <div
            className="inline-flex w-fit gap-1 rounded-full bg-warm-ivory p-1.5"
            role="tablist"
            aria-label="Select routine time"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "am"}
              onClick={() => setMode("am")}
              className={[
                "rounded-full px-5 py-2 text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors",
                mode === "am"
                  ? "bg-forest-green text-white"
                  : "text-muted-foreground hover:text-charcoal",
              ].join(" ")}
            >
              Morning Clarity
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "pm"}
              onClick={() => setMode("pm")}
              className={[
                "rounded-full px-5 py-2 text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors",
                mode === "pm"
                  ? "bg-forest-green text-white"
                  : "text-muted-foreground hover:text-charcoal",
              ].join(" ")}
            >
              Evening Renewal
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-container lg:col-span-4">
            {coverImage ? (
              <Image
                src={coverImage}
                alt={mode === "am" ? "Morning clarity routine" : "Evening renewal routine"}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 33vw"
              />
            ) : null}
          </div>

          <div className="flex flex-col gap-5 lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {currentItems.map((product, idx) => {
                const priced = priceProductForRole({
                  price: product.price,
                  vendorPrice: product.vendorPrice,
                  isVendor,
                  coupon: product.coupon ?? null,
                });
                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    className="rounded-2xl bg-warm-ivory p-4 transition-shadow duration-200 hover:shadow-md"
                  >
                    <span className="text-[11px] font-semibold tracking-[0.1em] text-forest-green uppercase">
                      {currentLabels[idx]}
                    </span>
                    <h3 className="mt-1.5 line-clamp-2 text-[16px] font-semibold text-charcoal">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-[13px] text-muted-foreground tabular-nums">
                      {product.categoryName ? `${product.categoryName} · ` : ""}₹
                      {priced.unitPrice.toLocaleString("en-IN")}
                    </p>
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant/60 pt-4">
              <p className="text-[14px] text-muted-foreground">
                Complete 3-Step {mode === "am" ? "Morning" : "Evening"} Set ·{" "}
                <strong className="font-semibold text-charcoal tabular-nums">
                  ₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </strong>
              </p>
              <button
                type="button"
                disabled={adding}
                onClick={() => void handleAddRoutine()}
                className="rounded-full bg-forest-green px-7 py-3 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-primary-container disabled:opacity-60"
              >
                {adding
                  ? "Adding..."
                  : mode === "am"
                    ? "Add Morning Routine to Bag"
                    : "Add Evening Routine to Bag"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
