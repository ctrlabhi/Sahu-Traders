/**
 * SAHU TRADERS - COMPREHENSIVE RESPONSIVE MATRIX AUDITOR (PHASE 11)
 * Tests 8 pages across 16 specified viewports (128 total checks)
 * Checks for:
 * 1. Horizontal overflow (scrollWidth > innerWidth)
 * 2. Console errors
 * 3. Broken images (naturalWidth === 0)
 * 4. Captures screenshots at required viewports + interaction states
 */

const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const chromePath = path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe');
const ROOT = path.resolve(__dirname, '..');
const outputDir = path.join(ROOT, 'review-screenshots', 'mobile-responsive');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const VIEWPORTS = [
  // Small Mobile
  { name: '320px', width: 320, height: 640 },
  { name: '360px', width: 360, height: 740 },
  { name: '375px', width: 375, height: 667 },
  // Standard Mobile
  { name: '390px', width: 390, height: 844 },
  { name: '393px', width: 393, height: 852 },
  { name: '414px', width: 414, height: 896 },
  // Large Mobile
  { name: '430px', width: 430, height: 932 },
  { name: '480px', width: 480, height: 854 },
  // Tablet
  { name: '600px', width: 600, height: 960 },
  { name: '768px', width: 768, height: 1024 },
  { name: '820px', width: 820, height: 1180 },
  { name: '1024px', width: 1024, height: 768 },
  // Desktop
  { name: '1280px', width: 1280, height: 800 },
  { name: '1366px', width: 1366, height: 768 },
  { name: '1440px', width: 1440, height: 900 },
  { name: '1920px', width: 1920, height: 1080 }
];

const PAGES = [
  { name: 'home', file: 'index.html' },
  { name: 'products', file: 'products.html' },
  { name: 'product-details', file: 'product-details.html?id=tile-01' },
  { name: 'cart', file: 'cart.html' },
  { name: 'enquiry', file: 'enquiry.html' },
  { name: 'bulk-enquiry', file: 'bulk-enquiry.html' },
  { name: 'about', file: 'about.html' },
  { name: 'contact', file: 'contact.html' }
];

const SCREENSHOT_WIDTHS = [320, 360, 390, 430, 768, 1024, 1440];

async function run() {
  console.log(`Starting 128-viewport responsive audit (${PAGES.length} pages x ${VIEWPORTS.length} viewports)...`);
  
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', err => consoleErrors.push(err.toString()));

  const results = [];
  let totalChecks = 0;
  let passedChecks = 0;
  let failedChecks = 0;

  for (const pageInfo of PAGES) {
    for (const vp of VIEWPORTS) {
      totalChecks++;
      await page.setViewport({ width: vp.width, height: vp.height });
      const url = `http://127.0.0.1:8888/${pageInfo.file}`;
      
      try {
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
        await new Promise(r => setTimeout(r, 200));

        // Evaluate layout metrics
        const metrics = await page.evaluate(() => {
          const docEl = document.documentElement;
          const body = document.body;
          const scrollWidth = Math.max(docEl.scrollWidth, body.scrollWidth);
          const clientWidth = docEl.clientWidth;
          const hasOverflow = scrollWidth > clientWidth + 1; // 1px threshold for subpixel

          // Broken images
          const images = Array.from(document.querySelectorAll('img'));
          const broken = images.filter(img => img.complete && img.naturalWidth === 0).map(img => img.src);

          return {
            scrollWidth,
            clientWidth,
            hasOverflow,
            brokenImagesCount: broken.length,
            brokenImages: broken
          };
        });

        const isPassed = !metrics.hasOverflow && metrics.brokenImagesCount === 0;
        if (isPassed) passedChecks++;
        else failedChecks++;

        results.push({
          page: pageInfo.name,
          viewport: vp.name,
          width: vp.width,
          height: vp.height,
          hasOverflow: metrics.hasOverflow,
          overflowDiff: metrics.scrollWidth - metrics.clientWidth,
          brokenImagesCount: metrics.brokenImagesCount,
          passed: isPassed
        });

        // Capture review screenshot if width is in SCREENSHOT_WIDTHS
        if (SCREENSHOT_WIDTHS.includes(vp.width)) {
          const shotName = `${pageInfo.name}-${vp.name}.png`;
          const shotPath = path.join(outputDir, shotName);
          await page.screenshot({ path: shotPath, fullPage: false });
        }

      } catch (err) {
        console.error(`Error loading ${pageInfo.name} at ${vp.name}:`, err.message);
        failedChecks++;
        results.push({
          page: pageInfo.name,
          viewport: vp.name,
          passed: false,
          error: err.message
        });
      }
    }
  }

  // --------------------------------------------------------------------------
  // SPECIALIZED INTERACTION SCREENSHOTS (Mobile UI Verification)
  // --------------------------------------------------------------------------
  console.log('\nCapturing specialized mobile interaction screenshots...');
  await page.setViewport({ width: 390, height: 844 });

  // 1. Mobile Navigation Open
  await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
  const menuBtn = await page.$('.mobile-menu-btn');
  if (menuBtn) {
    await menuBtn.click();
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(outputDir, 'mobile-navigation-open.png') });
    console.log('Saved: mobile-navigation-open.png');
  }

  // 2. Mobile Search Suggestions
  await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
  const searchInput = await page.$('.mobile-search-bar .search-input');
  if (searchInput) {
    await searchInput.type('balu');
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(outputDir, 'mobile-search-suggestions.png') });
    console.log('Saved: mobile-search-suggestions.png');
  }

  // 3. Mobile Filters Drawer Open on products.html
  await page.goto('http://127.0.0.1:8888/products.html', { waitUntil: 'networkidle0' });
  const filterBtn = await page.$('#btnFilterDrawerToggle');
  if (filterBtn) {
    await filterBtn.click();
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(outputDir, 'mobile-filters-open.png') });
    console.log('Saved: mobile-filters-open.png');
  }

  // 4. Plumbing Catalogue View
  await page.goto('http://127.0.0.1:8888/products.html?category=plumbing', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outputDir, 'plumbing-catalogue.png') });
  console.log('Saved: plumbing-catalogue.png');

  // 5. Electrical Catalogue View
  await page.goto('http://127.0.0.1:8888/products.html?category=electrical', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outputDir, 'electrical-catalogue.png') });
  console.log('Saved: electrical-catalogue.png');

  // 6. Simpolo Catalogue View
  await page.goto('http://127.0.0.1:8888/products.html?category=simpolo', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outputDir, 'simpolo-catalogue.png') });
  console.log('Saved: simpolo-catalogue.png');

  // 7. Product Details
  await page.goto('http://127.0.0.1:8888/product-details.html?id=plumb-basin-01', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outputDir, 'product-details.png') });
  console.log('Saved: product-details.png');

  // 8. Cart with Multiple Products
  await page.evaluate(() => {
    const testCart = [
      { id: 'tile-01', name: 'Simpolo 600x1200mm Glazed Vitrified Floor Tile', price: 65, unit: 'Sq.Ft', quantity: 500, image: 'assets/images/products/tiles/tile-vitrified-glazed-marble.webp', category: 'Tiles' },
      { id: 'plumb-basin-01', name: 'Ceramic Table Top Oval Wash Basin', price: 2850, unit: 'Piece', quantity: 2, image: 'assets/images/products/plumbing/basins/wash-basin-ceramic-countertop.webp', category: 'Plumbing' },
      { id: 'elec-01', name: '10A 1-Way Modular Piano Switch with Indicator', price: 85, unit: 'Piece', quantity: 20, image: 'assets/images/products/electrical/switches/modular-switch-plate-white.webp', category: 'Electrical' }
    ];
    localStorage.setItem('sahu_cart', JSON.stringify(testCart));
  });
  await page.goto('http://127.0.0.1:8888/cart.html', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outputDir, 'cart-multiple-items.png') });
  console.log('Saved: cart-multiple-items.png');

  // 9. Bulk Enquiry Form
  await page.goto('http://127.0.0.1:8888/bulk-enquiry.html', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outputDir, 'bulk-enquiry-form.png') });
  console.log('Saved: bulk-enquiry-form.png');

  // 10. Mobile Landscape Layout (844 x 390)
  await page.setViewport({ width: 844, height: 390 });
  await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outputDir, 'mobile-landscape.png') });
  console.log('Saved: mobile-landscape.png');

  await browser.close();

  const auditReport = {
    timestamp: new Date().toISOString(),
    totalChecks,
    passedChecks,
    failedChecks,
    consoleErrorsCount: consoleErrors.length,
    consoleErrors,
    results
  };

  fs.writeFileSync(path.join(outputDir, 'responsive-audit-report.json'), JSON.stringify(auditReport, null, 2));

  console.log('\n==================================================');
  console.log(`TOTAL VIEWPORT CHECKS: ${totalChecks}`);
  console.log(`PASSED: ${passedChecks}`);
  console.log(`FAILED: ${failedChecks}`);
  console.log(`CONSOLE ERRORS: ${consoleErrors.length}`);
  console.log('==================================================');
}

run().catch(err => {
  console.error('Audit run failed:', err);
  process.exit(1);
});
