const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const chromePath = path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe');
const artifactDir = 'C:/Users/Abhishek/.gemini/antigravity/brain/34e2b05d-859c-4f46-910f-095693f9caaf';

async function audit() {
  console.log('Launching Chrome from:', chromePath);
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  
  const consoleLogs = [];
  const errors = [];
  page.on('console', msg => {
    consoleLogs.push({ type: msg.type(), text: msg.text() });
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.toString()));

  console.log('Navigating to http://127.0.0.1:8888/ ...');

  // 1. DESKTOP VIEWPORT (1280 x 900)
  await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:8888/', { waitUntil: 'networkidle0' });

  const desktopShotPath = path.join(artifactDir, 'desktop_view.png');
  await page.screenshot({ path: desktopShotPath, fullPage: false });
  console.log('Saved Desktop Screenshot:', desktopShotPath);

  // Also capture full page desktop
  const desktopFullShotPath = path.join(artifactDir, 'desktop_fullpage.png');
  await page.screenshot({ path: desktopFullShotPath, fullPage: true });
  console.log('Saved Desktop Fullpage Screenshot:', desktopFullShotPath);

  // Test Search Bar
  await page.type('.search-input', 'Cement');
  await new Promise(r => setTimeout(r, 600));
  const searchDropdownVisible = await page.$eval('.search-results-dropdown', el => el.classList.contains('active'));
  console.log('Search dropdown appeared:', searchDropdownVisible);

  // Clear Search
  await page.evaluate(() => {
    const input = document.querySelector('.search-input');
    if (input) {
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  // 2. TABLET VIEWPORT (768 x 1024)
  await page.setViewport({ width: 768, height: 1024, deviceScaleFactor: 1 });
  await new Promise(r => setTimeout(r, 400));
  const tabletShotPath = path.join(artifactDir, 'tablet_view.png');
  await page.screenshot({ path: tabletShotPath, fullPage: false });
  console.log('Saved Tablet Screenshot:', tabletShotPath);

  const tabletFullShotPath = path.join(artifactDir, 'tablet_fullpage.png');
  await page.screenshot({ path: tabletFullShotPath, fullPage: true });
  console.log('Saved Tablet Fullpage Screenshot:', tabletFullShotPath);

  // 3. SMARTPHONE / MOBILE VIEWPORT (390 x 844)
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await new Promise(r => setTimeout(r, 400));
  const mobileShotPath = path.join(artifactDir, 'mobile_view.png');
  await page.screenshot({ path: mobileShotPath, fullPage: false });
  console.log('Saved Mobile Screenshot:', mobileShotPath);

  const mobileFullShotPath = path.join(artifactDir, 'mobile_fullpage.png');
  await page.screenshot({ path: mobileFullShotPath, fullPage: true });
  console.log('Saved Mobile Fullpage Screenshot:', mobileFullShotPath);

  // Check horizontal overflow
  const overflows = await page.evaluate(() => {
    return document.documentElement.scrollWidth > window.innerWidth;
  });
  console.log('Mobile horizontal overflow detected:', overflows);

  // 4. TEST CATALOGUE PAGE
  console.log('Testing products.html...');
  await page.goto('http://127.0.0.1:8888/products.html', { waitUntil: 'networkidle0' });
  const catalogShotPath = path.join(artifactDir, 'products_page.png');
  await page.screenshot({ path: catalogShotPath, fullPage: false });

  // Test Add to Cart button on products page
  const initialBadge = await page.$eval('.cart-badge', el => el.textContent);
  console.log('Initial cart badge:', initialBadge);

  await page.click('.btn-add-cart');
  await new Promise(r => setTimeout(r, 500));
  const updatedBadge = await page.$eval('.cart-badge', el => el.textContent);
  console.log('Updated cart badge after adding item:', updatedBadge);

  // 5. TEST CART PAGE
  console.log('Testing cart.html...');
  await page.goto('http://127.0.0.1:8888/cart.html', { waitUntil: 'networkidle0' });
  const cartShotPath = path.join(artifactDir, 'cart_page.png');
  await page.screenshot({ path: cartShotPath, fullPage: false });

  // 6. TEST ENQUIRY PAGE
  console.log('Testing enquiry.html...');
  await page.goto('http://127.0.0.1:8888/enquiry.html', { waitUntil: 'networkidle0' });
  const enquiryShotPath = path.join(artifactDir, 'enquiry_page.png');
  await page.screenshot({ path: enquiryShotPath, fullPage: false });

  await browser.close();

  console.log('--- AUDIT REPORT SUMMARY ---');
  console.log('Console Errors count:', errors.length);
  if (errors.length > 0) {
    console.log('Errors:', errors);
  } else {
    console.log('SUCCESS: Zero console errors or unhandled exceptions!');
  }
}

audit().catch(err => {
  console.error('Audit failed with error:', err);
  process.exit(1);
});
