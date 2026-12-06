# SAHU TRADERS — CLIENT & DEVELOPER HANDOVER GUIDE

**Website:** https://sahutraders.co.in/
**GitHub Repository:** https://github.com/ctrlabhi/Sahu-Traders
**Business Contact:** +91 94300 47804 | Kothia, Samastipur, Bihar - 848122

---

## 1. Updating Products & Prices
1. Open `data/products.json`.
2. Locate the product by `"id"` or `"name"` (preserve existing `"id"` values so saved cart items and URLs keep working).
3. Update `"price"`, `"unit"`, `"specifications"`, or `"description"` (prices are displayed as indicative rates).
4. Regenerate the static SEO pages and sitemap:
   ```powershell
   node scripts/generate_seo_pages.js
   ```

## 2. Adding Product Photographs
1. Save optimized `.webp` or `.jpg` images inside the appropriate `assets/images/...` subfolder using lowercase, hyphenated filenames (GitHub Pages is case-sensitive).
2. Reference the relative path (e.g. `assets/images/simpolo/...`) in `data/products.json`.
3. Re-run `node scripts/generate_seo_pages.js` so static product pages and `og:image` tags pick up the new image.

## 3. Updating Business Details & Promotional Content
- **Business Info:** Edit `data/business.json` (address, phone, hours, Google Maps URL/coordinates).
- **Homepage Banners / Text:** Edit `index.html`, then run `node scripts/sync-footer.cjs` if footer links changed, followed by `node scripts/generate_seo_pages.js` so category/product pages inherit the updated header/footer.

## 4. Build, Verification & GitHub Pages Deployment
1. Run verification before pushing:
   ```powershell
   node scripts/verify_postlaunch_links.js
   node scripts/final_audit_all_pages.js
   node scripts/test_smart_premium_upgrade.js
   node scripts/test_order_system.js
   ```
2. Review `git status` and commit changes to `master` (do not commit `node_modules/`, `review-screenshots/`, or `.cache/`).
3. Push to GitHub `master`; GitHub Pages automatically rebuilds and publishes to `https://sahutraders.co.in/` (`CNAME` file must remain intact).
4. **Rollback:** If needed, revert to the pre-optimization checkpoint branch `backup-pre-postlaunch-20261206`.

## 5. Google Search Console, Business Profile & Analytics
- **Search Console:** Verify domain `sahutraders.co.in` via GoDaddy DNS TXT record and submit `https://sahutraders.co.in/sitemap.xml`.
- **Google Business Profile:** Keep phone (`+91 94300 47804`), hours, address, and `https://sahutraders.co.in/` consistent; collect genuine customer reviews at the showroom.
- **Analytics:** Disabled by default. Only add a GA4 snippet when an owner-approved Measurement ID is configured.

## 6. Domain Renewal & Monthly Maintenance
- **Domain:** Renew `sahutraders.co.in` on GoDaddy before expiry; keep existing A/CNAME DNS records pointing to GitHub Pages unchanged.
- **Monthly Check:** Review Google Search Console indexing/Core Web Vitals, verify WhatsApp/phone links, update seasonal cement/steel indicative prices in `data/products.json`, and run `node scripts/generate_seo_pages.js` before pushing.
