import { BlogGrid } from "@/components/landing/blog-grid";
import { ClinicalConfidenceSection } from "@/components/landing/clinical-confidence-section";
import { CollectionBannerSection } from "@/components/landing/collection-banner-section";
import { CookieConsentBanner } from "@/components/landing/cookie-consent-banner";
import { FaqSection } from "@/components/landing/faq-section";
import { HeroSection } from "@/components/landing/hero-section";
import { IngredientSpotlightSection } from "@/components/landing/ingredient-spotlight-section";
import { JoinCommunitySection } from "@/components/landing/join-community-section";
import { ProductHighlightColumns } from "@/components/landing/product-highlight-columns";
import { RoutineBuilderSection } from "@/components/landing/routine-builder-section";
import { SkinConcernSection } from "@/components/landing/skin-concern-section";
import { TestimonialsGrid } from "@/components/landing/testimonials-grid";
import { TrustBenefitsBar } from "@/components/landing/trust-benefits-bar";
import { getClinicalConfidence } from "@/features/clinical-confidence/clinical-confidence.service";
import { getCollectionBanner } from "@/features/collection-banner/collection-banner.service";
import { getCustomerReviews } from "@/features/customer-reviews/customer-reviews.service";
import { getLandingFaqs } from "@/features/faq/faq.service";
import { getHeroBanners } from "@/features/hero-banner/hero-banner.service";
import {
  getLandingProductHighlights,
  getLandingProducts,
} from "@/features/products/product.service";

export default async function HomePage() {
  const [
    customerReviews,
    landingFaqs,
    heroSlides,
    landingProducts,
    productHighlights,
    collectionBanner,
    clinicalConfidence,
  ] = await Promise.all([
    getCustomerReviews(),
    getLandingFaqs(),
    getHeroBanners(),
    getLandingProducts(15),
    getLandingProductHighlights(),
    getCollectionBanner(),
    getClinicalConfidence(),
  ]);

  const heroFeaturedProduct =
    productHighlights.featured[0] ??
    productHighlights.bestSellers[0] ??
    landingProducts[0] ??
    null;

  return (
    <div className="bg-warm-ivory text-charcoal">
      {/* 1. Hero Banner (Kave Rounded Split Layout) */}
      <HeroSection slides={heroSlides} featuredProduct={heroFeaturedProduct} />

      {/* 2. Trust Benefits Strip */}
      <TrustBenefitsBar />

      {/* 3. Shop by Skin Concern (Asymmetric Editorial Index + Staggered Mosaic) */}
      <SkinConcernSection products={landingProducts} />

      {/* 4. Featured Collections (Nove-Inspired Asymmetric Split) */}
      <CollectionBannerSection banner={collectionBanner} />

      {/* 5. Clinical Bestsellers (1 Large Featured + 3 Supporting Cards) */}
      <ProductHighlightColumns
        highlights={productHighlights}
        fallbackProducts={landingProducts}
      />

      {/* 6. Ingredient Spotlight (Soft Sage 5-Active Showcase) */}
      <IngredientSpotlightSection products={landingProducts} />

      {/* 7. Interactive Routine Builder (AM/PM Tabs + Add Routine to Bag) */}
      <RoutineBuilderSection products={landingProducts} />

      {/* 8. Science Meets Skincare (Philosophy Split + Metrics) */}
      <ClinicalConfidenceSection config={clinicalConfidence} />

      {/* 9. Customer Experiences (Featured Story + Supporting Reviews) */}
      <TestimonialsGrid reviews={customerReviews} />

      {/* 10. Editorial Journal (1 Large + 2 Stacked Previews) */}
      <BlogGrid />

      {/* 11. Frequently Asked Questions */}
      <FaqSection items={landingFaqs} />

      {/* 12. Join the Community */}
      <JoinCommunitySection />

      {/* Cookie Consent */}
      <CookieConsentBanner />
    </div>
  );
}
