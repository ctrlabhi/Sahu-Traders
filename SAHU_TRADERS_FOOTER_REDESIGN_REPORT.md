# Sahu Traders responsive footer redesign

**Reviewed on 1 December 2026**  
**Local preview** [Open the homepage footer](http://127.0.0.1:8888/#site-footer)

The redesigned footer is available on Home, Products, Product Details, Cart, Enquiry, Bulk Enquiry, About and Contact. The work is in the local checkout for owner review.

## Desktop and mobile

The desktop footer follows the reference’s four columns, original dark-background logo, orange outline icons, heading accents, vertical dividers and separate contact cards. The delivery strip spans the content area and names all 38 Bihar districts. A lightweight SVG wave separates the main content from the copyright bar, which includes the sitemap and round WhatsApp and Maps actions.

The tablet layout uses two columns. On phones, the logo is centered above the business description. The highlights use four cards across from 360px and a two-by-two grid at 320px. Quick Links, Our Products and Contact Info start collapsed and use native disclosure controls. The delivery card sits above three full-width, 50px contact buttons. The sitemap appears above the centered copyright.

The footer uses the attached reference’s navy and orange palette, with a deeper green for white WhatsApp text contrast. Its navy background extends edge to edge and uses the site’s existing content margins. Sand and Aggregate appear in one row with separate links because they have distinct catalogue categories. The existing logo artwork and tagline are reused at their original aspect ratio.

## Links and browser verification

Microsoft Edge rendered **144 page and width combinations** at 100% browser zoom, including mobile touch emulation. Screenshots of the footer on all eight pages were reviewed alongside the reference.

| Layout | Widths checked | Result |
| --- | --- | --- |
| Mobile | 320, 360, 375, 390, 393, 414, 430, 480, 600px | Default collapsed sections, readable highlights, stacked actions |
| Tablet | 768, 820px | Two columns with open sections |
| Laptop and desktop | 1024, 1280, 1366, 1440, 1536, 1920, 2560px | Four columns, horizontal delivery strip and copyright bar |

Footer layout checks found no horizontal overflow or clipped controls. Keyboard Enter and Space, tap, focus indicators, responsive accordion transitions and the dynamic IST copyright year passed. All **15 unique local destinations** returned HTTP 200, including the showroom anchor and sitemap. Each materials link loaded its expected category. [Browser verification data](.cache/footer-redesign-verification.json)

The contact actions target the configured business number and verified listing. Click destinations were checked with navigation intercepted, so the verification sent no messages and placed no calls. The supplied Maps short link timed out on redirect in the test environment and is retained as configured. [WhatsApp](https://wa.me/919430047804) · [Google Maps](https://maps.app.goo.gl/UK6SfYcs5dU8xfAy8)

The sitemap is the only published footer site link of its kind. FAQ, buying-guide and legal pages had no approved destinations in the checkout. The reference email had no owner confirmation. Physical phones and standalone Safari were outside this browser run.

## Files modified

| Files | Footer change |
| --- | --- |
| `index.html`, `products.html`, `product-details.html`, `cart.html`, `enquiry.html`, `bulk-enquiry.html`, `about.html`, `contact.html` | Synchronized static footer and scoped stylesheet link |
| `css/footer.css` | Responsive styling, focus states, safe-area spacing and wave |
| `css/style.css`, `css/premium.css` | Removed superseded footer rules |
| `js/main.js` | Footer copyright year and desktop disclosure state |
| `scripts/sync-footer.cjs` | Publishes the canonical homepage markup to the other local static pages |

The footer renders from the page HTML. It uses inline SVG icons and adds one cacheable local stylesheet. To update the shared markup, edit the footer in `index.html` and run `node scripts/sync-footer.cjs`. Run `node scripts/sync-footer.cjs --check` to verify that each page matches.

## Browser screenshots

| Capture | Evidence |
| --- | --- |
| Desktop and laptops | [1920px](review-screenshots/footer-redesign/01-footer-desktop-1920.png) · [1366px](review-screenshots/footer-redesign/02-footer-laptop-1366.png) · [1440px](review-screenshots/footer-redesign/03-footer-laptop-1440.png) |
| Tablet | [768px](review-screenshots/footer-redesign/04-footer-tablet-768.png) |
| Mobile | [390px](review-screenshots/footer-redesign/05-footer-mobile-390.png) · [360px](review-screenshots/footer-redesign/06-footer-mobile-360.png) · [320px](review-screenshots/footer-redesign/07-footer-mobile-320.png) |
| Keyboard interaction | [Expanded mobile accordion](review-screenshots/footer-redesign/08-footer-mobile-expanded-accordion.png) |
| Before and after | [Desktop](review-screenshots/footer-redesign/09-footer-before-after-desktop.png) · [Mobile](review-screenshots/footer-redesign/10-footer-before-after-mobile.png) |
