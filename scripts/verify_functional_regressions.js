const puppeteer = require('puppeteer-core');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const results = {};

  // 1. Live date & IST clock, open/closed badge
  await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
  results.istClock = await page.evaluate(() => {
    const clock = document.getElementById('liveClockTime')?.textContent;
    const date = document.getElementById('liveDateText')?.textContent;
    const badge = document.getElementById('liveClockStatus')?.textContent;
    return { clock, date, badge, hasIst: clock?.includes('IST') };
  });

  // 2. Search bar form submission / redirect
  results.searchBar = await page.evaluate(() => {
    const form = document.querySelector('.search-box');
    const input = document.querySelector('.search-input');
    const btn = document.querySelector('.search-btn');
    return { hasForm: !!form, hasInput: !!input, hasBtn: !!btn };
  });

  // 3. Featured product quantity selectors & Add to cart & persistence
  results.featuredCart = await page.evaluate(async () => {
    localStorage.removeItem('sahu_cart');
    const plusBtn = document.querySelector('.featured-product-card .qty-btn.plus');
    const input = document.querySelector('.featured-product-card .qty-input');
    const initialVal = parseInt(input.value, 10);
    plusBtn.click();
    const afterPlusVal = parseInt(input.value, 10);

    const addBtn = document.querySelector('.featured-product-card .featured-add-cart-btn');
    addBtn.click();

    // Check header cart count
    const cartBadge = document.querySelector('.cart-count-badge')?.textContent;
    const storedCart = JSON.parse(localStorage.getItem('sahu_cart') || '[]');

    return {
      initialVal,
      afterPlusVal,
      cartBadge,
      storedCount: storedCart.length,
      storedItem: storedCart[0]?.name
    };
  });

  // 4. Showroom Lightbox
  results.showroomLightbox = await page.evaluate(() => {
    const firstThumb = document.querySelector('.showroom-strip-grid .showroom-photo');
    firstThumb.click();
    const dialog = document.querySelector('.showroom-viewer');
    const isOpen = dialog ? dialog.hasAttribute('open') : false;
    const closeBtn = document.querySelector('[data-viewer-close]');
    if (closeBtn) closeBtn.click();
    const isClosed = dialog ? !dialog.hasAttribute('open') : true;
    return { isOpen, isClosed };
  });

  // 5. WhatsApp enquiries link
  results.whatsapp = await page.evaluate(() => {
    const wa = document.querySelector('.action-whatsapp');
    const href = wa?.getAttribute('href') || '';
    return { hasWa: !!wa, href, hasPhone: href.includes('9430047804') };
  });

  // 6. Google Maps directions link
  results.maps = await page.evaluate(() => {
    const dirBtn = document.querySelector('.loc-btn-orange');
    const href = dirBtn?.getAttribute('href') || '';
    return { hasDirBtn: !!dirBtn, href, isCorrectLink: href.includes('yPE56fT82W3TPRut6') };
  });

  // 7. Product details page & quantity
  await page.goto('http://127.0.0.1:8888/product-details.html?id=tile-01', { waitUntil: 'networkidle0' });
  results.productDetails = await page.evaluate(() => {
    const title = document.querySelector('.product-details-title, h1')?.textContent;
    const price = document.querySelector('.product-price, .details-price')?.textContent;
    const enquireBtn = document.querySelector('.btn-add-cart, .btn-enquire, .details-add-cart-btn');
    return { title, price, hasEnquireBtn: !!enquireBtn };
  });

  // 8. Bulk enquiry form
  await page.goto('http://127.0.0.1:8888/bulk-enquiry.html', { waitUntil: 'networkidle0' });
  results.bulkEnquiry = await page.evaluate(() => {
    const form = document.querySelector('form');
    const submitBtn = document.querySelector('button[type="submit"], input[type="submit"]');
    return { hasForm: !!form, hasSubmit: !!submitBtn };
  });

  // 9. Simpolo filter on products.html
  await page.goto('http://127.0.0.1:8888/products.html?category=simpolo', { waitUntil: 'networkidle0' });
  results.simpoloFilter = await page.evaluate(() => {
    const items = document.querySelectorAll('.product-item-card');
    const status = document.getElementById('catalogStatus')?.textContent;
    return { count: items.length, status };
  });

  await browser.close();
  console.log('Regression Results:\n', JSON.stringify(results, null, 2));
})();
