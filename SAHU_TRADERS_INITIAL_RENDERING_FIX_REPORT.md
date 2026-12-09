# SAHU TRADERS — PERMANENT CATEGORY INITIAL RENDERING & NAVIGATION FLASH FIX REPORT

## 1. Confirmed Root Causes
1. **Generic Catalogue Flash Before `products.json` Hydration:**
   - In `products.html`, all 6 category showcase mounts (`#tilesShowcaseMount`, `#cementShowcaseMount`, `#sandShowcaseMount`, `#bricksShowcaseMount`, `#steelShowcaseMount`, `#plumbShowcaseMount`) started `hidden`, while the generic `Product Catalogue & Materials` heading and `.catalog-layout` (`Loading catalogue materials...`, `Categories`, `Product Finder`, `Saved`, `Featured / Default`) were visible in the initial HTML.
   - Because `js/products.js` (`defer`) waited for `fetch('data/products.json')` (~3.5 MB) to download and parse before hiding `.catalog-layout` and mounting the category redesign, the browser painted the generic interface for several hundred milliseconds (or seconds on mobile 4G).
2. **Cross-Document View Transition Ghosting (`css/style.css`):**
   - `css/style.css` (lines 2982–2992) enabled `@view-transition { navigation: auto; }` with `::view-transition-old(root)` / `::view-transition-new(root)` animations, causing previous-page snapshots to crossfade/overlap onto incoming category pages.

---

## 2. Rendering Sequence (Before vs. After)
- **Before:** Navigation → HTML parse → First Paint shows generic `Product Catalogue & Materials` + `Loading catalogue materials...` + previous-page view-transition crossfade → `products.json` downloads → `products.js` hides generic markup and mounts category UI.
- **After:** Navigation (`@view-transition { navigation: none; }`) → Synchronous `<head>` bootstrap reads `?category=` and sets `html[data-catalog-mode]` (critical CSS immediately hides generic `.section-header` and `.catalog-layout`) → Synchronous `js/category-shell.js?v=1` inside `<main>` renders the exact category banner, breadcrumb, category strip, heading, search/filters/sort/grid-list toolbar, and 6 stable `.tile-card-v2` placeholders **before First Paint** → `products.js` atomically hydrates real products once `products.json` resolves (or renders a category-specific Retry card on genuine network failure).

---

## 3. Modified Files (Scoped Only)
- `css/style.css` — Replaced `@view-transition { navigation: auto; }` and root crossfade animations with `@view-transition { navigation: none; }`.
- `js/category-shell.js` — New synchronous category shell renderer for `tiles`, `cement`, `sand`, `aggregate`, `bricks`, `steel`, and `plumbing`.
- `products.html` — Added synchronous `<head>` early category bootstrap + critical CSS hiding rule + `<script src="js/category-shell.js?v=1"></script>`.
- `js/products.js` — Synced `document.documentElement.dataset.catalogMode` on category switches and added category-specific Retry fallback on network error.
- `product-details.html` — Replaced bare `"Loading product details..."` text with a structured skeleton layout.
- `sw.js` — Bumped `STATIC_CACHE` to `sahu-traders-static-v9` so returning visitors receive the updated HTML/CSS/JS while preserving `localStorage`.

---

## 4. Verification & Filmstrip Evidence (`review-screenshots/initial-rendering-fix/`)
- **Before Filmstrip (`before-filmstrip/frame-03.png`):** Reproduced `sawGenericFlash: true` on 4G mobile (`/products.html?category=tiles`).
- **After Filmstrip (`after-filmstrip/tiles-frame-01.png`):** Verified across all 7 category routes (`tiles`, `cement`, `sand`, `aggregate`, `bricks`, `steel`, `plumbing`) on 4G mobile (`390x844`):
  - `sawGenericFlash: false` (all 7)
  - `sawLoadingText: false` (all 7)
  - `sawCategoryShell: true` (all 7)
  - `All Products` (`/products.html`): `hasCatalogMode: false`, `cardCount: 28`
  - `Homepage → Tiles → Back`: `cards: 24`, Back returns cleanly to `/index.html`, `0` page errors.
- **Regression Suite (`scripts/final_verification_suite.js`):** Passed (`Homepage does not load PDF library`, `23-viewport responsive matrix across all 9 pages`, `Zero uncaught JS page errors`).

---

## 5. Remaining Limitations
- **Cross-Browser Coverage:** Automated filmstrip and regression tests ran on headless Chromium (Microsoft Edge via `puppeteer-core`). Physical Android Brave and standalone Firefox/WebKit engines were not tested locally.
