"use client";

import { ShoppingCart} from "lucide-react";

import { useCartUi } from "@/components/cart/cart-ui-context";
import { Button } from "@/components/ui/button";
import { useCartTotals } from "@/hooks/useCartTotals";
export function HeaderCartButton() {
  const { openCart } = useCartUi();
  const { itemCount } = useCartTotals();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Open cart${itemCount ? `, ${itemCount} items` : ""}`}
      className="relative lg:h-auto lg:w-auto lg:flex-col lg:gap-1 lg:rounded-xl lg:px-2.5 lg:py-1.5"
      onClick={openCart}
    >
      <span className="relative inline-flex items-center justify-center">
        <ShoppingCart className="size-6" />
        {itemCount > 0 ? (
          <span className="absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-forest-green text-[10px] font-semibold text-white">
            {itemCount > 9 ? "9+" : itemCount}
          </span>
        ) : null}
      </span>
      <span className="hidden text-[12px] font-medium leading-none lg:block">
        Cart
      </span>
    </Button>
  );
}
