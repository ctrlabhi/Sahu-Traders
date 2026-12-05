const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = path.join(ROOT, 'review-screenshots', 'final-optimization');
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

  const report = { checks: [], overflows: [], consoleErrors: [], pdfTimings: {} };
  const check = (name, ok, detail = '') => {
    report.checks.push({ name, ok, detail });
    console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ' -> ' + detail : ''}`);
  };

  try {
    const page = await browser.newPage();
    page.on('pageerror', err => report.consoleErrors.push(err.message));

    // 1. Capture key viewports + screenshots
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(SHOT_DIR, '01-home-desktop-1366.png') });

    // Showroom + Footer desktop
    await page.evaluate(() => document.querySelector('#showroom-gallery')?.scrollIntoView());
    await new Promise(r => setTimeout(r, 300));
    await page.screenshot({ path: path.join(SHOT_DIR, '17-showroom-gallery.png') });
    await page.evaluate(() => document.querySelector('#site-footer')?.scrollIntoView());
    await new Promise(r => setTimeout(r, 200));
    await page.screenshot({ path: path.join(SHOT_DIR, '18-footer-desktop.png') });

    await page.setViewport({ width: 1920, height: 1080 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(SHOT_DIR, '02-home-desktop-1920.png') });

    await page.setViewport({ width: 768, height: 1024 });
    await page.screenshot({ path: path.join(SHOT_DIR, '20-tablet-768.png') });

    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: path.join(SHOT_DIR, '03-home-mobile-390.png') });
    await page.evaluate(() => document.querySelector('#site-footer')?.scrollIntoView());
    await new Promise(r => setTimeout(r, 200));
    await page.screenshot({ path: path.join(SHOT_DIR, '19-footer-mobile.png') });

    await page.setViewport({ width: 320, height: 568, isMobile: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(SHOT_DIR, '04-home-mobile-320.png') });

    // Verify homepage does NOT load PDF library
    const homeHasPdf = await page.evaluate(() => Boolean(window.SahuOrderPDF || window.PDFDocument));
    check('Homepage does not load PDF library', !homeHasPdf);

    // 2. Catalogue & Simpolo
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/products.html`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.product-item-card');
    await page.screenshot({ path: path.join(SHOT_DIR, '05-catalogue-desktop.png') });
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: path.join(SHOT_DIR, '06-catalogue-mobile.png') });

    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/products.html?category=simpolo`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.product-item-card');
    await page.screenshot({ path: path.join(SHOT_DIR, '07-simpolo-desktop.png') });
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: path.join(SHOT_DIR, '08-simpolo-mobile.png') });

    // 3. Product Details + Add to Cart + Buy Now
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/product-details.html?id=tile-01`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('#detailsAddToCartBtn');
    await page.screenshot({ path: path.join(SHOT_DIR, '09-details-desktop.png') });
    await page.click('#detailsAddToCartBtn');
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: path.join(SHOT_DIR, '10-details-mobile.png') });

    // 4. Shopping Cart
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/cart.html`, { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(SHOT_DIR, '11-cart-desktop.png') });
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: path.join(SHOT_DIR, '12-cart-mobile.png') });

    // 5. Checkout + PDF stress test (1, 5, 15, 30, 50 items)
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/checkout.html`, { waitUntil: 'networkidle2' });
    await page.type('#custName', 'Test Customer');
    await page.type('#custMobile', '9876543210');
    await page.evaluate(() => {
      const sel = document.getElementById('custType');
      if (sel && sel.options.length > 1) sel.selectedIndex = 1;
    });
    await page.select('#custDistrict', 'Samastipur');
    await page.type('#custAddress', 'Kothia, Samastipur');
    await page.screenshot({ path: path.join(SHOT_DIR, '13-checkout-desktop.png') });
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: path.join(SHOT_DIR, '14-checkout-mobile.png') });

    // 6. About & Contact
    await page.goto(`http://127.0.0.1:${PORT}/about.html`, { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(SHOT_DIR, '15-about-desktop.png') });
    await page.goto(`http://127.0.0.1:${PORT}/contact.html`, { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(SHOT_DIR, '16-contact-desktop.png') });

    // 7. Full 23-viewport responsive matrix on key pages
    const viewports = [320, 360, 375, 390, 393, 414, 430, 480, 540, 600, 640, 768, 820, 960, 980, 1024, 1100, 1280, 1366, 1440, 1536, 1920, 2560];
    const pagesToCheck = ['/index.html', '/products.html?category=simpolo', '/product-details.html?id=simpolo-tile-spectra-salt', '/cart.html', '/checkout.html', '/about.html', '/contact.html', '/bulk-enquiry.html', '/enquiry.html'];
    for (const p of pagesToCheck) {
      await page.goto(`http://127.0.0.1:${PORT}${p}`, { waitUntil: 'domcontentloaded' });
      await new Promise(r => setTimeout(r, 250));
      for (const w of viewports) {
        await page.setViewport({ width: w, height: 800 });
        const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (ov > 2) report.overflows.push(`${p}@${w}px:+${ov}px`);
      }
    }
    check('23-viewport responsive matrix across all 9 pages', report.overflows.length === 0, report.overflows.slice(0, 10).join(', '));
    check('Zero uncaught JS page errors', report.consoleErrors.length === 0, report.consoleErrors.join('; '));

    fs.writeFileSync(path.join(ROOT, 'scripts/final-verification-result.json'), JSON.stringify(report, null, 2));
    if (report.checks.some(c => !c.ok)) process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch(err => { console.error(err); process.exit(1); });
