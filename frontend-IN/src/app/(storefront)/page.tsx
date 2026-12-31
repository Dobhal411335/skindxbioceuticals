import { AboutSplit } from "@/components/landing/about-split";
import { BlogGrid } from "@/components/landing/blog-grid";
import { ClinicalConfidenceSection } from "@/components/landing/clinical-confidence-section";
import { ClinicalConfidenceShowcase } from "@/components/landing/clinical-confidence-showcase";
import { CollectionBannerSection } from "@/components/landing/collection-banner-section";
import { CraftsmanshipSection } from "@/components/landing/craftsmanship-section";
import { CookieConsentBanner } from "@/components/landing/cookie-consent-banner";
import { FaqSection } from "@/components/landing/faq-section";
import { HeroSection } from "@/components/landing/hero-section";
import { IngredientSpotlightSection } from "@/components/landing/ingredient-spotlight-section";
import { JoinCommunitySection } from "@/components/landing/join-community-section";
import { OurPhilosophySection } from "@/components/landing/our-philosophy-section";
import { OurServices } from "@/components/landing/our-services";
import { ProductHighlightColumns } from "@/components/landing/product-highlight-columns";
import { ProductsCarouselSection } from "@/components/landing/products-carousel-section";
import { RoutineBuilderSection } from "@/components/landing/routine-builder-section";
import { SkinConcernSection } from "@/components/landing/skin-concern-section";
import { SocialPostsSection } from "@/components/landing/social-posts-section";
import { SpecialsHeader } from "@/components/landing/specials-header";
import { StyleGallery } from "@/components/landing/style-gallery";
import { TestimonialsGrid } from "@/components/landing/testimonials-grid";
import { TrustBenefitsBar } from "@/components/landing/trust-benefits-bar";
import { getAboutUsBanner } from "@/features/about-us-banner/about-us-banner.service";
import { getCategories } from "@/features/catalog/catalog.service";
import { getClinicalConfidence } from "@/features/clinical-confidence/clinical-confidence.service";
import { getCollectionBanner } from "@/features/collection-banner/collection-banner.service";
import { getCraftsmanship } from "@/features/craftsmanship/craftsmanship.service";
import { getCombinedTestimonials } from "@/features/customer-reviews/customer-reviews.service";
import { getLandingFaqs } from "@/features/faq/faq.service";
import { getGalleryItems } from "@/features/gallery/gallery.service";
import { getHeroBanners } from "@/features/hero-banner/hero-banner.service";
import {
  getLandingProductHighlights,
  getLandingProducts,
} from "@/features/products/product.service";
import { getSocialPosts } from "@/features/social-posts/social-posts.service";

export default async function HomePage() {
  const [
    aboutUsBanner,
    categories,
    customerReviews,
    landingFaqs,
    heroSlides,
    landingProducts,
    productHighlights,
    collectionBanner,
    clinicalConfidence,
    craftsmanship,
    galleryItems,
    socialPosts,
  ] = await Promise.all([
    getAboutUsBanner(),
    getCategories(),
    getCombinedTestimonials(1, 10),
    getLandingFaqs(),
    getHeroBanners(),
    getLandingProducts(15),
    getLandingProductHighlights(),
    getCollectionBanner(),
    getClinicalConfidence(),
    getCraftsmanship(),
    getGalleryItems(),
    getSocialPosts(),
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

      {/* 3. Shop by Skin Concern / Categories */}
      <SkinConcernSection products={landingProducts} categories={categories} />

      {/* 4. Featured Collections (Nove-Inspired Asymmetric Split) */}
      <CollectionBannerSection banner={collectionBanner} />

      {/* 5. Products (All Products Horizontal Carousel) */}
      <ProductsCarouselSection
        highlights={productHighlights}
        fallbackProducts={landingProducts}
      />

      {/* 5b. Product Highlights (Featured + Popular Asymmetric Showcase) */}
      <ProductHighlightColumns highlights={productHighlights} />

      {/* 6. Recently Added Products (API-connected, Carousel when > 5) */}
      {/* <IngredientSpotlightSection products={productHighlights.recent} /> */}

      {/* 8. Science Meets Skincare (Philosophy Split + Metrics) */}
      <ClinicalConfidenceSection config={clinicalConfidence} />

      {/* 8a. Specials / About Us Promo Header */}
      <SpecialsHeader promo={aboutUsBanner.promo} />

      {/* 8a.1. Our Philosophy (Static) */}
      <OurPhilosophySection />

      {/* 8a.2. Craftsmanship Carousel */}
      <CraftsmanshipSection config={craftsmanship} />

      {/* 8b. Our Services */}
      <OurServices
        servicesHeading={
          aboutUsBanner.servicesHeading ?? "Caring for your skin, every step of the way"
        }
        servicesViewAll={
          aboutUsBanner.servicesViewAll ?? { label: "View all services", href: "/services" }
        }
        services={aboutUsBanner.services ?? []}
      />

      {/* 8c. About Us Cards */}
      <AboutSplit cards={aboutUsBanner.aboutCards} />

      {/* 9. Customer Experiences (Featured Story + Supporting Reviews) */}
      <TestimonialsGrid
        reviews={customerReviews.items}
        totalCount={customerReviews.total}
      />

      {/* 10. Editorial Journal (1 Large + 2 Stacked Previews) */}
      {/* <BlogGrid /> */}

      {/* 11. Frequently Asked Questions */}
      <FaqSection items={landingFaqs} />
      
      {/* 12. Lookbook Gallery */}
      <StyleGallery items={galleryItems} />

      {/* 13. Social Posts */}
      <SocialPostsSection posts={socialPosts} />

      {/* 14. Join the Community */}
      <JoinCommunitySection />

      {/* Cookie Consent */}
      <CookieConsentBanner />
    </div>
  );
}
