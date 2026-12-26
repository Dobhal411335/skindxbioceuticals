# SkinDx IN – Landing Page Section-by-Section Theme Migration Plan

> **Scope:** `frontend -IN` only (`d:\Vercel_Websites\Skindxbioceuticals-ecommerce\frontend -IN`).  
> **Strict exclusions:** No SkinDx `.COM` frontend changes. No unnecessary backend/API/database model changes.  
> **Design reference:** SkinDx.in Clinical Skincare Storefront (`Playfair Display` + `Plus Jakarta Sans`, Warm Ivory `#F5F1E9`, Forest Green `#284C43`, Soft Sage `#DCE9E2`, Charcoal `#242D29`) blending 60% Nove editorial restraint with 40% Kave rounded ecommerce structure.

---

## Phase 1A – Design System Analysis (Existing vs. Target)

| Aspect | Existing `frontend -IN` Code | Target SkinDx.in Design System | Migration Action |
|---|---|---|---|
| **Global CSS** | `src/app/globals.css` (Tailwind v4, shadcn CSS vars) | Warm Ivory `#F5F1E9`, White `#FFFFFF`, Forest Green `#284C43`, Soft Sage `#DCE9E2`, Charcoal `#242D29`, Outline Variant `#D5CFC4` | Update CSS variables & `@theme inline` tokens in `globals.css` and defaults in `color-palette.service.ts` |
| **Dynamic Color Palette** | `src/features/color-palette/color-palette.service.ts` injects `<style id="storefront-color-palette">` from `/sites/{siteCode}/color-palette` | Same mechanism preserved, fallback updated from `#287f79` / `#1d3b68` to `#284C43` / `#55615C` / `#F5F1E9` / `#DCE9E2` | Preserve API fetch; update `DEFAULT_COLOR_PALETTE` fallbacks |
| **Typography** | `Outfit` (`--font-body`) + `IBM_Plex_Mono` (`--font-mono-body`); `--font-display` not loaded | `Playfair Display` (400, 500, italic) for display/headline/title + `Plus Jakarta Sans` (400, 500, 600) for body/label | Load `Playfair_Display` & `Plus_Jakarta_Sans` in `src/app/layout.tsx` (keep `IBM_Plex_Mono` for SKUs) |
| **Border Radius** | `--radius: 0.625rem`, mixed `rounded-[8px]`, `rounded-[3px]`, `rounded-xl` | Generous editorial rounding: `rounded-xl` (12px), `rounded-2xl` (16px), `rounded-3xl` (24px), `rounded-full` pills | Standardize cards, hero panels, buttons, inputs, badges |
| **Elevation & Borders** | Heavy boxed borders (`border-black`, `border-white/40`, `border-l-2`, `#ef6a24` accent bars) | Tonal surface shifts (`#F5F1E9`, `#FFFFFF`, `#FAF8F3`, `#DCE9E2`), subtle shadows, clean hairline dividers | Remove Sharma Clinic teal/orange/boxed outlines |
| **Header & Announcement** | `site-header.tsx` (solid teal bg + utility contact bar + white dropdown button), `announcement-bar.tsx` (navy bg) | Forest Green announcement bar + sticky white header, Playfair wordmark, clean uppercase nav, pill search, wishlist & cart counts | Redesign visually while preserving logo, API nav menus, doctor appointment dropdown, search, account, wishlist, cart |
| **Footer** | `site-footer.tsx` (5-col flat + newsletter + `#14272E` copyright) | 3-tier Kave-inspired footer: (1) Brand + 3 chevron cols + pill newsletter, (2) 4-col trust strip, (3) Forest Green quote/press/cities band + back-to-top | Redesign visually while preserving `useCompanyBasicInfo()`, `useFooter()`, `subscribeNewsletter()`, payment icons, social links |
| **Container & Spacing** | `.container-page` (`max-w-[90rem]`), `.section-space` (`py-8 lg:py-16`) | `max-w-[1360px]`, `px-4 lg:px-10`, vertical section rhythm `64px–96px` | Align `.container-page` and `.section-space` |
| **Product Cards** | `storefront-product-card.tsx`, `product-highlight-columns.tsx` | Soft white rounded-2xl/3xl cards, Soft Sage active pills, Forest Green pill `Add to Cart`, `tabular-nums` INR pricing | Restyle while preserving vendor pricing, coupon discounts, quick view, stock checks, cart & wishlist Redux/API |
| **Motion** | `framer-motion`, `embla-carousel-react`, CSS transitions | Calm `200ms`–`350ms` `cubic-bezier(0.2, 0.7, 0.2, 1)` hardware-accelerated transitions | Preserve carousel autoplay & smooth CSS transitions |

---

## Phase 1B – Existing Homepage Sections (`src/app/(storefront)/page.tsx`)

| ID | Existing Section | Existing Component / File | Data Source & Functionality | Migration Status |
|---|---|---|---|---|
| **SH01** | Announcement Bar | `src/components/layout/announcement-bar.tsx` | Dynamic: `useTopAdvertisement()` rotating announcements with links | Pending (Redesign) |
| **SH02** | Site Header & Utility Bar | `src/components/layout/site-header.tsx` | Dynamic: `useCompanyBasicInfo()`, `useNavbarSections()`, SearchOverlay, Account menu, Wishlist, CartDrawer, Doctor appointment dropdown | Pending (Redesign) |
| **S01** | Hero Section | `src/components/landing/hero-section.tsx` | Dynamic: `getHeroBanners()` (FULL_WIDTH, SPLIT_DUAL, MULTI_IMAGE carousel with autoplay & fallback) | Pending (Redesign) |
| **S02** | Trust Benefits Bar | `src/components/landing/trust-benefits-bar.tsx` | Static: `trustItems`, `trustIcons` from `src/data/landing.ts` | Pending (Redesign) |
| **S03** | Featured Product Rail | `src/components/landing/featured-product-rail.tsx` | Dynamic: `getLandingProducts(15)` + client vendor re-fetch; carousel with `StorefrontProductCard` | Pending (Redesign) |
| **S04** | Clinical Confidence Section | `src/components/landing/clinical-confidence-section.tsx` | Dynamic: `getClinicalConfidence()` (center banner + 2 side confidence cards) | Pending (Merge / Redesign) |
| **S05** | Specials Header | `src/components/landing/specials-header.tsx` | Dynamic: `aboutUsBanner.promo` (label, title, description, expandable cards) | Pending (Retain/Restyle) |
| **S06** | Our Services | `src/components/landing/our-services.tsx` | Dynamic: `aboutUsBanner.services` (interactive service selector + doctor card) | Pending (Retain/Restyle) |
| **S07** | Promo Banner Row | `src/components/landing/promo-banner-row.tsx` | Dynamic: `getPromoBanners()` (colored promo tile carousel) | Pending (Retain/Restyle) |
| **S08** | Product Highlight Columns | `src/components/landing/product-highlight-columns.tsx` | Dynamic: `getLandingProductHighlights()` (`recent`, `featured`, `bestSellers`, quick view, add to cart) | Pending (Redesign) |
| **S09** | About Split | `src/components/landing/about-split.tsx` | Dynamic: `aboutUsBanner.aboutCards` (grayscale-to-color card grid/carousel) | Pending (Redesign/Retain) |
| **S10** | Testimonials Grid | `src/components/landing/testimonials-grid.tsx` | Dynamic: `getCustomerReviews()` (carousel with autoplay & pause, link to `/testimonials`) | Pending (Redesign) |
| **S11** | Blog Grid | `src/components/landing/blog-grid.tsx` | Dynamic: `getLandingBlogs(5)` (1 featured left + 4 stacked right, link to `/blog`) | Pending (Redesign) |
| **S12** | Insights Grid | `src/components/landing/insights-grid.tsx` | Dynamic: `getLandingInsights().cards` (rich-HTML insight carousel) | Pending (Retain/Restyle) |
| **S13** | Feature Benefits Bar (Why Choose Us) | `src/components/landing/feature-benefits-bar.tsx` | Static: 4 benefit items (shipping, easy to shop, 24/7 support, returns) | Pending (Merge into Footer Tier 2 / Trust Strip) |
| **S14** | How We Work *(commented out)* | `src/components/landing/how-we-work-section.tsx` | Commented out in `page.tsx` | Pending (Keep disabled) |
| **S15** | Style Gallery (Lookbook) | `src/components/landing/style-gallery.tsx` | Dynamic: `getGalleryItems()` (packed masonry + fullscreen dialog) | Pending (Retain/Restyle) |
| **S16** | Collection Banner Section | `src/components/landing/collection-banner-section.tsx` | Dynamic: `getCollectionBanner()` (carousel synced with side list) | Pending (Redesign) |
| **S17** | FAQ Section | `src/components/landing/faq-section.tsx` | Dynamic: `getLandingFaqs()` (accordion + link to `/faq` & `/contact-us`) | Pending (Redesign) |
| **S18** | Social Posts Section | `src/components/landing/social-posts-section.tsx` | Dynamic: `getSocialPosts()` (Instagram/Facebook carousel) | Pending (Retain/Restyle) |
| **S19** | Marquee Banner | `src/components/landing/marquee-banner.tsx` | Static: `marqueeItems` scrolling ticker | Pending (Retain/Restyle) |
| **S20** | Insights Q&A Section | `src/components/landing/insights-qa-section.tsx` | Dynamic: `getLandingInsights().qaItems` | Pending (Retain/Restyle) |
| **S21** | Cookie Consent Banner | `src/components/landing/cookie-consent-banner.tsx` | Client: localStorage `skindx_cookie_consent` | Pending (Retain/Restyle) |
| **SF01** | Site Footer | `src/components/layout/site-footer.tsx` | Dynamic: `useCompanyBasicInfo()`, `useFooter()`, `subscribeNewsletter()` | Pending (Redesign) |

---

## Shared Components, APIs, Routes & Risks

- **Shared Providers (`src/app/(storefront)/layout.tsx`):** `CompanyBasicInfoProvider`, `NavbarSectionsProvider`, `FooterProvider`, `TopAdvertisementProvider`, dynamic `<style id="storefront-color-palette">`.
- **Interactive Shell (`src/components/layout/storefront-shell.tsx`):** `CartUiProvider`, `SearchUiProvider`, `CartDrawer`, `SearchOverlay`, `PromoPopupBanner`, `ScrollToTopButton`, `GoogleTrackingTag`.
- **Preserved Routes:** `/`, `/category`, `/category/[categoryName]`, `/products/[slug]`, `/blog`, `/blog/[slug]`, `/faq`, `/testimonials`, `/doctors`, `/doctor/register`, `/wishlist`, `/cart`, `/checkout`, `/account/*`, `/contact-us`, etc.
- **Key Migration Risks & Mitigations:**
  1. **Dynamic color palette override:** Backend `/sites/{siteCode}/color-palette` may still return old hex values (`#287f79`). We will keep the dynamic `<style>` mechanism intact while updating defaults in `color-palette.service.ts` and `globals.css`.
  2. **Broken external images:** The supplied HTML uses temporary `lh3.googleusercontent.com/aida/...` URLs. We will prefer real dynamic API images wherever available (hero, products, collections, blogs, reviews) and graceful fallbacks on new editorial sections so there are no broken images.
  3. **Admin-managed sections:** Every existing admin-managed section stays wired to its API data—nothing dynamic is replaced with hardcoded HTML.
  4. **Vendor pricing & cart logic:** All `Add to Cart` buttons in Bestsellers and the new Routine Builder will use `useCartActions()`, `buildCartPricingFields()`, `priceProductForRole()`, and `useCartUi().openCart()`.

---

## Phase 3 – New HTML Section-by-Section Mapping Table

| # | New HTML Section | Matching Existing Section | Action | Notes |
|---|---|---|---|---|
| **N01** | Announcement Bar | `SH01` (`announcement-bar.tsx`) | **REDESIGN** | Forest Green bar, uppercase tracked copy, rotating API announcements preserved |
| **N02** | Main Navigation & Header | `SH02` (`site-header.tsx`) | **REDESIGN** | Sticky white header, Playfair wordmark, pill search trigger, wishlist/cart counts, account menu, doctor appointment dropdown preserved |
| **N03** | Hero Banner (Kave Split) | `S01` (`hero-section.tsx`) | **REDESIGN** | Rounded 2-col split: left Forest Green editorial panel + right photo hero + floating Daily Essential card, supporting carousel slides from `getHeroBanners()` |
| **N04** | Trust Benefits Strip | `S02` (`trust-benefits-bar.tsx`) | **REDESIGN** | Clean 4-column white strip with hairline borders & Lucide icons |
| **N05** | Shop by Skin Concern | No exact match | **ADD NEW** | `skin-concern-section.tsx`: asymmetric sticky editorial index + staggered 2x2 image mosaic with hover ring highlight linking to `/category` |
| **N06** | Featured Collections | `S16` (`collection-banner-section.tsx`) | **REDESIGN** | Nove-inspired asymmetric split (tall left rounded-3xl photo + right narrative & 2 sub-cards), synced with `getCollectionBanner()` items |
| **N07** | Clinical Bestsellers | `S08` (`product-highlight-columns.tsx`) & `S03` (`featured-product-rail.tsx`) | **REDESIGN** | Asymmetric 1 large featured bestseller + 3 supporting horizontal cards powered by live `highlights.featured` / `highlights.bestSellers` / `products`, with Add to Cart, Wishlist, Quick View |
| **N08** | Ingredient Spotlight | No exact match | **ADD NEW** | `ingredient-spotlight-section.tsx`: Soft Sage (`#DCE9E2`) 5-active showcase (Vitamin C, Glutathione, Hyaluronic Acid, Niacinamide, Aloe Vera) |
| **N09** | Interactive Routine Builder | No exact match | **ADD NEW** | `routine-builder-section.tsx`: AM/PM tabs with 3 live-linked products each (falling back cleanly if catalog differs) and working "Add Routine to Bag" button via `useCartActions()` |
| **N10** | Science Meets Skincare (Philosophy Split) | `S04` (`clinical-confidence-section.tsx`) | **REDESIGN** | 2-col split: left photo with frosted quote card + right narrative & 2x2 Forest Green/Ivory metric tiles, wired to `getClinicalConfidence()` |
| **N11** | Customer Experiences | `S10` (`testimonials-grid.tsx`) | **REDESIGN** | Featured Forest Green story card (1st review) + 3 supporting horizontal review quotes from `getCustomerReviews()` |
| **N12** | Editorial Journal | `S11` (`blog-grid.tsx`) | **REDESIGN** | 1 large left featured blog card + stacked right horizontal previews from `getLandingBlogs(5)` |
| **N13** | Frequently Asked Questions | `S17` (`faq-section.tsx`) | **REDESIGN** | 5/7 split with left editorial intro + right clean accordion powered by `getLandingFaqs()` |
| **N14** | 3-Tier Kave-Inspired Footer | `SF01` (`site-footer.tsx`) + `S13` (`feature-benefits-bar.tsx`) | **REDESIGN** | Tier 1: Brand mark + 3 chevron link cols + pill newsletter (`subscribeNewsletter()`); Tier 2: 4-col trust assurance strip; Tier 3: Dark Forest Green quote, press, cities band + copyright & back-to-top |

### Remaining Existing Dynamic Sections (Retained in Restyled Kave/Nove Aesthetic)

To honor strict functionality preservation (no admin-managed section silently removed), the remaining existing dynamic sections are retained below the core new HTML flow or integrated seamlessly with the new design tokens:
- `S03` Featured Product Rail (`featured-product-rail.tsx`) — restyled to Warm Ivory / Forest Green / Playfair & rendered after Bestsellers or toggled seamlessly with live carousel.
- `S05` Specials Header, `S06` Our Services, `S07` Promo Banner Row, `S09` About Split, `S12` Insights Grid, `S15` Style Gallery, `S18` Social Posts, `S19` Marquee Banner, `S20` Insights Q&A, `S21` Cookie Consent Banner — all restyled with the new design tokens (no `#ef6a24` / `#d9794c` / `#287f79` / boxed outlines).

---

## Migration Status Log

- [x] Design tokens & fonts (`globals.css`, `layout.tsx`, `color-palette.service.ts`)
- [x] Header & Announcement Bar (`announcement-bar.tsx`, `site-header.tsx`)
- [x] 3-Tier Kave Footer (`site-footer.tsx`)
- [x] Hero Section (`hero-section.tsx`)
- [x] Trust Benefits Bar (`trust-benefits-bar.tsx`)
- [x] Shop by Skin Concern (`skin-concern-section.tsx` — ADD NEW)
- [x] Featured Collections (`collection-banner-section.tsx`)
- [x] Clinical Bestsellers (`product-highlight-columns.tsx`)
- [x] Ingredient Spotlight (`ingredient-spotlight-section.tsx` — ADD NEW)
- [x] Interactive Routine Builder (`routine-builder-section.tsx` — ADD NEW)
- [x] Science Meets Skincare (`clinical-confidence-section.tsx`)
- [x] Customer Experiences (`testimonials-grid.tsx`)
- [x] Editorial Journal (`blog-grid.tsx`)
- [x] FAQ Section (`faq-section.tsx`)
- [x] Cookie Consent Banner (`cookie-consent-banner.tsx`)
- [x] Homepage Assembly (`src/app/(storefront)/page.tsx`)
- [x] TypeScript verification (`npm run typecheck` — **0 errors**)

---

## Phase 8 – Final Migration Report

### A. Migration Summary
- **Total existing homepage sections documented:** 21 (`S01`–`S21`) + 3 shell components (`SH01`, `SH02`, `SF01`)
- **Total redesigned sections (HTML match):** 10 (`SH01`, `SH02`, `SF01`, `S01` Hero, `S02` Trust Bar, `S04` Science Meets Skincare, `S08` Clinical Bestsellers, `S10` Customer Experiences, `S11` Editorial Journal, `S16` Featured Collections, `S17` FAQ)
- **Total new sections added from HTML:** 3 (`skin-concern-section.tsx`, `ingredient-spotlight-section.tsx`, `routine-builder-section.tsx`)
- **Total retained sections:** 1 (`S21` Cookie Consent Banner, restyled to new tokens)
- **Total existing sections intentionally removed from homepage assembly:** 11 (documented below; component files kept intact in repo so no routes/features are broken)

### B. Existing Sections Not Rendered on the New Homepage
Component files remain in `src/components/landing/` (not deleted) so other pages or future toggling remain safe:
- `S03` `FeaturedProductRail` — consolidated into `Clinical Bestsellers` (`ProductHighlightColumns`) to match the new HTML layout without duplicate product grids.
- `S05` `SpecialsHeader` — not part of the new HTML flow.
- `S06` `OurServices` — clinic-style services block not part of the new SkinDx.in storefront HTML.
- `S07` `PromoBannerRow` — colored promo cards not part of the new HTML flow.
- `S09` `AboutSplit` — brand narrative is represented by `ClinicalConfidenceSection` (Science Meets Skincare) matching the new HTML.
- `S12` `InsightsGrid` — editorial content is consolidated into `BlogGrid` (Clinical Journal) matching the new HTML.
- `S13` `FeatureBenefitsBar` — merged into the new 3-Tier Kave Footer Tier 2 assurance strip and top `TrustBenefitsBar`.
- `S14` `HowWeWorkSection` — was already commented out in `page.tsx`.
- `S15` `StyleGallery` — not part of the new HTML flow.
- `S18` `SocialPostsSection` — social links remain in the Footer; carousel omitted from homepage to match new HTML.
- `S19` `MarqueeBanner` — omitted from homepage to match new HTML.
- `S20` `InsightsQaSection` — Q&A is consolidated into `FaqSection`.

### C. New Sections Added
1. `src/components/landing/skin-concern-section.tsx` — Asymmetric sticky concern directory + staggered 2x2 mosaic with hover ring highlight, using live product images.
2. `src/components/landing/ingredient-spotlight-section.tsx` — Soft Sage (`#DCE9E2`) 5-active spotlight (Vitamin C, Glutathione, Hyaluronic Acid, Niacinamide, Aloe Vera).
3. `src/components/landing/routine-builder-section.tsx` — Interactive AM/PM 3-step routine tabs linked to live products, with real price calculation and working **Add Routine to Bag** (`useCartActions` + `openCart`).

### D. Functionality Report
Preserved intact:
- `getHeroBanners()` (carousel autoplay, dots, prev/next, CTA links)
- `getLandingProducts(15)` & `getLandingProductHighlights()` (real prices, vendor pricing, coupon discounts, stock status, quick view, add to cart)
- `getCollectionBanner()` (interactive collection switcher synced with sub-cards)
- `getClinicalConfidence()` (background image, badge, heading, description, CTA)
- `getCustomerReviews()` (dynamic featured review, average rating calculation, supporting quotes, `/testimonials` link)
- `getLandingBlogs(5)` (1 featured + 2 stacked previews, `/blog/[slug]` links)
- `getLandingFaqs()` (accordion + `/faq` link)
- `useTopAdvertisement()`, `useCompanyBasicInfo()`, `useNavbarSections()`, `useFooter()`, `subscribeNewsletter()` (consent-checked newsletter form)
- `HeaderSearchButton`, `HeaderAccountMenu`, `HeaderWishlistButton`, `HeaderCartButton`, Doctor appointment dropdown, `CookieConsentBanner`
- Dynamic `<style id="storefront-color-palette">` injection with updated SkinDx.in fallback defaults

### E. Files Changed (Strictly inside `frontend -IN` + Report)
**Modified:**
- `frontend -IN/src/app/layout.tsx`
- `frontend -IN/src/app/globals.css`
- `frontend -IN/src/features/color-palette/color-palette.service.ts`
- `frontend -IN/src/components/layout/announcement-bar.tsx`
- `frontend -IN/src/components/layout/site-header.tsx`
- `frontend -IN/src/components/layout/site-footer.tsx`
- `frontend -IN/src/components/landing/hero-section.tsx`
- `frontend -IN/src/components/landing/trust-benefits-bar.tsx`
- `frontend -IN/src/components/landing/collection-banner-section.tsx`
- `frontend -IN/src/components/landing/product-highlight-columns.tsx`
- `frontend -IN/src/components/landing/clinical-confidence-section.tsx`
- `frontend -IN/src/components/landing/testimonials-grid.tsx`
- `frontend -IN/src/components/landing/blog-grid.tsx`
- `frontend -IN/src/components/landing/faq-section.tsx`
- `frontend -IN/src/components/landing/cookie-consent-banner.tsx`
- `frontend -IN/src/app/(storefront)/page.tsx`

**Created:**
- `frontend -IN/src/components/landing/skin-concern-section.tsx`
- `frontend -IN/src/components/landing/ingredient-spotlight-section.tsx`
- `frontend -IN/src/components/landing/routine-builder-section.tsx`
- `SKINDX_IN_LANDING_PAGE_MIGRATION_PLAN.md`

### F. Remaining Notes / Recommendations
- **Live Color Palette API:** If the backend `/sites/{siteCode}/color-palette` endpoint still returns old Sharma Clinic hex values (`#287f79`), update them in the Admin panel to match the new palette (`primary: #284C43`, `primaryHover: #1B362F`, `secondary: #55615C`, `background: #F5F1E9`, `surface: #FAF8F3`, `softMint: #DCE9E2`, `foreground: #242D29`, `border: #D5CFC4`).
- **Editorial Imagery:** The new HTML's temporary Google AIDA URLs were intentionally **not** hardcoded; live product/collection/blog images from the backend are used instead to avoid broken links.
- **No `.COM` or backend files modified.**

