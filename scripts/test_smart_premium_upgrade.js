const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const puppeteer = require('puppeteer-core');
const ss = require('../js/features/smart-search.js');

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = path.join(ROOT, 'review-screenshots', 'smart-premium-upgrade');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 8899;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

function startServer() {
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    let relPath = decodeURIComponent(cleanUrl === '/' ? '/index.html' : cleanUrl);
    const fullPath = path.join(ROOT, relPath);
    if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(path.join(ROOT, '404.html')));
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fullPath).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fullPath).pipe(res);
  });
  return new Promise(resolve => server.listen(PORT, '127.0.0.1', () => resolve(server)));
}

function runSearchUnitTests() {
  console.log('=== 1. SMART SEARCH & ALIAS UNIT TESTS ===');
  const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/products.json'), 'utf8'));
  ss.prepareIndex(products);

  assert(ss.searchProducts(products, 'Simpolo').length > 1000, 'Simpolo search');
  assert(ss.searchProducts(products, '600x600').length > 0, 'Dimension 600x600 search');
  assert(ss.searchProducts(products, 'balu').length > 0, 'Hinglish alias balu -> Sand');
  assert(ss.searchProducts(products, 'gitti').length > 0, 'Hinglish alias gitti -> Aggregate');
  assert(ss.searchProducts(products, '12mm sariya').length > 0, 'Mixed alias 12mm sariya -> Steel');
  assert(ss.searchProducts(products, 'बालू').length > 0, 'Hindi alias बालू -> Sand');

  assert.strictEqual(ss.suggestCorrection('Ciment'), 'Cement');
  assert.strictEqual(ss.suggestCorrection('Tiels'), 'Tiles');
  assert.strictEqual(ss.suggestCorrection('Simpoloe'), 'Simpolo');
  console.log('PASS | Smart search scoring, Hindi/Hinglish aliases, and fuzzy spelling corrections verified');
}

(async () => {
  runSearchUnitTests();
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const server = await startServer();
  const browser = await puppeteer.launch({ executablePath: EDGE_PATH, headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  try {
    // 1. Desktop & Mobile Homepage + Autocomplete
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(SHOT_DIR, '29-desktop-homepage-full.png') });

    await page.click('.header-search .search-input');
    await page.type('.header-search .search-input', 'cement');
    await page.waitForSelector('.search-results-dropdown.active .search-suggestion-item', { timeout: 10000 });
    await page.screenshot({ path: path.join(SHOT_DIR, '01-smart-search-desktop.png') });
    await page.screenshot({ path: path.join(SHOT_DIR, '03-search-autocomplete.png') });

    // Trigger Feedback Modal & Toast
    await page.evaluate(() => window.SahuPolish.openFeedbackModal());
    await new Promise(r => setTimeout(r, 150));
    await page.screenshot({ path: path.join(SHOT_DIR, '27-feedback-feature.png') });
    await page.click('#sahuFeedbackModal [data-close]');

    await page.evaluate(() => showToast('Product added to enquiry cart.'));
    await new Promise(r => setTimeout(r, 150));
    await page.screenshot({ path: path.join(SHOT_DIR, '22-toast-notifications.png') });

    // Mobile homepage + search
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: path.join(SHOT_DIR, '28-mobile-homepage-full.png') });
    await page.click('.mobile-search-bar .search-input');
    await page.type('.mobile-search-bar .search-input', 'balu');
    await page.waitForSelector('.mobile-search-bar .search-results-dropdown.active', { timeout: 10000 });
    await page.screenshot({ path: path.join(SHOT_DIR, '02-smart-search-mobile.png') });

    // 2. Catalogue: Spelling suggestion, Hindi search, Empty search, Finder, Saved Shortlist
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/products.html?search=Ciment`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('#didYouMeanBar:not([hidden])');
    await page.screenshot({ path: path.join(SHOT_DIR, '04-spelling-suggestions.png') });

    await page.goto(`http://127.0.0.1:${PORT}/products.html?search=balu`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.product-item-card');
    await page.screenshot({ path: path.join(SHOT_DIR, '05-hindi-search.png') });

    await page.goto(`http://127.0.0.1:${PORT}/products.html?search=xyznonexistent999`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('#emptyClearBtn');
    await page.screenshot({ path: path.join(SHOT_DIR, '06-no-search-results.png') });

    await page.goto(`http://127.0.0.1:${PORT}/products.html`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.product-item-card');
    await page.screenshot({ path: path.join(SHOT_DIR, '31-desktop-catalogue-full.png') });

    // Open Guided Product Finder
    await page.click('#btnOpenFinder');
    await page.waitForSelector('#sahuFinderModal[open]');
    await page.screenshot({ path: path.join(SHOT_DIR, '07-smart-product-finder.png') });
    await page.click('#sahuFinderModal [data-close]');

    // Save a product & open Shortlist modal
    await page.click('.btn-save-product');
    await page.click('#btnOpenShortlist');
    await page.waitForSelector('#sahuShortlistModal[open]');
    await page.screenshot({ path: path.join(SHOT_DIR, '12-saved-products.png') });
    await page.screenshot({ path: path.join(SHOT_DIR, '13-shareable-shortlist.png') });
    await page.click('#sahuShortlistModal [data-close]');

    // 3. Product Details: Suggested Together, Recently Viewed, Offline Bar
    await page.goto(`http://127.0.0.1:${PORT}/product-details.html?id=tile-01`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('#suggestedTogetherSection');
    await page.evaluate(() => document.querySelector('#suggestedTogetherSection')?.scrollIntoView());
    await new Promise(r => setTimeout(r, 200));
    await page.screenshot({ path: path.join(SHOT_DIR, '10-suggested-products-together.png') });

    await page.goto(`http://127.0.0.1:${PORT}/product-details.html?id=cement-01`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('#detailsRecentlyViewed:not([hidden])');
    await page.evaluate(() => document.querySelector('#detailsRecentlyViewed')?.scrollIntoView());
    await new Promise(r => setTimeout(r, 200));
    await page.screenshot({ path: path.join(SHOT_DIR, '11-recently-viewed.png') });

    // Simulate offline notification
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await page.waitForSelector('#sahuOfflineBar:not([hidden])');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(SHOT_DIR, '24-offline-notification.png') });
    await page.evaluate(() => window.dispatchEvent(new Event('online')));

    // 4. Empty Cart & 404 Page & Footer
    await page.goto(`http://127.0.0.1:${PORT}/cart.html`, { waitUntil: 'networkidle2' });
    await page.evaluate(() => localStorage.removeItem('sahu_cart'));
    await page.reload({ waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(SHOT_DIR, '23-empty-enquiry-cart.png') });

    await page.goto(`http://127.0.0.1:${PORT}/nonexistent-route-test`, { waitUntil: 'networkidle2' });
    const h1Text = await page.$eval('h1', el => el.textContent);
    assert(h1Text.includes('Under Construction'));
    await page.screenshot({ path: path.join(SHOT_DIR, '17-custom-404-page.png') });

    await page.evaluate(() => document.querySelector('#site-footer')?.scrollIntoView());
    await page.screenshot({ path: path.join(SHOT_DIR, '33-desktop-footer.png') });
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.evaluate(() => document.querySelector('#site-footer')?.scrollIntoView());
    await page.screenshot({ path: path.join(SHOT_DIR, '32-mobile-footer.png') });

    // 5. 17-viewport responsive matrix across key pages
    const widths = [320, 360, 375, 390, 414, 430, 600, 768, 820, 960, 980, 1024, 1280, 1366, 1440, 1920, 2560];
    const overflows = [];
    for (const p of ['/index.html', '/products.html', '/product-details.html?id=tile-01', '/404.html', '/construction-calculators.html']) {
      await page.goto(`http://127.0.0.1:${PORT}${p}`, { waitUntil: 'networkidle2' });
      for (const w of widths) {
        await page.setViewport({ width: w, height: 800 });
        const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (ov > 2) overflows.push(`${p}@${w}px:+${ov}px`);
      }
    }
    console.log(overflows.length === 0 ? 'PASS' : 'FAIL', '| 17-viewport responsive matrix:', overflows.join(', '));
    console.log(errors.length === 0 ? 'PASS' : 'FAIL', '| Page errors:', errors.join('; '));
    if (overflows.length || errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();
