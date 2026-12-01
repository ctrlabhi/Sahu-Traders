const puppeteer = require('puppeteer-core');
const fs = require('fs');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const baseUrl = 'http://127.0.0.1:8888';

(async () => {
  const htmlFiles = ['index.html', 'about.html', 'products.html', 'product-details.html', 'cart.html', 'enquiry.html', 'bulk-enquiry.html', 'contact.html'];
  console.log('--- 1. Disk File Check for <img> tags ---');
  htmlFiles.forEach(file => {
    const html = fs.readFileSync(file, 'utf8');
    const srcs = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map(m => m[1]);
    const missing = srcs.filter(s => !s.startsWith('http') && !s.startsWith('data:') && !fs.existsSync(s));
    if (missing.length) {
      console.log(`MISSING in ${file}:`, missing);
    } else {
      console.log(`OK (${srcs.length} imgs): ${file}`);
    }
  });

  const browser = await puppeteer.launch({ executablePath: edgePath, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  console.log('\n--- 2. Browser Lazy Image Decode Check ---');
  for (const route of ['index.html', 'products.html', 'about.html']) {
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`${baseUrl}/${route}`, { waitUntil: 'networkidle0' });
    await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll('img')];
      for (const img of imgs) {
        img.scrollIntoView();
        await new Promise(r => setTimeout(r, 40));
      }
      await new Promise(r => setTimeout(r, 800));
    });
    const broken = await page.evaluate(() => {
      return [...document.querySelectorAll('img')]
        .filter(img => img.offsetParent !== null && (!img.complete || img.naturalWidth === 0))
        .map(img => img.getAttribute('src'));
    });
    console.log(`${route} broken visible imgs after scroll:`, broken);
  }

  console.log('\n--- 3. Interactive Flow Checks ---');
  // Search dropdown
  await page.setViewport({ width: 1366, height: 768 });
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  await page.type('.search-input', 'Simpolo');
  await new Promise(r => setTimeout(r, 350));
  const searchRes = await page.evaluate(() => {
    const dd = document.querySelector('.search-results-dropdown');
    return {
      exists: !!dd,
      active: dd ? dd.classList.contains('active') || window.getComputedStyle(dd).display !== 'none' : false,
      items: dd ? dd.querySelectorAll('a').length : 0
    };
  });
  console.log('Search dropdown:', searchRes);

  // Mobile menu
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  await page.click('.mobile-menu-btn');
  await new Promise(r => setTimeout(r, 250));
  const mobileMenuOpen = await page.evaluate(() => document.querySelector('.main-nav')?.classList.contains('mobile-active'));
  await page.click('.mobile-close-btn button');
  await new Promise(r => setTimeout(r, 250));
  const mobileMenuClosed = await page.evaluate(() => !document.querySelector('.main-nav')?.classList.contains('mobile-active'));
  console.log('Mobile menu open/close:', { mobileMenuOpen, mobileMenuClosed });

  // Product details invalid ID
  await page.setViewport({ width: 1366, height: 768 });
  await page.goto(`${baseUrl}/product-details.html?id=nonexistent-999`, { waitUntil: 'networkidle0' });
  const invalidIdText = await page.evaluate(() => document.getElementById('productDetailsWrapper')?.innerText.slice(0, 100));
  console.log('Invalid product ID handling:', invalidIdText.replace(/\s+/g, ' '));

  // Cart flow
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.removeItem('sahu_cart'));
  await page.click('.featured-product-card .featured-add-cart-btn');
  await page.goto(`${baseUrl}/cart.html`, { waitUntil: 'networkidle0' });
  const cartState = await page.evaluate(() => {
    const items = document.querySelectorAll('.cart-item-card, .cart-item, .cart-row, [data-cart-item]');
    const waBtn = document.querySelector('#cartWhatsappBtn, .btn-whatsapp-enquiry, a[href*="wa.me"]');
    return {
      itemsCount: items.length,
      hasWaBtn: !!waBtn,
      cartHtmlLength: document.getElementById('cartItemsContainer')?.innerHTML.length || document.querySelector('.cart-layout')?.innerHTML.length || 0
    };
  });
  console.log('Cart page state:', cartState);

  // Check alt="" empty alts across pages
  for (const route of htmlFiles) {
    await page.goto(`${baseUrl}/${route}`, { waitUntil: 'networkidle0' });
    const emptyAlts = await page.evaluate(() => {
      return [...document.querySelectorAll('img')]
        .filter(img => img.getAttribute('alt') === '' && img.getAttribute('aria-hidden') !== 'true')
        .map(img => img.getAttribute('src'));
    });
    if (emptyAlts.length) {
      console.log(`Empty alt="" (non-hidden) in ${route}:`, emptyAlts);
    }
  }

  await browser.close();
})();
