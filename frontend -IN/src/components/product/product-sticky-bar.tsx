"use client";

import Image from "next/image";
import { useMemo } from "react";

import { useCartUi } from "@/components/cart/cart-ui-context";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { Button } from "@/components/ui/button";
import {
  availableColors,
  availableSizes,
  buildVariantSelectOptions,
  findExactVariant,
  findMatchingVariant,
  primaryImageUrl,
  rupeesToPaise,
} from "@/features/products/product-selection";
import { priceProductForRole } from "@/features/products/product-pricing";
import { useCartActions } from "@/hooks/useCartActions";
import { useIsVendor } from "@/hooks/useIsVendor";
import { showError } from "@/lib/toast";
import { formatInr } from "@/lib/utils";
import type { PublicProductDetail } from "@/types/product";
import { ShoppingCart } from "lucide-react";

type ProductStickyBarProps = {
  product: PublicProductDetail;
  sizeId: string | undefined;
  colorId: string | undefined;
  quantity: number;
  onSizeChange: (sizeId: string) => void;
  onColorChange: (colorId: string) => void;
  onQuantityChange: (quantity: number) => void;
};

export function ProductStickyBar({
  product,
  sizeId,
  colorId,
  quantity,
  onSizeChange,
  onColorChange,
  onQuantityChange,
}: ProductStickyBarProps) {
  const { add: addToCartAction } = useCartActions();
  const { openCart } = useCartUi();
  const isVendor = useIsVendor();

  const sizes = useMemo(() => availableSizes(product), [product]);
  const colors = useMemo(() => availableColors(product), [product]);
  const selectedSize = sizes.find((size) => size.id === sizeId) ?? sizes[0];
  const selectedColor =
    colors.find((color) => color.id === colorId) ?? colors[0];
  const selectedVariant =
    sizes.length === 0 && colors.length === 0
      ? findMatchingVariant(product, null, null)
      : findExactVariant(product, selectedSize?.label, selectedColor?.name);
  const availableQty = selectedVariant?.quantity ?? 0;
  const listPrice = selectedVariant?.price ?? 0;
  const priced = priceProductForRole({
    price: listPrice,
    vendorPrice: selectedVariant?.vendorPrice,
    isVendor,
    coupon: product.coupon,
  });
  const unitPrice = priced.unitPrice;
  const unavailable = !selectedVariant || availableQty <= 0;
  const imageUrl = primaryImageUrl(product);

  const options = useMemo(
    () => buildVariantSelectOptions(product),
    [product],
  );

  const selectedValue = useMemo(() => {
    if (colors.length > 0 && sizes.length > 0) {
      return `${selectedColor?.id ?? ""}::${selectedSize?.id ?? ""}`;
    }
    if (colors.length > 0) return selectedColor?.id ?? "";
    if (sizes.length > 0) return selectedSize?.id ?? "";
    return "";
  }, [colors.length, sizes.length, selectedColor?.id, selectedSize?.id]);

  function handleOptionChange(value: string) {
    if (!value) return;

    if (colors.length > 0 && sizes.length > 0) {
      const [nextColorId, nextSizeId] = value.split("::");
      if (nextColorId) onColorChange(nextColorId);
      if (nextSizeId) onSizeChange(nextSizeId);
      return;
    }

    if (colors.length > 0) {
      onColorChange(value);
      return;
    }

    if (sizes.length > 0) {
      onSizeChange(value);
    }
  }

  async function addToCart() {
    if (unavailable || !selectedVariant) {
      showError("Product not available right now.", { id: "cart.add.error" });
      return;
    }

    const ok = await addToCartAction({
      productId: product.id,
      variantId: selectedVariant.id,
      slug: product.slug,
      name: product.name,
      image: imageUrl,
      alt: product.name,
      productCode: product.productCode,
      variantLabel: [selectedColor?.name, selectedSize?.label]
        .filter(Boolean)
        .join(" / "),
      unitPriceInPaise: rupeesToPaise(unitPrice),
      originalUnitPriceInPaise: priced.hasDiscount
        ? rupeesToPaise(priced.originalPrice)
        : undefined,
      discountCode: priced.coupon?.code ?? null,
      discountInPaise: priced.hasDiscount
        ? rupeesToPaise(priced.discountAmount)
        : undefined,
      cgstPercent: product.tax?.cgst ?? 0,
      sgstPercent: product.tax?.sgst ?? 0,
      availableQuantity: selectedVariant.quantity,
      quantity,
    });
    if (ok) openCart();
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-500 bg-background backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="container-page flex w-full flex-col gap-2 py-5 md:flex-row md:items-center md:gap-3 md:py-3">
        <div className="flex min-w-0 w-full items-center justify-between gap-2 md:flex-1 md:justify-start md:gap-3">
          {imageUrl ? (
            <div className="relative hidden size-16 shrink-0 overflow-hidden rounded bg-surface sm:block">
              <Image
                src={imageUrl ?? "https://placehold.co/64x64.png"}
                alt=""
                fill
                className="object-cover"
                sizes="52px"
              />
            </div>
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold md:text-md">{product.name}</p>
            <p className="text-sm font-medium md:text-md">
              {formatInr(unitPrice)}
              {priced.hasDiscount ? (
                <span className="ml-2 text-xs text-muted-foreground line-through">
                  {formatInr(priced.originalPrice)}
                </span>
              ) : null}
            </p>
            {selectedColor || selectedSize ? (
              <p className="hidden truncate text-xs text-muted-foreground md:block">
                {[selectedColor?.name, selectedSize?.label]
                  .filter(Boolean)
                  .join(" / ")}
              </p>
            ) : null}
            {unavailable ? (
              <p className="text-xs font-medium text-destructive">
                Product not available right now.
              </p>
            ) : null}
          </div>

          {options.length > 0 ? (
            <select
              aria-label="Colour and size"
              value={selectedValue}
              onChange={(event) => handleOptionChange(event.target.value)}
              className="h-9 max-w-[10.5rem] shrink-0 cursor-pointer truncate rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:hidden"
            >
              {options.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.quantity <= 0}
                >
                  {option.label}
                </option>
              ))}
            </select>
          ) : null}
        </div>

        <div className="flex w-full items-center gap-2 md:w-auto md:gap-3">
          {options.length > 0 ? (
            <select
              aria-label="Colour and size"
              value={selectedValue}
              onChange={(event) => handleOptionChange(event.target.value)}
              className="hidden h-10 max-w-[16rem] shrink-0 cursor-pointer rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:block"
            >
              {options.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.quantity <= 0}
                >
                  {option.label}
                </option>
              ))}
            </select>
          ) : null}

          <QuantityStepper
            size="sm"
            className="shrink-0"
            value={quantity}
            onChange={onQuantityChange}
            min={1}
            max={Math.max(1, availableQty)}
          />
          <Button
            type="button"
            size="lg"
            className="h-10 min-w-0 flex-1 cursor-pointer px-4 text-sm md:h-11 md:flex-none md:px-10 md:text-base"
            disabled={unavailable}
            onClick={() => void addToCart()}
          >
            <ShoppingCart className="mr-1.5 size-4 shrink-0 md:mr-2" />
            <span className="truncate">Add to cart</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
