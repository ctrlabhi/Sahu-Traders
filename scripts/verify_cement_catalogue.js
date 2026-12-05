const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = path.join(ROOT, 'review-screenshots', 'cement-catalogue');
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
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fullPath).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fullPath).pipe(res);
  });
  return new Promise(resolve => server.listen(PORT, '127.0.0.1', () => resolve(server)));
}

(async () => {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const server = await startServer();
  const browser = await puppeteer.launch({ executablePath: EDGE_PATH, headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  try {
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/products.html?category=cement`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.cement-product-card');
    const cementCount = await page.$eval('#countCement', el => el.textContent.trim());
    console.log('PASS | Cement count badge:', cementCount);
    await page.screenshot({ path: path.join(SHOT_DIR, '01-cement-catalogue-desktop.png') });

    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: path.join(SHOT_DIR, '02-cement-catalogue-mobile.png') });

    // Brand filter & brand captures
    await page.setViewport({ width: 1366, height: 768 });
    await page.select('[data-cement-facet="brand"]', 'UltraTech');
    await new Promise(r => setTimeout(r, 200));
    await page.screenshot({ path: path.join(SHOT_DIR, '03-brand-filter.png') });
    await page.screenshot({ path: path.join(SHOT_DIR, '05-ultratech-products.png') });

    for (const [brand, file] of [['ACC', '06-acc-products.png'], ['Dalmia', '07-dalmia-products.png'], ['Bangur', '08-bangur-products.png'], ['Nuvoco', '09-nuvoco-products.png']]) {
      await page.select('[data-cement-facet="brand"]', brand);
      await new Promise(r => setTimeout(r, 200));
      await page.screenshot({ path: path.join(SHOT_DIR, file) });
    }
    await page.select('[data-cement-facet="brand"]', '');
    await page.click('[data-sub="PPC Cement"]');
    await new Promise(r => setTimeout(r, 200));
    await page.screenshot({ path: path.join(SHOT_DIR, '04-cement-type-filter.png') });

    // UltraTech Product Details + Add to Cart
    await page.goto(`http://127.0.0.1:${PORT}/product-details.html?id=cement-01`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('#mainGalleryImg');
    const imgOk = await page.$eval('#mainGalleryImg', img => img.complete && img.naturalWidth > 0 && img.src.includes('ultratech-super-50kg'));
    console.log(imgOk ? 'PASS' : 'FAIL', '| UltraTech Super official bag loaded:', imgOk);
    await page.screenshot({ path: path.join(SHOT_DIR, '10-cement-product-details-desktop.png') });
    await page.click('#detailsAddToCartBtn');

    // Also add a Dalmia DSP + a Simpolo Tile for mixed Cart & Checkout
    await page.goto(`http://127.0.0.1:${PORT}/product-details.html?id=cement-03`, { waitUntil: 'networkidle2' });
    await page.click('#detailsAddToCartBtn');
    await page.goto(`http://127.0.0.1:${PORT}/product-details.html?id=tile-01`, { waitUntil: 'networkidle2' });
    await page.click('#detailsAddToCartBtn');

    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.goto(`http://127.0.0.1:${PORT}/product-details.html?id=cement-01`, { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(SHOT_DIR, '11-cement-product-details-mobile.png') });

    // Mixed Cart & Checkout screenshots
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/cart.html`, { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(SHOT_DIR, '12-cement-shopping-cart.png') });
    await page.goto(`http://127.0.0.1:${PORT}/checkout.html`, { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(SHOT_DIR, '13-cement-order-summary-pdf.png') });

    // Responsive overflow checks across 10 viewports
    const widths = [320, 360, 390, 414, 430, 768, 1024, 1366, 1440, 1920];
    const overflows = [];
    for (const p of ['/products.html?category=cement', '/product-details.html?id=cement-01']) {
      await page.goto(`http://127.0.0.1:${PORT}${p}`, { waitUntil: 'networkidle2' });
      for (const w of widths) {
        await page.setViewport({ width: w, height: 800 });
        const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (ov > 2) overflows.push(`${p}@${w}px:+${ov}px`);
      }
    }
    console.log(overflows.length === 0 ? 'PASS' : 'FAIL', '| 10-viewport responsive matrix:', overflows.join(', '));
    console.log(errors.length === 0 ? 'PASS' : 'FAIL', '| Page errors:', errors.join('; '));
    if (!imgOk || overflows.length || errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();
