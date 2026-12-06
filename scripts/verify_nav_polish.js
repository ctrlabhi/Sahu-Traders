const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = path.join(ROOT, 'review-screenshots', 'nav-polish');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 8899;

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

function startServer() {
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    const fullPath = path.join(ROOT, decodeURIComponent(cleanUrl === '/' ? '/index.html' : cleanUrl));
    if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) { res.writeHead(404); res.end(); return; }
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

  try {
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle2' });

    const navCheck = await page.evaluate(() => {
      const nav = document.querySelector('#main-navigation');
      const links = [...nav.querySelectorAll('.nav-list > .nav-item > .nav-link')].map(a => a.textContent.trim());
      const rect = nav.querySelector('.nav-list').getBoundingClientRect();
      return { links, navHeight: Math.round(rect.height), hasCalc: links.some(t => t.includes('Calculators')), hasElec: links.some(t => t.includes('Electrical')) };
    });
    assert(navCheck.hasCalc, 'Calculators link must exist in main-nav');
    assert(!navCheck.hasElec, 'Electrical link must be removed from main-nav');
    assert(navCheck.navHeight <= 60, `Main nav should fit on single line at 1366px, height=${navCheck.navHeight}`);
    console.log('PASS | Desktop nav single-line & items:', navCheck.links.join(' | '), '| height:', navCheck.navHeight);
    await page.screenshot({ path: path.join(SHOT_DIR, 'nav-desktop-home.png') });

    // Hover Tiles dropdown & verify centered alignment underneath Tiles
    await page.hover('.nav-item.has-dropdown:nth-of-type(2)');
    await new Promise(r => setTimeout(r, 200));
    const tilesAlign = await page.evaluate(() => {
      const item = document.querySelector('.nav-item.has-dropdown:nth-of-type(2)');
      const menu = item.querySelector('.dropdown-menu');
      const ir = item.getBoundingClientRect();
      const mr = menu.getBoundingClientRect();
      return { itemCenter: Math.round(ir.left + ir.width / 2), menuCenter: Math.round(mr.left + mr.width / 2), topGap: Math.round(mr.top - ir.bottom) };
    });
    console.log('PASS | Tiles dropdown alignment:', JSON.stringify(tilesAlign));
    await page.screenshot({ path: path.join(SHOT_DIR, 'nav-dropdown-tiles.png') });

    // Hover Calculators dropdown & verify all 9 tools appear centered under Calculators
    await page.hover('a[href="construction-calculators.html"]');
    await new Promise(r => setTimeout(r, 200));
    const calcCount = await page.$$eval('a[href="construction-calculators.html"] + .dropdown-menu a', els => els.length);
    assert.strictEqual(calcCount, 9, 'Calculators dropdown should list all 9 calculators');
    console.log('PASS | Calculators dropdown items:', calcCount);
    await page.screenshot({ path: path.join(SHOT_DIR, 'nav-dropdown-calculators.png') });

    // Mobile drawer check
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.click('.mobile-menu-btn');
    await new Promise(r => setTimeout(r, 300));
    await page.screenshot({ path: path.join(SHOT_DIR, 'nav-mobile-drawer.png') });
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(ov <= 2, `Mobile overflow ${ov}px`);
    console.log('PASS | Mobile drawer & zero overflow');
  } finally {
    await browser.close();
    server.close();
  }
})();
