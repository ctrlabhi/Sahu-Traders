const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const puppeteer = require('puppeteer-core');
const core = require('../js/calculators/calculator-core.js');

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = path.join(ROOT, 'review-screenshots', 'construction-calculators');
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
    let fullPath = path.join(ROOT, relPath);
    if (!fs.existsSync(fullPath) && !path.extname(fullPath) && fs.existsSync(fullPath + '.html')) fullPath += '.html';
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

function runMathUnitTests() {
  console.log('=== 1. CALCULATION ACCURACY UNIT TESTS ===');
  const area = core.calcArea({ shape: 'rectangle', a: 15, b: 12, unit: 'ft' });
  assert.strictEqual(area.sqft, 180, '15x12 ft should be 180 Sq. Ft.');

  const tiles = core.calcTiles({ length: 15, width: 12, areaUnit: 'ft', tileLength: 600, tileWidth: 600, tileUnit: 'mm', wastagePct: 10 });
  assert.strictEqual(tiles.measuredSqft, 180);
  assert.strictEqual(tiles.requiredSqft, 198);
  assert.strictEqual(tiles.tilesCount, 52, '600x600mm covering 198 Sq. Ft. should be 52 tiles');

  const cement = core.calcCement({ mode: 'weight', requiredKg: 500, bagWeightKg: 50, extraPct: 0 });
  assert.strictEqual(cement.totalBags, 10, '500 Kg / 50 Kg should be 10 bags');

  const sand = core.calcSandOrAggregate({ mode: 'dimensions', length: 10, width: 5, depth: 2, dimUnit: 'ft' });
  assert.strictEqual(sand.cft, 100, '10x5x2 ft should be 100 CFT');

  const steel = core.calcSteel({ diameterMm: 12, lengthM: 12, barsCount: 10 });
  assert.strictEqual(steel.totalWeightKg, 106.67, '12mm x 12m x 10 bars should be 106.67 Kg');

  assert(Math.abs(core.convertUnit('length', 1, 'm', 'ft') - 3.28084) < 0.0001);
  assert(Math.abs(core.convertUnit('volume', 1, 'cbm', 'cft') - 35.3147) < 0.001);
  assert.strictEqual(core.convertUnit('weight', 1, 'quintal', 'kg'), 100);
  assert.strictEqual(core.convertUnit('weight', 1, 'ton', 'kg'), 1000);

  // Invalid inputs never return NaN/Infinity
  const bad = core.calcTiles({ length: -5, width: 10, tileLength: 600, tileWidth: 600 });
  assert(bad.error, 'Negative length must return validation error');
  console.log('PASS | All math unit tests verified (Area=180, Tiles=52, Cement=10, Sand=100, Steel=106.67)');
}

(async () => {
  runMathUnitTests();
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const server = await startServer();
  const browser = await puppeteer.launch({ executablePath: EDGE_PATH, headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  try {
    // Homepage links cleanly to separate construction-calculators.html page without inline calculator section
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle2' });
    const homeHasCalcSection = await page.$('.calc-home-section');
    assert.strictEqual(homeHasCalcSection, null, 'Homepage should not contain inline calculator cards section');
    const calcNavHref = await page.$eval('.main-nav a[href="/construction-calculators"], .main-nav a[href="construction-calculators.html"]', el => el.getAttribute('href'));
    assert.ok(calcNavHref && calcNavHref.includes('construction-calculators'));
    await page.screenshot({ path: path.join(SHOT_DIR, '01-homepage-calculator-section-desktop.png') });

    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: path.join(SHOT_DIR, '02-homepage-calculator-section-mobile.png') });

    // Dedicated dashboard + all 9 tools
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://127.0.0.1:${PORT}/construction-calculators.html?tool=tiles`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('#tilesCalcForm');
    await page.screenshot({ path: path.join(SHOT_DIR, '03-calculator-dashboard-desktop.png') });
    await page.screenshot({ path: path.join(SHOT_DIR, '05-tiles-calculator.png') });

    // Multi-room estimate
    await page.click('#tcAddRoom');
    await page.evaluate(() => document.querySelector('#tcMultiRoomSection')?.scrollIntoView());
    await new Promise(r => setTimeout(r, 150));
    await page.screenshot({ path: path.join(SHOT_DIR, '14-multiple-room-estimate.png') });

    // Mobile dashboard & results
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(SHOT_DIR, '04-calculator-dashboard-mobile.png') });
    await page.evaluate(() => document.querySelector('#tcResultCard')?.scrollIntoView());
    await new Promise(r => setTimeout(r, 150));
    await page.screenshot({ path: path.join(SHOT_DIR, '16-mobile-calculation-results.png') });

    // Switch through remaining 8 calculators at 1366x768
    await page.setViewport({ width: 1366, height: 768 });
    const shots = [
      ['bricks', '06-bricks-calculator.png'],
      ['cement', '07-cement-calculator.png'],
      ['sand', '08-sand-calculator.png'],
      ['aggregate', '09-aggregate-calculator.png'],
      ['steel', '10-steel-calculator.png'],
      ['area', '11-area-calculator.png'],
      ['converter', '12-unit-converter.png'],
      ['budget', '13-material-budget-calculator.png']
    ];
    for (const [tool, file] of shots) {
      await page.waitForSelector(`[data-tool="${tool}"]`);
      await page.click(`[data-tool="${tool}"]`);
      await new Promise(r => setTimeout(r, 200));
      if (tool === 'budget') {
        await page.type('#mbName', 'UltraTech Super Cement');
        await page.type('#mbRate', '390');
        await page.click('#mbAddBtn');
        await new Promise(r => setTimeout(r, 150));
      }
      await page.screenshot({ path: path.join(SHOT_DIR, file) });
    }

    // Verify browser Back button works
    await page.goBack();
    const backUrl = await page.evaluate(() => window.location.search);
    assert(backUrl.includes('tool=converter'), `Expected back navigation to tool=converter, got ${backUrl}`);

    // Verify Printable Estimate popup opens cleanly
    await page.click('[data-tool="tiles"]');
    await new Promise(r => setTimeout(r, 150));
    const [popup] = await Promise.all([
      new Promise(resolve => browser.once('targetcreated', t => resolve(t.page()))),
      page.click('#tcPrintBtn')
    ]);
    await popup.waitForSelector('.est-sheet');
    const estText = await popup.$eval('.est-sheet', el => el.innerText);
    assert(estText.includes('INDICATIVE MATERIAL ESTIMATE') && estText.includes('Sahu Traders'));
    await popup.screenshot({ path: path.join(SHOT_DIR, '15-printable-material-estimate.png') });
    await popup.close();

    // 13-viewport responsive matrix across construction-calculators.html & index.html
    const widths = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1920];
    const overflows = [];
    for (const p of ['/index.html', '/construction-calculators.html?tool=tiles', '/construction-calculators.html?tool=budget']) {
      await page.goto(`http://127.0.0.1:${PORT}${p}`, { waitUntil: 'networkidle2' });
      for (const w of widths) {
        await page.setViewport({ width: w, height: 800 });
        const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (ov > 2) overflows.push(`${p}@${w}px:+${ov}px`);
      }
    }
    console.log(overflows.length === 0 ? 'PASS' : 'FAIL', '| 13-viewport responsive matrix:', overflows.join(', '));
    console.log(errors.length === 0 ? 'PASS' : 'FAIL', '| Page errors:', errors.join('; '));
    if (overflows.length || errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();
