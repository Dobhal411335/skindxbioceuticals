"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FrequentlyBought } from "@/components/product/frequently-bought";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductHighlights } from "@/components/product/product-highlights";
import { ProductInfoTabs } from "@/components/product/product-info-tabs";
import { ProductPdfsSection } from "@/components/product/product-pdfs-section";
import { ProductPurchasePanel } from "@/components/product/product-purchase-panel";
import { ProductRecommendations } from "@/components/product/product-recommendations";
import { ProductReviewsSection } from "@/components/product/product-reviews-section";
import { ProductStickyBar } from "@/components/product/product-sticky-bar";
import { ProductAssuranceMarquee } from "@/components/product/product-trust-sidebar";
import { ProductVideosSection } from "@/components/product/product-videos-section";
import { fetchProductBySlugClient } from "@/features/products/product.service";
import {
  defaultColor,
  defaultSize,
} from "@/features/products/product-selection";
import { useIsVendor } from "@/hooks/useIsVendor";
import type { PublicProductDetail } from "@/types/product";

/** First slice of the PDP related sample (API returns up to 15, shuffled per product). */
const FREQUENTLY_BOUGHT_LIMIT = 6;
/** Remaining related products after frequently bought, capped at 9. */
const RECOMMENDATION_LIMIT = 9;

type ProductDetailViewProps = {
  product: PublicProductDetail;
};

export function ProductDetailView({ product: initialProduct }: ProductDetailViewProps) {
  const isVendor = useIsVendor();
  const [product, setProduct] = useState(initialProduct);
  const [sizeId, setSizeId] = useState(defaultSize(initialProduct)?.id);
  const [colorId, setColorId] = useState(defaultColor(initialProduct)?.id);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setProduct(initialProduct);
    setSizeId(defaultSize(initialProduct)?.id);
    setColorId(defaultColor(initialProduct)?.id);
    setQuantity(1);
  }, [initialProduct]);

  // SSR payload is guest-scoped; refetch with vendor JWT for partner prices.
  useEffect(() => {
    if (!isVendor) return;
    let cancelled = false;
    void (async () => {
      const next = await fetchProductBySlugClient(initialProduct.slug);
      if (!cancelled && next) {
        setProduct(next);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isVendor, initialProduct.slug]);

  const frequentlyBought = product.relatedProducts.slice(0, FREQUENTLY_BOUGHT_LIMIT);
  const remaining = product.relatedProducts.slice(
    FREQUENTLY_BOUGHT_LIMIT,
    FREQUENTLY_BOUGHT_LIMIT + RECOMMENDATION_LIMIT,
  );
  // When the catalog is smaller than both limits, still fill recommendations
  // from the same shuffled set instead of leaving that section out.
  const recommendations =
    remaining.length > 0
      ? remaining
      : product.relatedProducts.slice(0, RECOMMENDATION_LIMIT);

  return (
    <div className="bg-warm-ivory">
      <div className="container-page pt-6 pb-10 lg:pt-8 lg:pb-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase"
        >
          <Link href="/" className="transition-colors hover:text-forest-green">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/category" className="transition-colors hover:text-forest-green">
            Categories
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-charcoal">{product.name}</span>
        </nav>

        {/* Main Rounded Editorial Product Card */}
        <div className="rounded-3xl bg-white p-5 shadow-sm sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
            <ProductGallery
              images={product.gallery}
              productName={product.name}
              tags={product.tags}
            />
            <div className="min-w-0">
              <ProductPurchasePanel
                product={product}
                sizeId={sizeId}
                colorId={colorId}
                quantity={quantity}
                onSizeChange={setSizeId}
                onColorChange={setColorId}
                onQuantityChange={setQuantity}
              />
            </div>
          </div>
        </div>
      </div>

      <ProductAssuranceMarquee product={product} />
      <ProductPdfsSection productName={product.name} pdfs={product.pdfs ?? []} />
      <ProductVideosSection videos={product.videos ?? []} />
      <ProductHighlights highlights={product.highlights} />
      <ProductInfoTabs product={product} />
      <FrequentlyBought products={frequentlyBought} />
      <ProductReviewsSection product={product} />
      <ProductRecommendations products={recommendations} />
      <ProductStickyBar
        product={product}
        sizeId={sizeId}
        colorId={colorId}
        quantity={quantity}
        onSizeChange={setSizeId}
        onColorChange={setColorId}
        onQuantityChange={setQuantity}
      />
    </div>
  );
}
