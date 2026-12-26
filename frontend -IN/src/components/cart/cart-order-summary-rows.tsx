import { formatPaiseToInr } from "@/lib/utils";

import { CartTaxSummary } from "@/components/cart/cart-tax-summary";

type CartOrderSummaryRowsProps = {
  originalSubtotalInPaise: number;
  subtotalInPaise: number;
  discountInPaise: number;
  discountPercent: number;
  cgstInPaise: number;
  sgstInPaise: number;
  cgstPercent: number;
  sgstPercent: number;
  totalInPaise: number;
  showShipping?: boolean;
  /** Vendors: hide product-coupon discount rows (GST still shown). */
  hideDiscount?: boolean;
  className?: string;
};

/**
 * Shared money breakdown for cart drawer, cart page, and checkout.
 * Original (MRP) → discount savings → payable subtotal → tax → total.
 */
export function CartOrderSummaryRows({
  originalSubtotalInPaise,
  subtotalInPaise,
  discountInPaise,
  discountPercent,
  cgstInPaise,
  sgstInPaise,
  cgstPercent,
  sgstPercent,
  totalInPaise,
  showShipping = false,
  hideDiscount = false,
  className,
}: CartOrderSummaryRowsProps) {
  const hasDiscount = !hideDiscount && discountInPaise > 0;
  const displayOriginal = hideDiscount ? subtotalInPaise : originalSubtotalInPaise;
  const taxInPaise = cgstInPaise + sgstInPaise;
  const hasTax = taxInPaise > 0;
  const basePriceInPaise = Math.max(0, subtotalInPaise - taxInPaise);

  return (
    <div className={className}>
      {hasDiscount ? (
        <>
          <div className="flex justify-between text-muted-foreground">
            <span>Original price</span>
            <span>{formatPaiseToInr(displayOriginal)}</span>
          </div>
          <div className="flex justify-between text-green-600">
            <span>
              Discount
              {discountPercent > 0 ? ` (${discountPercent}% off)` : ""}
            </span>
            <span>-{formatPaiseToInr(discountInPaise)}</span>
          </div>
        </>
      ) : null}

      <div className="flex justify-between">
        <span>{hasTax ? "Base price (excl. tax)" : "Subtotal"}</span>
        <span className="font-medium">
          {formatPaiseToInr(hasTax ? basePriceInPaise : subtotalInPaise)}
        </span>
      </div>

      <CartTaxSummary
        className="contents"
        cgstInPaise={cgstInPaise}
        sgstInPaise={sgstInPaise}
        cgstPercent={cgstPercent}
        sgstPercent={sgstPercent}
      />

      {showShipping ? (
        <div className="flex justify-between text-muted-foreground">
          <span>Shipping</span>
          <span>Free</span>
        </div>
      ) : null}

      <div className="flex justify-between border-t border-gray-500 pt-2 text-base font-semibold mt-2">
        <span>{hasTax ? "Total (incl. of all taxes)" : "Total"}</span>
        <span>{formatPaiseToInr(totalInPaise)}</span>
      </div>
    </div>
  );
}
