const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = path.join(ROOT, 'review-screenshots', 'simpolo-catalogue');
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
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};

function startServer() {
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    let relPath = decodeURIComponent(cleanUrl === '/' ? '/index.html' : cleanUrl);
    const fullPath = path.join(ROOT, relPath);
    if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fullPath).pipe(res);
  });
  return new Promise(resolve => server.listen(PORT, '127.0.0.1', () => resolve(server)));
}

async function run() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const server = await startServer();
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu']
  });

  const results = { checks: [], errors: [] };
  const check = (name, ok, detail = '') => {
    results.checks.push({ name, ok, detail });
    if (!ok) results.errors.push(`${name}: ${detail}`);
    console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ' -> ' + detail : ''}`);
  };

  try {
    const page = await browser.newPage();
    const consoleErrors = [];
    page.on('pageerror', err => consoleErrors.push(err.message));

    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(`http://127.0.0.1:${PORT}/products.html?category=simpolo`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForSelector('.product-item-card', { timeout: 15000 });

    const simpoloCount = await page.$eval('#countSimpolo', el => el.textContent.trim());
    check('Simpolo sidebar badge count', Number(simpoloCount) === 1869, `count=${simpoloCount}`);

    const bannerInfo = await page.evaluate(() => {
      const b = document.getElementById('simpoloShowcaseBanner');
      const logo = b?.querySelector('img');
      return {
        visible: b && !b.hidden,
        logoLoaded: logo && logo.complete && logo.naturalWidth > 0,
        text: b?.innerText || ''
      };
    });
    check('Simpolo showcase banner & official logo', bannerInfo.visible && bannerInfo.logoLoaded, `logoLoaded=${bannerInfo.logoLoaded}`);

    const initialCards = await page.$$eval('.product-item-card', els => els.length);
    check('Initial page batch count', initialCards === 24, `cards=${initialCards}`);

    // Scroll through grid so lazy-loaded images load cleanly
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForFunction(() => {
      const imgs = [...document.querySelectorAll('.product-item-card img')];
      return imgs.length > 0 && imgs.every(img => img.complete && img.naturalWidth > 0);
    }, { timeout: 15000 }).catch(() => {});

    const brokenImgs = await page.evaluate(() => {
      return [...document.querySelectorAll('.product-item-card img')]
        .filter(img => !img.complete || img.naturalWidth === 0)
        .map(img => img.getAttribute('src'));
    });
    check('Zero broken product card images', brokenImgs.length === 0, brokenImgs.join(', '));

    await page.screenshot({ path: path.join(SHOT_DIR, 'simpolo-tiles-desktop.png'), fullPage: false });

    // Test Load More
    await page.click('#btnLoadMore');
    await page.waitForFunction(() => document.querySelectorAll('.product-item-card').length === 48);
    check('Load More pagination (24 -> 48)', true);

    // Test Bathware toggle
    await page.click('[data-stype="bathware"]');
    await page.waitForFunction(() => document.querySelector('#catalogStatus')?.textContent.includes('247'));
    const bathStatus = await page.$eval('#catalogStatus', el => el.textContent.trim());
    check('Simpolo Bathware toggle filter', bathStatus.includes('247'), bathStatus);
    await page.screenshot({ path: path.join(SHOT_DIR, 'simpolo-bathware-desktop.png'), fullPage: false });

    // Test Tiles toggle + Collection filter
    await page.click('[data-stype="tiles"]');
    await page.select('[data-simpolo-facet="collection"]', 'SPECTRA');
    await page.waitForFunction(() => window.location.search.includes('sp_collection=SPECTRA'));
    const spectraStatus = await page.$eval('#catalogStatus', el => el.textContent.trim());
    const searchStr = await page.evaluate(() => window.location.search);
    check('Simpolo Collection filter + URL sync', searchStr.includes('sp_collection=SPECTRA'), spectraStatus);
    await page.screenshot({ path: path.join(SHOT_DIR, 'simpolo-filters-applied.png'), fullPage: false });

    // Test Mobile view
    await page.setViewport({ width: 375, height: 812 });
    await page.screenshot({ path: path.join(SHOT_DIR, 'simpolo-mobile.png'), fullPage: false });

    // Test Tile Product Details + Variant selection + Add to Cart
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(`http://127.0.0.1:${PORT}/product-details.html?id=simpolo-tile-spectra-salt`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.simpolo-variants-box');
    const detailText = await page.$eval('#productDetailsWrapper', el => el.innerText);
    check('Tile details shows Model Code & Collection', detailText.includes('INMATA10294') && detailText.includes('SPECTRA'));
    check('Tile details shows Contact for Price & Check Availability', detailText.includes('Contact for Price') && detailText.includes('Check Availability'));

    const sizeBtns = await page.$$('[data-variant-type="size"] .variant-chip');
    if (sizeBtns.length > 1) await sizeBtns[1].click();
    await page.click('#detailsAddToCartBtn');
    const cartData = await page.evaluate(() => JSON.parse(localStorage.getItem('sahu_cart') || '[]'));
    check('Add to Cart preserves selected variant', cartData.length === 1 && cartData[0].variant?.includes('Size:'), JSON.stringify(cartData[0]));
    await page.screenshot({ path: path.join(SHOT_DIR, 'simpolo-tile-details.png'), fullPage: false });

    // Test Bathware Details + Buy Now -> Checkout Contact for Price
    await page.goto(`http://127.0.0.1:${PORT}/product-details.html?id=simpolo-bath-sandoz`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.simpolo-detail-meta');
    const bathDetailText = await page.$eval('#productDetailsWrapper', el => el.innerText);
    check('Bathware details shows 60004S & Dimensions', bathDetailText.includes('60004S') && bathDetailText.includes('565'));
    await page.screenshot({ path: path.join(SHOT_DIR, 'simpolo-bathware-details.png'), fullPage: false });

    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      page.click('#detailsBuyNowBtn')
    ]);
    const checkoutText = await page.$eval('body', el => el.innerText);
    check('Checkout handles Contact for Price without treating null as 0', !checkoutText.includes('₹ 0') && checkoutText.includes('Sandoz'));
    await page.screenshot({ path: path.join(SHOT_DIR, 'simpolo-checkout-contact-price.png'), fullPage: false });

    // Responsive overflow checks across 10 viewports
    const viewports = [320, 360, 375, 414, 768, 1024, 1280, 1366, 1440, 1920];
    const overflowIssues = [];
    await page.goto(`http://127.0.0.1:${PORT}/products.html?category=simpolo`, { waitUntil: 'networkidle2' });
    for (const w of viewports) {
      await page.setViewport({ width: w, height: 800 });
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (ov > 2) overflowIssues.push(`${w}px:+${ov}px`);
    }
    check('Zero horizontal overflow across 10 viewports', overflowIssues.length === 0, overflowIssues.join(', '));
    check('Zero uncaught page errors', consoleErrors.length === 0, consoleErrors.join('; '));

    console.log('\nSUMMARY:', results.errors.length === 0 ? 'ALL CHECKS PASSED' : `${results.errors.length} FAILURES`);
    if (results.errors.length > 0) process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
