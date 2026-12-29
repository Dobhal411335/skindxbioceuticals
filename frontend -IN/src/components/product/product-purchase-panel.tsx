"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Heart, Ruler, Share2, ShoppingCart } from "lucide-react";

import { useCartUi } from "@/components/cart/cart-ui-context";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { ProductRatingStars } from "@/components/landing/product-rating-stars";
import { ProductEnquiryContacts } from "@/components/product/product-enquiry-contacts";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ProductPriceDisplay } from "@/components/catalog/product-price-display";
import {
  discountBannerText,
  formatWeightGrams,
  priceProductForRole,
  stockQtyBadgeClass,
} from "@/features/products/product-pricing";
import { useIsVendor } from "@/hooks/useIsVendor";
import {
  availableColors,
  availableSizes,
  colorHasStock,
  findExactVariant,
  findMatchingVariant,
  firstCompatibleColor,
  firstCompatibleSize,
  isColorCompatibleWithSize,
  isSizeCompatibleWithColor,
  primaryImageUrl,
  rupeesToPaise,
  sizeHasStock,
} from "@/features/products/product-selection";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { plainTextForShare, shareContent } from "@/lib/share";
import { showError, showSuccess } from "@/lib/toast";
import { formatInr, cn } from "@/lib/utils";
import type { PublicProductDetail } from "@/types/product";

type ProductPurchasePanelProps = {
  product: PublicProductDetail;
  sizeId: string | undefined;
  colorId: string | undefined;
  quantity: number;
  onSizeChange: (sizeId: string) => void;
  onColorChange: (colorId: string) => void;
  onQuantityChange: (quantity: number) => void;
};

export function ProductPurchasePanel({
  product,
  sizeId,
  colorId,
  quantity,
  onSizeChange,
  onColorChange,
  onQuantityChange,
}: ProductPurchasePanelProps) {
  const { add: addToCartAction } = useCartActions();
  const router = useRouter();
  const { openCart } = useCartUi();
  const {
    toggle: toggleWishlist,
    isInWishlist,
    authLoading: wishlistAuthLoading,
  } = useWishlistActions();
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [wishlistPending, setWishlistPending] = useState(false);
  const savedToWishlist = isInWishlist(product.id);
  const isVendor = useIsVendor();

  const sizes = useMemo(() => availableSizes(product), [product]);
  const colors = useMemo(() => availableColors(product), [product]);

  const selectedColor =
    colors.find((color) => color.id === colorId) ?? colors[0];
  const selectedSize = sizes.find((size) => size.id === sizeId) ?? sizes[0];

  const selectedVariant = useMemo(() => {
    if (sizes.length === 0 && colors.length === 0) {
      return findMatchingVariant(product, null, null);
    }
    return findExactVariant(product, selectedSize?.label, selectedColor?.name);
  }, [
    product,
    sizes.length,
    colors.length,
    selectedSize?.label,
    selectedColor?.name,
  ]);

  const availableQty = selectedVariant?.quantity ?? 0;
  const listPrice = selectedVariant?.price ?? 0;
  const vendorPrice = selectedVariant?.vendorPrice ?? null;
  const priced = useMemo(
    () =>
      priceProductForRole({
        price: listPrice,
        vendorPrice,
        isVendor,
        coupon: product.coupon,
      }),
    [listPrice, vendorPrice, isVendor, product.coupon],
  );
  const unitPrice = priced.unitPrice;
  const subtotal = unitPrice * quantity;
  const unavailable = !selectedVariant || availableQty <= 0;
  const discountLabel = isVendor ? null : discountBannerText(priced);
  const selectedWeightLabel = formatWeightGrams(selectedVariant?.weightGrams);

  useEffect(() => {
    if (availableQty > 0 && quantity > availableQty) {
      onQuantityChange(availableQty);
    }
  }, [availableQty, quantity, onQuantityChange]);

  function selectSize(nextSizeId: string) {
    const nextSize = sizes.find((size) => size.id === nextSizeId);
    if (!nextSize) return;

    onSizeChange(nextSizeId);

    if (
      selectedColor &&
      !isColorCompatibleWithSize(product, selectedColor.name, nextSize.label)
    ) {
      const nextColor = firstCompatibleColor(product, nextSize.label);
      if (nextColor) onColorChange(nextColor.id);
    }
  }

  function selectColor(nextColorId: string) {
    const nextColor = colors.find((color) => color.id === nextColorId);
    if (!nextColor) return;

    onColorChange(nextColorId);

    if (
      selectedSize &&
      !isSizeCompatibleWithColor(product, selectedSize.label, nextColor.name)
    ) {
      const nextSize = firstCompatibleSize(product, nextColor.name);
      if (nextSize) onSizeChange(nextSize.id);
    }
  }

  const variantLabel = [selectedColor?.name, selectedSize?.label]
    .filter(Boolean)
    .join(" / ");

  function requirePurchaseReady() {
    if (unavailable || !selectedVariant) {
      showError(
        unavailable
          ? "Product not available right now."
          : "",
        { id: "cart.add.error" },
      );
      return false;
    }
    return true;
  }

  function cartPayload(qty: number) {
    if (!selectedVariant) return null;
    return {
      productId: product.id,
      variantId: selectedVariant.id,
      slug: product.slug,
      name: product.name,
      image: primaryImageUrl(product),
      alt: product.name,
      productCode: product.productCode,
      variantLabel,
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
      quantity: qty,
    };
  }

  async function addToCart() {
    if (!requirePurchaseReady() || !selectedVariant) return;
    const payload = cartPayload(quantity);
    if (!payload?.variantId) return;

    const ok = await addToCartAction({
      ...payload,
      variantId: payload.variantId,
    });
    if (ok) openCart();
  }

  async function buyNow() {
    if (!requirePurchaseReady() || !selectedVariant) return;
    const payload = cartPayload(quantity);
    if (!payload?.variantId) return;

    const ok = await addToCartAction({
      ...payload,
      variantId: payload.variantId,
    });
    if (!ok) {
      showError("Could not start checkout. Please try again.", {
        id: "cart.buynow.error",
      });
      return;
    }
    router.push("/checkout");
  }

  function scrollToReviews() {
    document
      .getElementById("product-reviews")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function onWishlistToggle() {
    if (wishlistPending || wishlistAuthLoading) return;
    setWishlistPending(true);
    try {
      await toggleWishlist({
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        productName: product.name,
        productSlug: product.slug,
        productCode: product.productCode,
        imageUrl: primaryImageUrl(product) || null,
        price: selectedVariant ? String(selectedVariant.price) : null,
        currency: "INR",
        available: !unavailable,
        cgstPercent: product.tax?.cgst ?? 0,
        sgstPercent: product.tax?.sgst ?? 0,
        coupon: product.coupon ?? null,
      });
    } finally {
      setWishlistPending(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-[28px] leading-[1.2] font-normal text-charcoal sm:text-[34px]">
          {product.name}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-charcoal px-3 py-1 font-mono text-[11px] font-medium tracking-wide text-white">
            {product.productCode}
          </span>
          {selectedVariant?.sku ? (
            <span className="text-[12px] text-muted-foreground">
              SKU:{" "}
              <span className="font-medium text-charcoal">
                {selectedVariant.sku}
              </span>
            </span>
          ) : null}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[14px]">
          <span className="text-muted-foreground">Availability:</span>
          <span className="font-semibold text-charcoal">
            {unavailable ? "Out of stock" : "In stock"}
          </span>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-[12px] font-semibold tabular-nums",
              stockQtyBadgeClass(availableQty),
            )}
          >
            {availableQty} left
          </span>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-start gap-2">
          {isVendor ? (
            <ProductPriceDisplay
              price={listPrice}
              vendorPrice={vendorPrice}
              isVendor
              dualLabeled
              coupon={null} 
              size="lg"
              showBadge={false}
              className="w-full max-w-xs"
            />
          ) : (
            <>
              <p className="text-3xl font-semibold">{formatInr(unitPrice)}</p>
              {priced.hasDiscount ? (
                <p className="text-base text-muted-foreground line-through">
                  {formatInr(priced.originalPrice)}
                </p>
              ) : null}
              {discountLabel ? (
                <p className="mt-2 inline-flex rounded bg-primary px-2.5 py-1 text-xs font-semibold text-white">
                  {discountLabel}
                </p>
              ) : null}
            </>
          )}
        </div>
        <p className="text-xs text-muted-foreground flex items-center justify-start gap-2">
          <span className="font-bold text-red-900 text-lg">*</span> Inclusive of all taxes (CGST/SGST)
        </p>
        {unavailable ? (
          <p className="mt-2 text-sm font-medium text-destructive">
            Product not available right now.
          </p>
        ) : null}
      </div>

      {product.reviewCount > 0 || product.averageRating > 0 ? (
        <button
          type="button"
          onClick={scrollToReviews}
          className="flex items-center gap-2 rounded-md text-left transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Jump to customer reviews"
        >
          <ProductRatingStars
            averageRating={product.averageRating}
            reviewCount={product.reviewCount}
          />
          <span className="text-xs font-medium text-black underline underline-offset-2 cursor-pointer" onClick={scrollToReviews}>
            Reviews
          </span>
        </button>
      ) : null}

      {product.description ? (
        <DescriptionPreview html={product.description} />
      ) : null}

      {colors.length > 0 ? (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">
            Colour{selectedColor ? `: ${selectedColor.name}` : ""}
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const hasStock = colorHasStock(product, color.name);
              const matchesSize = isColorCompatibleWithSize(
                product,
                color.name,
                selectedSize?.label,
              );
              const pairVariant = findExactVariant(
                product,
                matchesSize ? selectedSize?.label : firstCompatibleSize(product, color.name)?.label,
                color.name,
              );
              const colorPrice = pairVariant?.price;
              return (
                <button
                  key={color.id}
                  type="button"
                  aria-label={
                    colorPrice != null
                      ? `${color.name}, ${formatInr(colorPrice)}`
                      : color.name
                  }
                  aria-pressed={colorId === color.id}
                  disabled={!hasStock}
                  title={
                    colorPrice != null
                      ? `${color.name} — ${formatInr(colorPrice)}`
                      : color.name
                  }
                  className={cn(
                    "size-9 rounded-full border border-border shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    colorId === color.id && "ring-2 ring-foreground ring-offset-2",
                    !matchesSize && hasStock && "opacity-35",
                    !hasStock && "cursor-not-allowed opacity-25",
                  )}
                  style={{ backgroundColor: color.hex ?? "#d4d4d4" }}
                  onClick={() => hasStock && selectColor(color.id)}
                />
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {sizes.length === 0 && selectedWeightLabel ? (
        <p className="inline-flex rounded-sm border border-border bg-background px-2.5 py-1.5 text-sm font-medium">
          {selectedWeightLabel}
        </p>
      ) : null}

      {sizes.length > 0 ? (
        <fieldset>
          <legend className="mb-2 text-[14px] font-medium">
            Size
            {selectedSize
              ? `: ${
                  selectedWeightLabel
                    ? `${selectedSize.label} | ${selectedWeightLabel}`
                    : selectedSize.label
                }`
              : ""}
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {sizes.map((size) => {
              const hasStock = sizeHasStock(product, size.label);
              const matchesColor = isSizeCompatibleWithColor(
                product,
                size.label,
                selectedColor?.name,
              );
              const pairVariant = findExactVariant(
                product,
                size.label,
                matchesColor
                  ? selectedColor?.name
                  : firstCompatibleColor(product, size.label)?.name,
              );
              const sizePrice = pairVariant?.price;
              const weightLabel = formatWeightGrams(pairVariant?.weightGrams);
              const sizeDisplay = weightLabel
                ? `${size.label} | ${weightLabel}`
                : size.label;
              const isSelected = sizeId === size.id;
              return (
                <button
                  key={size.id}
                  type="button"
                  disabled={!hasStock}
                  aria-pressed={isSelected}
                  title={
                    sizePrice != null
                      ? `${sizeDisplay} — ${formatInr(sizePrice)}`
                      : sizeDisplay
                  }
                  className={cn(
                    "flex min-w-[7.5rem] flex-col items-start justify-center gap-1 rounded-2xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green",
                    isSelected
                      ? "border-forest-green bg-soft-sage/50 text-forest-green shadow-[inset_0_0_0_1px] shadow-forest-green/25"
                      : "border-outline-variant bg-warm-ivory/60 text-charcoal hover:border-forest-green/50 hover:bg-soft-sage/25",
                    !matchesColor && hasStock && "opacity-40",
                    !hasStock && "cursor-not-allowed opacity-30 line-through",
                  )}
                  onClick={() => hasStock && selectSize(size.id)}
                >
                  <span
                    className={cn(
                      "text-[12px] leading-snug font-medium",
                      isSelected ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {sizeDisplay}
                  </span>
                  {hasStock && sizePrice != null ? (
                    <span
                      className={cn(
                        "text-[15px] leading-none font-semibold tracking-tight",
                        isSelected ? "text-primary" : "text-foreground",
                      )}
                    >
                      {formatInr(sizePrice)}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <QuantityStepper
          value={quantity}
          onChange={onQuantityChange}
          min={1}
          max={Math.max(1, availableQty)}
        />
        <p className="text-md font-semibold">
          Subtotal: <span className="font-semibold text-xl">{formatInr(subtotal)}</span>
        </p>
      </div>

      {product.sizeChart?.url ? (
        <div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-sm text-black underline underline-offset-2 transition-colors hover:text-foreground cursor-pointer"
            onClick={() => setSizeGuideOpen(true)}
          >
            <Ruler className="size-4" aria-hidden />
            Size guide
          </button>
          <SizeGuideDialog
            open={sizeGuideOpen}
            onOpenChange={setSizeGuideOpen}
            imageUrl={product.sizeChart.url}
          />
        </div>
      ) : null}

      <div className="flex items-center gap-2.5">
        <Button
          type="button"
          size="lg"
          className="h-12 flex-1 cursor-pointer rounded-full bg-forest-green text-[12px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-primary-container"
          disabled={unavailable}
          onClick={() => void addToCart()}
        >
          <ShoppingCart className="size-4" /> Add to cart
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-12 cursor-pointer rounded-full border-outline-variant bg-white text-charcoal hover:border-forest-green hover:text-forest-green"
          aria-label={savedToWishlist ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={savedToWishlist}
          disabled={wishlistPending || wishlistAuthLoading}
          onClick={() => void onWishlistToggle()}
        >
          <Heart
            className={cn("size-5", savedToWishlist && "fill-current text-forest-green")}
          />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-12 cursor-pointer rounded-full border-outline-variant bg-white text-charcoal hover:border-forest-green hover:text-forest-green"
          aria-label="Share product"
          onClick={() =>
            void shareContent({
              title: product.name,
              text:
                plainTextForShare(product.description) || product.name,
              url: `/products/${product.slug}`,
              toastId: "product.share",
              errorMessage: "Could not share this product.",
            })
          }
        >
          <Share2 className="size-5" />
        </Button>
      </div>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-12 w-full cursor-pointer rounded-full border-outline-variant bg-warm-ivory text-[12px] font-semibold tracking-[0.12em] text-charcoal uppercase transition-colors hover:border-forest-green hover:bg-forest-green hover:text-white"
        disabled={unavailable}
        onClick={() => void buyNow()}
      >
        Buy it now
      </Button>

      <ProductEnquiryContacts
        productName={product.name}
        productSlug={product.slug}
        className="pt-2"
      />
    </div>
  );
}

function DescriptionPreview({ html }: { html: string }) {
  const [expanded, setExpanded] = useState(false);
  const [needsToggle, setNeedsToggle] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setExpanded(false);
    setNeedsToggle(true);

    const frame = window.requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      setNeedsToggle(el.scrollHeight > el.clientHeight + 2);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [html]);

  return (
    <div>
      <div
        ref={ref}
        className={cn(
          "rich-html text-sm text-muted-foreground",
          !expanded && "line-clamp-4",
        )}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {needsToggle || expanded ? (
        <button
          type="button"
          className="mt-1.5 text-sm font-medium text-black underline underline-offset-2 cursor-pointer"
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? "Read less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}

function SizeGuideDialog({
  open,
  onOpenChange,
  imageUrl,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Size guide</DialogTitle>
          <DialogDescription>
            Use this chart to choose the right size.
          </DialogDescription>
        </DialogHeader>
        <div className="relative overflow-hidden rounded-md border border-border bg-surface">
          <Image
            src={imageUrl}
            alt="Size guide"
            width={800}
            height={600}
            className="h-auto w-full object-contain"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
