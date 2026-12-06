const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = path.join(ROOT, 'review-screenshots', 'smart-premium-final-audit');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 8899;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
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
  return new Promise(r => server.listen(PORT, '127.0.0.1', () => r(server)));
}

(async () => {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const server = await startServer();
  const browser = await puppeteer.launch({ executablePath: EDGE_PATH, headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => { errors.push(e.message); console.log('PAGEERR:', e.message); });

  const ALL_PAGES = [
    '/index.html',
    '/products.html',
    '/product-details.html?id=simpolo-tile-spectra-salt',
    '/cart.html',
    '/checkout.html',
    '/construction-calculators.html',
    '/about.html',
    '/contact.html',
    '/bulk-enquiry.html',
    '/enquiry.html',
    '/404.html'
  ];
  const VIEWPORTS = [320, 360, 375, 390, 414, 430, 600, 768, 820, 960, 980, 1024, 1280, 1366, 1440, 1920, 2560];
  const overflows = [];
  const brokenImages = [];
  const footerIssues = [];

  try {
    // 1. Test Search History Pause/Enable + Copy Business Address/Contact on Homepage
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle2' });
    await page.focus('.header-search .search-input');
    await page.waitForSelector('.header-search [data-toggle-history]', { timeout: 8000 });
    await page.evaluate(() => document.querySelector('.header-search [data-toggle-history]').click());
    const pausedTxt = await page.$eval('.header-search .search-group-label', el => el.textContent);
    assert(pausedTxt.includes('Paused'), 'Search history pause toggle should update state');
    await page.evaluate(() => document.querySelector('.header-search [data-toggle-history]').click());
    await page.screenshot({ path: path.join(SHOT_DIR, '01-search-history-toggle.png') });

    const hasCopyBiz = await page.evaluate(() => Boolean(document.getElementById('btnCopyBizAddress') || document.getElementById('btnCopyBizPhone')));
    assert(!hasCopyBiz, 'Copy Business Address and Copy Contact buttons should be removed');
    await page.evaluate(() => document.querySelector('.visit-contact')?.scrollIntoView());
    await page.screenshot({ path: path.join(SHOT_DIR, '02-copy-business-info.png') });

    // 2. Test Full-Screen Product Image Viewer + Enquiry Preview on Product Details
    await page.goto(`http://127.0.0.1:${PORT}/product-details.html?id=simpolo-tile-spectra-salt`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.cement-zoom-trigger');
    await page.click('.cement-zoom-trigger');
    await page.waitForSelector('#sahuGalleryModal[open]');
    await page.click('#sgvZoomIn');
    const zoomText = await page.$eval('#sgvZoomReset', el => el.textContent);
    assert(zoomText === '150%', `Expected 150% zoom, got ${zoomText}`);
    await page.screenshot({ path: path.join(SHOT_DIR, '03-fullscreen-product-viewer.png') });
    await page.click('#sgvClose');

    await page.evaluate(() => document.getElementById('detailsEnquiryArea').scrollIntoView());
    await page.type('#detailsEnquiryArea', 'Samastipur');
    await page.evaluate(() => document.getElementById('detailsEnquiryForm').requestSubmit());
    await page.waitForSelector('#sahuEnquiryPreviewModal[open]', { timeout: 8000 });
    await page.screenshot({ path: path.join(SHOT_DIR, '04-whatsapp-enquiry-preview.png') });
    await page.click('#sahuEnquiryPreviewModal [data-close]');

    // 3. Verify all 11 pages across all 17 viewports + footer + images
    for (const p of ALL_PAGES) {
      await page.goto(`http://127.0.0.1:${PORT}${p}`, { waitUntil: 'networkidle2' });
      await page.evaluate(async () => {
        for (const img of document.querySelectorAll('img[loading="lazy"]')) img.loading = 'eager';
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise(r => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForFunction(() => [...document.querySelectorAll('img')].filter(i => i.getAttribute('src') && i.offsetParent !== null).every(i => i.complete && i.naturalWidth > 0), { timeout: 8000 }).catch(() => {});
      const info = await page.evaluate(() => {
        const footerText = document.querySelector('#site-footer')?.innerText || '';
        const badImgs = [...document.querySelectorAll('img')]
          .filter(img => img.getAttribute('src') && img.offsetParent !== null && (!img.complete || img.naturalWidth === 0))
          .map(img => img.getAttribute('src'));
        return { hasCredit: footerText.includes('Abhishek Kumar'), badImgs };
      });
      if (!info.hasCredit) footerIssues.push(p);
      if (info.badImgs.length) brokenImages.push(`${p}: ${info.badImgs.join(',')}`);

      for (const w of VIEWPORTS) {
        await page.setViewport({ width: w, height: 800 });
        const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (ov > 2) overflows.push(`${p}@${w}px:+${ov}px`);
      }
    }

    console.log(overflows.length === 0 ? 'PASS' : 'FAIL', `| All 11 pages x 17 viewports (${ALL_PAGES.length * VIEWPORTS.length} checks):`, overflows.join(', '));
    console.log(footerIssues.length === 0 ? 'PASS' : 'FAIL', '| Footer & developer credit consistency:', footerIssues.join(', '));
    console.log(brokenImages.length === 0 ? 'PASS' : 'FAIL', '| Broken visible images:', brokenImages.join('; '));
    console.log(errors.length === 0 ? 'PASS' : 'FAIL', '| Page JS errors:', errors.join('; '));
    if (overflows.length || footerIssues.length || brokenImages.length || errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();
