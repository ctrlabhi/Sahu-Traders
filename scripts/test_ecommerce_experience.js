const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const baseUrl = 'http://127.0.0.1:8899';
const outDir = path.join(__dirname, '..', 'review-screenshots', 'ecommerce-experience');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const srv = spawn('node', ['scripts/server.js'], { env: { ...process.env, PORT: '8899' }, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 900));

  const browser = await puppeteer.launch({ executablePath: edgePath, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.toString()));

  // 1. Homepage Add to Cart + Toast View Cart + Badge
  await page.setViewport({ width: 1366, height: 768 });
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.removeItem('sahu_cart'));
  await page.reload({ waitUntil: 'networkidle0' });

  await page.evaluate(() => document.querySelector('.featured-products-section')?.scrollIntoView());
  await new Promise(r => setTimeout(r, 400));
  await page.click('.featured-product-card[data-product-id="tile-01"] .featured-add-cart-btn');
  await new Promise(r => setTimeout(r, 250));

  const toastInfo = await page.evaluate(() => {
    const t = document.querySelector('.toast-notice');
    const link = t?.querySelector('.toast-cart-link');
    const badge = document.querySelector('.cart-badge')?.textContent;
    return { text: t?.innerText.replace(/\s+/g, ' ').trim(), hasViewCart: !!link, badge };
  });
  console.log('1. Homepage Add to Cart + Toast:', toastInfo);

  const featEl = await page.$('.featured-products-section');
  await featEl.screenshot({ path: path.join(outDir, '01-featured-products-desktop.png') });

  // 2. Catalogue Add to Cart + Buy Now buttons check
  await page.goto(`${baseUrl}/products.html?category=cement`, { waitUntil: 'networkidle0' });
  await page.click('.product-item-card .btn-add-cart');
  await new Promise(r => setTimeout(r, 200));
  const catBadge = await page.evaluate(() => document.querySelector('.cart-badge')?.textContent);
  console.log('2. Catalogue Add to Cart (distinct badge expected 2):', catBadge);
  await page.screenshot({ path: path.join(outDir, '02-catalogue-desktop.png') });

  await page.setViewport({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(outDir, '03-catalogue-mobile.png') });

  // 3. Product Details Add to Cart & Buy Now
  await page.setViewport({ width: 1366, height: 768 });
  await page.goto(`${baseUrl}/product-details.html?id=steel-01`, { waitUntil: 'networkidle0' });
  await page.click('#detailsAddToCartBtn');
  await new Promise(r => setTimeout(r, 200));
  const detailBadge = await page.evaluate(() => document.querySelector('.cart-badge')?.textContent);
  console.log('3. Product Details Add to Cart (distinct badge expected 3):', detailBadge);
  await page.screenshot({ path: path.join(outDir, '04-product-details-desktop.png') });

  // 4. Buy Now direct checkout (must NOT include the 3 cart items!)
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle0' }),
    page.click('#detailsBuyNowBtn')
  ]);
  const buyNowState = await page.evaluate(() => {
    const url = location.href;
    const reviewRows = document.querySelectorAll('.review-item-row').length;
    const cartCountAfterBuyNow = JSON.parse(localStorage.getItem('sahu_cart') || '[]').length;
    return { url, reviewRows, cartCountAfterBuyNow };
  });
  console.log('4. Buy Now Checkout (expected 1 review row, cart intact=3):', buyNowState);

  // 5. Shopping Cart page & persistence after refresh
  await page.goto(`${baseUrl}/cart.html`, { waitUntil: 'networkidle0' });
  await page.reload({ waitUntil: 'networkidle0' });
  const cartPageInfo = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent.trim(),
    cards: document.querySelectorAll('.cart-item-card').length,
    proceedBtn: document.querySelector('.btn-proceed-order')?.textContent.replace(/\s+/g, ' ').trim()
  }));
  console.log('5. Shopping Cart Page:', cartPageInfo);
  await page.screenshot({ path: path.join(outDir, '05-shopping-cart-desktop.png') });

  await page.setViewport({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(outDir, '06-shopping-cart-mobile.png') });

  // 6. Mobile Featured Products screenshot
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.querySelector('.featured-products-section')?.scrollIntoView());
  await new Promise(r => setTimeout(r, 400));
  const featMobile = await page.$('.featured-products-section');
  await featMobile.screenshot({ path: path.join(outDir, '07-featured-products-mobile.png') });

  // 7. Responsive overflow matrix across 10 widths on index, products, product-details, cart, checkout
  const widths = [320, 360, 390, 414, 430, 768, 1024, 1280, 1366, 1440, 1920];
  const ovfIssues = [];
  for (const route of ['index.html', 'products.html?category=tiles', 'product-details.html?id=tile-01', 'cart.html', 'checkout.html']) {
    await page.goto(`${baseUrl}/${route}`, { waitUntil: 'networkidle0' });
    for (const w of widths) {
      await page.setViewport({ width: w, height: 844 });
      const ovf = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (ovf) ovfIssues.push(`${route}@${w}`);
    }
  }
  console.log('6. Responsive Matrix Overflow Issues (55 checks):', ovfIssues.length, ovfIssues);
  console.log('7. Console/Page Errors:', errors.length, errors);

  await browser.close();
  srv.kill();

  if (ovfIssues.length > 0 || errors.length > 0 || buyNowState.reviewRows !== 1 || buyNowState.cartCountAfterBuyNow !== 3) {
    process.exit(1);
  }
})();
