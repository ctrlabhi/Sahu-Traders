# Sahu Traders – Homepage Hero Section Redesign Report

**Website:** https://www.sahutraders.co.in  
**Local Preview URL:** http://127.0.0.1:8890/  
**Scope:** Homepage Hero Section (`.hero-slider-section`) only — header, logo, search bar, navigation menu, cart, enquiry, Shop by Category, Featured Products, Trusted Brands, product pages, and footer remain untouched.

---

## 1. Slide & Asset Preservation

- **Total Hero Slides Before Redesign:** `6`
- **Total Hero Slides After Redesign:** `6`
- **Preserved Slides, Images, Content & CTAs:**
  1. **Slide 1 — Storefront:** `assets/images/shop/optimized/sahu-traders-storefront-*.avif` / `.webp`, **Build Your Dream with / Sahu Traders**, 4 feature highlights (`Trusted Quality`, `Timely Delivery`, `Best Prices`, `Bulk Supply`), CTAs (`Enquire Now -> /enquiry`, `Visit Our Showroom -> #showroom-visit`).
  2. **Slide 2 — Reception:** `assets/images/shop/optimized/showroom-reception-1-*.webp`, **Build Your Dream with / Sahu Traders**, CTAs (`Enquire Now`, `Visit Our Showroom`).
  3. **Slide 3 — Seating Area:** `assets/images/shop/optimized/showroom-reception-2-*.webp`, **Build Your Dream with / Sahu Traders**, CTAs (`Enquire Now`, `Visit Our Showroom`).
  4. **Slide 4 — Premium Tiles:** `assets/images/banners/hero-slide-2.webp`, **Exclusive Living Spaces / Premium Tiles**, 3 features (`Italian Marble Look`, `Stain Resistant`, `Direct Showroom Rates`), CTA (`Explore Tiles -> /products.html?category=tiles`).
  5. **Slide 5 — Cement & Aggregates:** `assets/images/banners/hero-slide-3.webp`, **Direct Factory Supply / Cement & Aggregates**, 3 features (`Site Dump Delivery`, `100% Genuine Branded`, `Transparent Measurement`), CTA (`Order Bulk Site Supply -> /bulk-enquiry`).
  6. **Slide 6 — Bathroom & Sanitary:** `assets/images/shop/optimized/premium-bathroom-display*.webp`, **Modern Bath Spaces / Bathroom & Sanitary**, 2 features (`Simpolo & Branded Fittings`, `Complete Bath Sets`), CTA (`Explore Sanitaryware -> /products.html?category=plumbing`).

---

## 2. Files Modified

- `index.html` — Added `.slider-control-btn.prev` and `.slider-control-btn.next` controls inside `.hero-slider-section`; preserved all 6 slides and existing content.
- `css/style.css` — Redesigned `.hero-slider-section`, `.hero-inner`, `.hero-content-panel`, `.hero-features` (orange icon stacked above label with vertical dividers), `.hero-cta-btn` / `.hero-cta-secondary`, diagonal orange-gold seam on `.hero-showcase-panel`, bottom orange curved accent, and slider controls.
- `css/responsive.css` — Added image-first stacked layout below `900px` (portrait tablets & mobile) and landscape tablet sizing (`900px–1023px`), with `.slider-control-btn` hidden below `768px`.
- `css/premium.css` — Aligned hero overrides with the new full-bleed `44% / 56%` desktop layout, fixed responsive hero height (`clamp(370px, 31vw, 430px)`), crisp `0.45s` slide fade, stacked feature dividers, and `< 900px` orange-bordered image-first mobile/tablet card framing.
- `js/main.js` — Added `warmUpcoming(current)` in `initHeroSlider()` to preload & decode the next slide immediately and warm remaining slides via `requestIdleCallback` without duplicate downloads, while retaining `4500ms` auto-advance, pause/play, dots, keyboard arrows, and touch swipe.

---

## 3. Image Loading & Performance Optimization

- Slide 1 retains `<link rel="preload" as="image" type="image/avif">` with `fetchpriority="high"`.
- `initHeroSlider()` decodes the upcoming slide in advance (`prepareSlide(nextIdx)`) and warms remaining slides sequentially in idle time so slide switches never render blank frames.
- `show(target)` waits for `prepareSlide(target)` before toggling `.active`, preventing image flicker or blank transitions.

---

## 4. Responsive & Slide Verification (`test-sahu-hero.cjs`, Edge)

- **Viewports Tested (`13/13` passed, `0` console errors, `0` horizontal overflow):**
  - Mobile (`image-first` stacked): `320px`, `360px`, `375px`, `390px`, `412px`, `480px`
  - Portrait Tablet (`image-first` stacked): `768px`, `820px`
  - Landscape Tablet & Desktop (`2-column` side-by-side): `1024px`, `1280px`, `1366px`, `1440px`, `1920px`
- **All 6 Slides Tested on Desktop (`1366px`) & Mobile (`390px`):** `complete: true`, `naturalWidth > 0`, `overflowX: false`, pause/play toggle verified.

---

## 5. Screenshots (`review-screenshots/hero-redesign/`)

- Mobile (`390px`): `review-screenshots/hero-redesign/hero-390.png`
- Tablet (`768px`): `review-screenshots/hero-redesign/hero-768.png`
- Laptop (`1366px`): `review-screenshots/hero-redesign/hero-1366.png`
- All 6 Redesigned Slides (`1366px`): `review-screenshots/hero-redesign/slide-1-desktop.png` through `review-screenshots/hero-redesign/slide-6-desktop.png`

---

## 6. Remaining Issues

- Changes remain uncommitted locally in `d:\Sahu Traders` and have not been committed, pushed, or deployed pending your review.

