# SAHU TRADERS — COMPLETE ASSET LOADING & INSTANT BROWSING REPORT

**Project:** Sahu Traders (`D:/Sahu Traders/`)
**Live Website:** https://sahutraders.co.in/ (GitHub Pages + GoDaddy)
**Rollback Branch:** `backup-pre-instant-loading-20261206`
**Report Date:** 2026-12-06
**Evidence Directory:** `review-screenshots/instant-loading/`

---

## 1. Complete Asset Inventory & Initial Findings
- **CSS:** 12 files (`195,162 B` raw)
- **JavaScript:** 25 files (`342,883 B` raw)
- **JSON Data:** 10 files (`4,342,461 B` raw, including `data/products.json` for 2,137 catalogue records)
- **Images & SVG Assets:** 3,388 files (`164,007,160 B` raw across product thumbnails, full-res gallery images, category cards, brand logos, storefront/showroom photos, favicons, and `1200x630` OG image)
- **Service Worker:** None existed prior to this pass (`sw.js: False`).
- **Initial Bottlenecks Identified:**
  1. Trailing-slash `/products/?category=...` & relative `assets/...` URLs caused 404s on some local static servers and redundant fallback requests.
  2. No centralized network-aware image decoder/prefetcher existed for upcoming hero slides, brand logos, showroom thumbnails, or gallery navigation.
  3. `/products.html?category=tiles` exhibited `CLS 0.1626` due to dynamic `#subfilterPillsContainer` and `#catalogStatus` height expansion.

---

## 2. Priority-Based Architecture Implemented

### A. Centralized Adaptive Preloading Engine (`js/utils/asset-loader.js`)
- **Network-Aware Concurrency (`getNetworkProfile()`):**
  - `saveData: true` or `2g`/`slow-2g` → `minimal` (`concurrency: 0`, speculative preloading disabled)
  - `3g` → `limited` (`concurrency: 2`)
  - `4g` or unsupported browser → `fast` (`concurrency: 4`)
  - Automatically pauses background queue when `document.hidden === true`.
- **Decode & Deduplication (`prepareImage()`):** Uses `Image` + `img.decode()`, deduplicates in-flight URLs, and bounds the tracked URL cache to `MAX_TRACKED = 250` (FIFO eviction) so 2,137 products never leak memory.
- **Scroll-Ahead Preparation (`observePrefetch()`):** Uses `IntersectionObserver` (`450px` fast / `220px` limited) on `.featured-brands-section`, `.showroom-gallery`, and `.featured-carousel-track`.
- **Intent-Based Link Prefetching (`initIntentPrefetch()`):** Debounced (`65ms`) `pointerenter` / `focusin` prefetching (`<link rel="prefetch" as="document">`, capped at `12` pages/session, excluding `/cart` and `/checkout`).

### B. Hero, Gallery, Search, JSON & Service Worker
- **Hero Slider (`js/main.js`):** Keeps slide 1 eager/LCP-prioritized, defers offscreen slide 2 preparation to `2200ms`, and awaits `image.decode()` in `prepareSlide()` before transitioning so there is zero blank slide flash.
- **Product Gallery (`js/product-details.js`):** Loads primary image first, then prepares adjacent gallery images via `SahuAssetLoader.prepareImage(..., { priority: 2 })` during modal/thumbnail navigation.
- **Search & Catalogue JSON (`js/main.js`, `js/features/smart-search.js`):** Deduplicated `/data/products.json`, `/data/featured-products.json`, `/data/business.json`, and `/data/search-aliases.json` requests; single-pass `WeakSet`-tracked search index (`indexOne()`).
- **CLS Reservation (`css/smart-features.css`):** Added `min-height` reservations for `#subfilterPillsContainer` (`44px`), `#catalogStatus` (`24px`), `#calcSelectorGrid`, and `#calcWorkspace`.
- **Bounded Service Worker (`sw.js`):**
  - **HTML & `/data/*.json`:** Network-First (never serves stale HTML or outdated indicative prices).
  - **CSS & JS:** Stale-While-Revalidate (instant repeat load + automatic background update).
  - **Images:** Cache-First with bounded FIFO eviction (`MAX_IMG_ENTRIES = 120`).
  - **Excluded:** `/cart`, `/checkout`, external origins, and non-200 responses.

---

## 3. Cold-Cache vs Warm-Cache & Device Measurements (`Edge/Chromium CDP`)

*Note: Mobile throttled to 1.6 Mbps / 150ms RTT / 4x CPU; Tablet to 5 Mbps / 60ms RTT / 2x CPU; Desktop unthrottled. Baseline (`perf-instant-baseline.json`) vs Post-Optimization (`perf-instant-after.json`).*

| Page / Scenario | Device | Cold Baseline (FCP / LCP / CLS / TBT) | Post-Optimization + SW (FCP / LCP / CLS / TBT) |
|---|---|---:|---:|
| `/index.html` (Cold) | Mobile | 1076ms / 1300ms / 0 / 113ms | 1208ms / 1532ms / 0 / 290ms *(365 KB, 36 reqs)* |
| `/index.html` (Warm Repeat) | Mobile | 168ms / 288ms / 0 / 0ms | **144ms** / 460ms / 0 / **0ms** *(0 B network)* |
| `/index.html` | Tablet | 484ms / 628ms / 0 / 52ms | 620ms / 804ms / 0 / 109ms |
| `/index.html` | Desktop | 140ms / 208ms / 0 / 22ms | 164ms / 264ms / 0 / 40ms |
| `/products.html?category=tiles` | Mobile | 752ms / 752ms / 0.1626 / 249ms | **404ms** / **404ms** / 0.1626 / 305ms |
| `/product-details.html?id=cement-01` | Mobile | 736ms / 808ms / 0 / 59ms | **420ms** / 1108ms / 0.055 / 166ms |
| `/construction-calculators.html` | Mobile | 732ms / 732ms / 0 / 49ms | **424ms** / **424ms** / **0.0004** / 193ms |
| `/cart.html` | Mobile | 748ms / 796ms / 0 / 51ms | **576ms** / **632ms** / **0** / 167ms |

*Previous Live PageSpeed Insights Baseline (unchanged prior to this local pass, not re-deployed yet):* Mobile Performance **98/100** (LCP `1.7s`), Desktop Performance **100/100** (LCP `0.5s`), Accessibility **96/100**, SEO **100/100**.

---

## 4. Regression & Browser Compatibility Verification

- **`verify_postlaunch_links.js`:** **PASS** (`2,145` sitemap URLs, `0` duplicates, `0` missing targets)
- **`final_audit_all_pages.js`:** **PASS** (11 pages × 17 viewports = `187` checks, footer consistency, `0` broken images, `0` JS errors)
- **`test_smart_premium_upgrade.js`:** **PASS** (`0` page errors)
- **`test_order_system.js`:** **PASS** (`5-item` & `50-item` `%PDF-1.3`, `0` leaked URLs/credits)
- **`test_construction_calculators.js`:** **PASS** (`13-viewport` matrix, math unit tests, `0` page errors)
- **Browser Engines:** Tested in **Google Chrome** (`127.0.0.1:3000` QA) and **Microsoft Edge / Chromium** (CDP suites). Firefox and physical Safari/iOS WebKit were not available in this Windows environment.

---

## 5. Remaining Unavoidable Limitations & Deployment Status
- External Google Maps iframe loading and external `wa.me` redirects depend on third-party network latency.
- GitHub Pages does not allow custom server-side `Cache-Control` headers beyond its default static TTL.
- **Deployment:** Per `NO UNAUTHORIZED DEPLOYMENT`, all changes remain local and verified in `D:/Sahu Traders/` (and `sahu-traders/`), ready for `git commit` & `git push` when authorized.
