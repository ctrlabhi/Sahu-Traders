# Sahu Traders V2.0 premium UI refinement

**Review date** 1 December 2026, India Standard Time  
**Local preview** [http://127.0.0.1:8888/](http://127.0.0.1:8888/)  
**Baseline Git checkpoint** `cb6ab49bf796c2a75ed3d77471399a243d693565` on `master`, with a clean tracked working tree before the refinement. A Git archive is available at [.cache/pre-premium-ui-cb6ab49.zip](.cache/pre-premium-ui-cb6ab49.zip).

The work is in the local frontend checkout. The repository and Netlify deployment received no push or publication. To restart the local preview, run `node scripts/server.js` from the project folder with Node.js available.

## Baseline and scope

Inspected all eight public page templates, their shared and page-specific styles, runtime scripts, catalogue data, product imagery, and eight original showroom photographs. The reference crops in the checkout and the supplied screenshots guided the navy-and-orange layout, diagonal hero, category row, promotional pair, gallery and three-panel location section. The supplied screenshots were at 25% browser zoom. The browser audit at 100% confirmed layout issues on narrow screens, while the wide margins visible at 25% were a consequence of the reduced zoom.

The deployed home, clean Tiles route, and all eight public HTML routes responded successfully. Before the changes, all three deployed stylesheets, all five runtime JavaScript files, and the product JSON matched the checkout byte for byte. The deployed HTML differed because Netlify adds hosting markup and rewrites internal links to extensionless URLs. The before screenshots use the clean local checkpoint at 100% zoom. [Public storefront](https://sahutraders.netlify.app/) · [Public Tiles catalogue](https://sahutraders.netlify.app/products?category=tiles)

## Page-by-page changes

| Page | Before | After |
| --- | --- | --- |
| Home | Phone CSS hid the storefront image. Featured card seed values could disagree with the catalogue. The gallery action claimed eight photos but opened six. | Storefront opens the slideshow at every width, with readable signage and both enquiry actions. Added swipe, arrow keys, pagination and a pause control. Featured cards use catalogue data, link to details, and show live subtotals. All eight images open in the viewer. |
| Catalogue | Dense controls, clipped product names, small steppers and narrow spacing made phone browsing harder. | Responsive desktop sidebar and mobile category drawer, clearer counts and subcategory pills, consistent prices and buttons, five-digit quantity controls, contained images and expandable results. Category, subcategory and sort state are reflected in the URL. |
| Product details | The description and specifications extended one side of the detail panel, and gallery thumbnails were mouse-only. | Large gallery and stacked phone layout, keyboard-operable thumbnails when multiple images exist, readable quantity and price controls, specifications below the enquiry block, and related products that use the same catalogue card component. |
| Enquiry cart | Small stepper targets, source-price labels that wrapped awkwardly and uneven mobile card spacing. | Compact product cards on phones, larger controls, aligned totals, live cart badge and accessible labels. Cart quantities, catalogue IDs and saved enquiry fields continue to work with local storage. |
| General enquiry | Compact input styling and lower-contrast actions. | Larger fields and clear WhatsApp actions, with the existing price and delivery-quote flows and inline address/PIN feedback. |
| Bulk enquiry | Dense material checkboxes and a single generic validation alert. | Larger selection targets, mobile keyboard hints, native field validation, an inline material selection message, and all 38 Bihar districts. |
| About | Business profile and gallery were separate from the primary storefront photo and directions. | Original storefront is part of the introduction. Directions and contact are adjacent, the proprietor profile wraps on narrow screens, and all eight photographs remain available. |
| Contact | Map and showroom panels could feel imbalanced and the live status was hard to read on a light background. | Balanced panels with the original storefront, higher-contrast live status, accessible call and WhatsApp actions, and the existing map in a usable frame. |

Shared refinements include a fluid container, consistent spacing and controls, sharper search presentation, a focus-managed mobile drawer, and keyboard-accessible desktop submenus for tiles and aggregates. Smaller screens retain the location in the top bar and show the full address, time, hours, delivery coverage and proprietor details in the drawer. The footer uses an inverse logo and retains direct business contact links. Placeholder social links and legal labels that redirected to Contact were removed.

## Promotions and imagery

- The two previous promotional raster images measured 624×144 and 628×144. Both banners now use HTML headings and links, responsive image sources and consistent panel heights. The generic yellow cement banner uses purpose-made, unbranded illustrative cement sacks. The navy Simpolo banner shows the original tile showroom photo.
- Replaced the third-party branded cement-bag photo with an unbranded illustrative crop labelled as representative. Replaced five mismatched basin and toilet images with representative crops from the original Sahu Traders showroom photos.
- The 65 records with visibly mismatched asset assignments now show a neutral **Model photo unavailable** state. Existing tile patterns are labelled **Illustrative tile sample** and other generic photography is labelled **Representative image**. Catalogue IDs, names, prices, quantities, specifications, categories and related filtering are preserved.
- The homepage brand strip shows Simpolo and UltraTech, both recorded as confirmed in the catalogue. Their display makes no partnership claim. The original storefront artwork and all eight showroom photos remain intact.

## Responsive and functional verification

| Coverage | Browser and viewport |
| --- | --- |
| Portrait phone widths | 320, 360, 375, 390, 393, 414, 430 and 480 CSS pixels |
| Tablet widths | 600, 768, 820 and 1024 CSS pixels |
| Laptop and desktop widths | 1280, 1366, 1440, 1536, 1920 and 2560 CSS pixels |
| Landscape touch | 640×390 and 844×390 CSS pixels |

The matrix covers eight page templates across 18 widths and two landscape viewports for **160 browser renders**. Microsoft Edge ran at a page scale of 1, with touch emulation enabled for the phone and tablet checks. The final matrix found zero document-width overflow, zero broken visible local images and zero storefront-origin console errors. All 59 distinct catalogue image assets decoded successfully. Actual desktop, tablet and mobile screenshots were also reviewed visually. Physical Android and iOS devices were outside this run.

The catalogue checks cover **261 records, 10 category views and 74 subcategory routes**. Functional checks exercise the default storefront, manual slide controls and swipe, reduced motion, mobile drawer focus, keyboard search suggestions, category changes, sort restoration, Load More, showroom tabs, five-digit quantities, subtotals, cart persistence, removals, general and bulk enquiry validation, and showroom lightbox navigation, swipe, zoom and focus return. WhatsApp payloads were intercepted locally to verify their content without sending messages.

The exact map coordinates **25.8500502, 85.6126489** were preserved. A network-enabled Edge run rendered the embedded maps on Home and Contact at 1920px and 390px. In the restricted run, the offline map message appeared. The existing shortened directions and reviews URL was retained. Its redirect timed out in the network-enabled test environment. [Existing Google Maps listing link](https://maps.app.goo.gl/UK6SfYcs5dU8xfAy8)

[Matrix and flow results](review-screenshots/premium-ui-refinement/verification.json) · [Map checks](review-screenshots/premium-ui-refinement/connected-maps.json) · [Browser test script](scripts/verify_premium_ui.cjs)

## Performance

Homepage measurements use three cache-disabled local Edge runs per viewport. Resource size is the sum of decoded response bodies observed at the measurement point. Timings vary with local renderer scheduling and do not represent a field Core Web Vitals measurement.

| Viewport | Observed resources | Median first contentful paint | Median load event |
| --- | --- | --- | --- |
| 390px | 946 → 873 KiB, down 7.7% | 60 → 60 ms | 67 → 60 ms |
| 1920px | 1,247 → 1,093 KiB, down 12.3% | 80 → 156 ms | 55 → 99 ms |

The local desktop paint and load measurements increased in this sample despite the lower resource size. Mobile first paint held steady.

[Before measurements](review-screenshots/premium-ui-refinement/before/performance.json) · [After measurements](review-screenshots/premium-ui-refinement/after/performance.json)

## Screenshot evidence

The files in [after](review-screenshots/premium-ui-refinement/after/) include 1920px and 390px full-page screenshots, plus 1366px, 768px and 360px screenshots for each of the eight page templates. The [before captures](review-screenshots/premium-ui-refinement/before/) cover the same pages at 1920px and 390px. Component captures are in their own [folder](review-screenshots/premium-ui-refinement/components/).

| Comparison | Before and after |
| --- | --- |
| Homepage | [Desktop](review-screenshots/premium-ui-refinement/comparisons/home-desktop.png) · [Mobile](review-screenshots/premium-ui-refinement/comparisons/home-mobile.png) |
| Promotions | [Cement and Simpolo banners](review-screenshots/premium-ui-refinement/comparisons/promotions.png) |
| Catalogue | [Desktop](review-screenshots/premium-ui-refinement/comparisons/catalogue-desktop.png) · [Mobile](review-screenshots/premium-ui-refinement/comparisons/catalogue-mobile.png) |
| Details and cart | [Product details](review-screenshots/premium-ui-refinement/comparisons/product-details.png) · [Multi-item cart](review-screenshots/premium-ui-refinement/comparisons/enquiry-cart.png) |
| Business pages | [About](review-screenshots/premium-ui-refinement/comparisons/about.png) · [Contact](review-screenshots/premium-ui-refinement/comparisons/contact.png) |
| Footer | [Desktop](review-screenshots/premium-ui-refinement/comparisons/footer.png) |

[Hero](review-screenshots/premium-ui-refinement/components/home-hero-390.png) · [Cement banner](review-screenshots/premium-ui-refinement/components/cement-banner-1920.png) · [Simpolo banner](review-screenshots/premium-ui-refinement/components/simpolo-banner-1920.png) · [Featured carousel](review-screenshots/premium-ui-refinement/components/featured-carousel-1920.png)

[Mobile navigation](review-screenshots/premium-ui-refinement/components/mobile-navigation.png) · [Mobile search](review-screenshots/premium-ui-refinement/components/mobile-search.png) · [Mobile categories](review-screenshots/premium-ui-refinement/components/mobile-categories.png) · [Showroom lightbox](review-screenshots/premium-ui-refinement/components/showroom-lightbox.png)

[Home map](review-screenshots/premium-ui-refinement/components/home-google-maps-connected-1920.png) · [Contact map](review-screenshots/premium-ui-refinement/components/contact-google-maps-connected-1920.png)

The cart comparison uses three products in each version. The after cart includes larger quantities to show the five-digit control case. Full-page screenshots captured in the restricted browser show the map fallback, while the connected map captures show Google’s tiles.

## Remaining limitations

Exact model photography is still unavailable for parts of the catalogue. The retained tile illustrations communicate surface style, while the showroom photos communicate the product type and display context. Confirm the finish, packaging and specifications for a specific model through the enquiry flow. The directions redirect and physical-device browser behavior remain unverified.
