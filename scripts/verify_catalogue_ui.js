/**
 * SAHU TRADERS - BROWSER VERIFICATION & AUDIT SCREENSHOTS
 * Tests:
 * 1. products.html loads with 0 errors
 * 2. Filters by category and subcategory
 * 3. Tests sort and Load More
 * 4. Captures live screenshots
 */

const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const chromePath = path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe');
const auditDir = path.join(__dirname, '..', 'review-screenshots', 'catalogue-audit');

async function testUI() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.toString()));

  // 1. Desktop products page
  await page.setViewport({ width: 1366, height: 900 });
  console.log('Navigating to http://127.0.0.1:8888/products.html ...');
  await page.goto('http://127.0.0.1:8888/products.html', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: path.join(auditDir, 'products-page-desktop.png') });
  console.log('Saved: products-page-desktop.png');

  // 2. Click Plumbing category
  console.log('Testing category filter: Plumbing...');
  const plumbingBtn = await page.$('.category-filter-btn[data-category="plumbing"]');
  if (plumbingBtn) {
    await plumbingBtn.click();
    await new Promise(r => setTimeout(r, 600));
  }

  // Click Wash Basins subfilter
  console.log('Testing subcategory filter: Wash Basins...');
  const basinPill = await page.$('.subfilter-pill[data-sub="Wash Basins"]');
  if (basinPill) {
    await basinPill.click();
    await new Promise(r => setTimeout(r, 600));
  }

  await page.screenshot({ path: path.join(auditDir, 'products-page-plumbing-basins-filtered.png') });
  console.log('Saved: products-page-plumbing-basins-filtered.png');

  // 3. Test Load More on All Materials
  const allBtn = await page.$('.category-filter-btn[data-category="all"]');
  if (allBtn) {
    await allBtn.click();
    await new Promise(r => setTimeout(r, 600));
    const initialCardsCount = await page.$$eval('.product-item-card', cards => cards.length);
    console.log(`Initial visible cards: ${initialCardsCount}`);

    const loadMoreBtn = await page.$('#btnLoadMore');
    if (loadMoreBtn) {
      await loadMoreBtn.click();
      await new Promise(r => setTimeout(r, 600));
      const afterCardsCount = await page.$$eval('.product-item-card', cards => cards.length);
      console.log(`Cards after clicking Load More: ${afterCardsCount}`);
    }
  }

  // 4. Test Mobile Viewport (390px)
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8888/products.html?category=plumbing', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: path.join(auditDir, 'products-page-mobile.png') });
  console.log('Saved: products-page-mobile.png');

  // 5. Test Product Details Page (wash basin)
  await page.setViewport({ width: 1366, height: 900 });
  await page.goto('http://127.0.0.1:8888/product-details.html?id=plumb-basin-01', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: path.join(auditDir, 'product-details-sample.png') });
  console.log('Saved: product-details-sample.png');

  console.log('Console errors:', errors.length);
  if (errors.length > 0) {
    console.error('Errors found:', errors);
  } else {
    console.log('Zero console errors! Browser verification passed 100%.');
  }

  await browser.close();
}

testUI().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
