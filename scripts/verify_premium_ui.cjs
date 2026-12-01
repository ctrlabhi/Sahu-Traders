const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer-core');
const products = require('../data/products.json');

const base = process.env.SAHU_QA_URL || 'http://127.0.0.1:8888';
const output = path.resolve('review-screenshots/premium-ui-refinement');
const routes = {
  home: '/index.html',
  catalogue: '/products.html?category=tiles',
  'product-details': '/product-details.html?id=tile-01',
  'enquiry-cart': '/cart.html',
  enquiry: '/enquiry.html',
  'bulk-enquiry': '/bulk-enquiry.html',
  about: '/about.html',
  contact: '/contact.html'
};
const widths = [320, 360, 375, 390, 393, 414, 430, 480, 600, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920, 2560];
const captureWidths = new Set([360, 390, 768, 1366, 1920]);
const results = { matrix: [], categories: [], interactions: {}, errors: [], maps: {} };

function viewport(width, landscape = false) {
  const height = landscape ? 390 : width <= 600 ? 844 : width <= 1024 ? 1024 : width <= 1440 ? 900 : 1080;
  return { width, height, hasTouch: width <= 1024, isMobile: width <= 1024, deviceScaleFactor: 1, isLandscape: landscape };
}

async function visit(page, route) {
  const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  if (route.startsWith('/products.html')) await page.waitForFunction(() => document.querySelector('#catalogStatus')?.textContent.startsWith('Showing'));
  if (route.startsWith('/product-details.html')) await page.waitForSelector('.product-main-heading');
  if (route.startsWith('/cart.html')) await page.waitForSelector('.cart-item-row');
  if (route.startsWith('/index.html')) await page.waitForSelector('.featured-card-body .product-image-note');
  await page.evaluate(() => document.fonts.ready);
}

async function audit(page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const overflow = document.documentElement.scrollWidth - width;
    const outside = [...document.querySelectorAll('header, .header-actions, main, section, footer, .catalog-layout, .products-grid, .product-item-card, .product-actions-row, .form-control, .cart-item-row, .product-qty-row, .promo-copy, .footer-columns-grid')].filter(element => {
      const rect = element.getBoundingClientRect();
      return rect.width && (rect.left < -.5 || rect.right > width + .5);
    }).map(element => element.className || element.localName);
    return {
      width, overflow, outside,
      pageScale: window.visualViewport.scale,
      broken: [...document.images].filter(img => img.currentSrc && img.getClientRects().length && img.complete && !img.naturalWidth).map(img => img.currentSrc),
      heroStorefrontVisible: Boolean(document.querySelector('.hero-storefront-anchor img')?.getClientRects().length)
    };
  });
}

async function loadImages(page) {
  await page.evaluate(async () => {
    const images = [...document.images].filter(img => img.getClientRects().length);
    for (const image of images) image.loading = 'eager';
    await Promise.allSettled(images.map(image => image.decode()));
  });
}

async function capture(page, name, fullPage = false) {
  await loadImages(page);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.screenshot({ path: path.join(output, `${name}.png`), fullPage });
}

async function clip(page, selector, name) {
  const element = await page.waitForSelector(selector, { visible: true });
  await element.screenshot({ path: path.join(output, 'components', `${name}.png`) });
}

async function swipe(page, selector) {
  const element = await page.waitForSelector(selector, { visible: true });
  await element.scrollIntoView();
  const { x, y, width, height } = await element.boundingBox();
  await page.touchscreen.touchStart(x + width * .75, y + height * .5);
  await page.touchscreen.touchMove(x + width * .25, y + height * .5);
  await page.touchscreen.touchEnd();
}

(async () => {
  for (const name of ['after', 'components']) fs.mkdirSync(path.join(output, name), { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: process.env.SAHU_EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
    userDataDir: path.resolve('.cache/premium-qa-edge'),
    args: ['--no-sandbox', '--disable-gpu', '--no-first-run']
  });
  try {
    const page = await browser.newPage();
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    page.on('pageerror', error => results.errors.push([page.url(), error.message]));
    page.on('console', message => {
      if (message.type() === 'error') results.errors.push([message.location().url || page.url(), message.text()]);
    });
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForFunction(() => GLOBAL_CATALOG.length);
    await page.evaluate(() => {
      CartManager.clearCart();
      ['tile-01', 'cement-01', 'agg-01'].forEach((id, index) => CartManager.addItem(id, [100, 1000, 10000][index]));
    });

    for (const [width, landscape] of [...widths.map(width => [width, false]), [844, true], [640, true]]) {
      await page.setViewport(viewport(width, landscape));
      for (const [name, route] of Object.entries(routes)) {
        await visit(page, route);
        if (captureWidths.has(width) && !landscape) await capture(page, `after/${name}-${width}`, [390, 1920].includes(width));
        results.matrix.push({ name, requested: width, landscape, ...await audit(page) });
      }
      console.log('Viewport', width, landscape ? 'landscape' : 'portrait');
    }

    await page.setViewport(viewport(390));
    const categoryNames = ['all', 'simpolo', ...new Set(products.map(product => product.categorySlug))];
    for (const category of categoryNames) {
      const inCategory = products.filter(product => category === 'all' || (category === 'simpolo' ? product.categorySlug === 'tiles' && product.brand === 'Simpolo' : product.categorySlug === category));
      const url = `/products.html?category=${category}`;
      await visit(page, url);
      const readGrid = () => page.$$eval('.product-item-card', cards => cards.map(card => card.dataset.id));
      const allIds = await readGrid();
      assert.equal(allIds.length, Math.min(24, inCategory.length), category);
      const filters = await page.$$eval('.subfilter-pill[data-sub]', buttons => buttons.map(button => button.dataset.sub).filter(name => name !== 'all'));
      for (const filter of filters) {
        await visit(page, `${url}&sub=${encodeURIComponent(filter)}`);
        const expected = inCategory.filter(product => product.subcategory === filter);
        const found = await readGrid();
        assert.equal(found.length, Math.min(24, expected.length), `${category} ${filter}`);
        assert(found.every(id => expected.some(product => product.id === id)), `${category} ${filter} product IDs`);
      }
      results.categories.push({ category, items: inCategory.length, subcategories: filters.length });
    }

    await visit(page, routes.home);
    assert(await page.$('.hero-slide:first-child.active img'));
    assert.equal(await page.$eval('.slider-pause', button => button.getAttribute('aria-label')), 'Play slideshow');
    const heroSlideCount = (await page.$$('.hero-slide')).length;
    for (let slide = 2; slide <= heroSlideCount; slide++) {
      await page.click('.slider-control-btn.next');
      await clip(page, '.hero-slider-section', `hero-slide-${slide}-390`);
    }
    await page.keyboard.press('ArrowRight');
    assert(await page.$('.hero-slide:first-child.active'));
    await swipe(page, '.hero-slide.active .hero-showcase-panel');
    await page.waitForSelector('.hero-slide:nth-child(2).active');
    await page.click('.slider-dot:first-child');
    results.interactions.hero = true;
    await clip(page, '.hero-slider-section', 'home-hero-390');
    await clip(page, '.promo-cement', 'cement-banner-390');
    await clip(page, '.promo-simpolo', 'simpolo-banner-390');
    await page.evaluate(() => scrollTo(0, 0));
    await page.tap('.mobile-menu-btn');
    await page.waitForSelector('.main-nav.mobile-active .mobile-nav-categories summary', { visible: true });
    await page.click('.mobile-nav-categories summary');
    await page.waitForFunction(() => getComputedStyle(document.body).overflowY === 'hidden');
    await capture(page, 'components/mobile-navigation');
    await page.keyboard.press('Escape');
    assert.equal(await page.$eval('.mobile-menu-btn', button => button.getAttribute('aria-expanded')), 'false');
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('mobile-menu-btn')), true);
    results.interactions.navigation = true;
    await page.type('.mobile-search-bar .search-input', 'cement');
    await page.waitForSelector('.mobile-search-bar .search-suggestion-item', { visible: true });
    await capture(page, 'components/mobile-search');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.evaluate(() => document.activeElement.className), 'search-suggestion-item');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.search.includes('search=cement') && document.querySelector('.product-item-card'));
    results.interactions.search = true;

    await visit(page, routes.catalogue);
    await page.tap('#btnFilterDrawerToggle');
    await page.waitForSelector('.filter-sidebar.filter-drawer-open', { visible: true });
    await capture(page, 'components/mobile-categories');
    await page.click('.category-filter-btn[data-category="simpolo"]');
    assert.equal(new URL(page.url()).searchParams.get('category'), 'simpolo');
    assert.equal(await page.$eval('#btnFilterDrawerToggle', button => button.getAttribute('aria-expanded')), 'false');
    await page.select('#catalogSortSelect', 'price-asc');
    const sorted = await page.$$eval('.product-item-card', cards => cards.map(card => card.dataset.id));
    assert(sorted.slice(1).every((id, index) => products.find(item => item.id === id).price >= products.find(item => item.id === sorted[index]).price));
    await visit(page, '/products.html?category=simpolo&sort=price-asc');
    assert.equal(await page.$eval('#catalogSortSelect', select => select.value), 'price-asc');
    await page.click('#catalogPhotosTab');
    await page.waitForSelector('#showroom-previews', { visible: true });
    await page.click('#catalogProductsTab');
    await visit(page, '/products.html');
    await page.click('#btnLoadMore');
    assert.equal((await page.$$('.product-item-card')).length, 48);
    const firstCard = await page.$('.product-item-card');
    await firstCard.$eval('.qty-input', input => { input.value = '9999'; });
    await (await firstCard.$('.qty-btn.plus')).click();
    assert.equal(await firstCard.$eval('.qty-input', input => input.value), '10000');
    assert.match(await firstCard.$eval('.card-subtotal-text', subtotal => subtotal.textContent), /8,50,000/);
    results.interactions.catalogue = true;

    await visit(page, routes['product-details']);
    await page.$eval('#detailsQtyInput', input => {
      input.value = '10000';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    assert.match(await page.$eval('#subtotalDisplay', element => element.textContent), /8,50,000/);
    await page.click('#detailsAddToCartBtn');
    await page.type('#detailsEnquiryArea', 'Kothia');
    await page.evaluate(() => { window.open = url => { window.testEnquiryUrl = url; }; });
    await page.click('#detailsWhatsAppBtn');
    assert.match(decodeURIComponent(await page.evaluate(() => window.testEnquiryUrl)), /Carrara White.*Quantity: 10000.*Kothia/s);
    results.interactions.productDetails = true;
    await visit(page, routes['enquiry-cart']);
    assert.equal(await page.$eval('.cart-item-row .qty-input', input => input.value), '10100');
    await page.type('#cartArea', 'Kothia');
    await page.evaluate(() => { window.open = url => { window.testEnquiryUrl = url; }; });
    await page.click('#cartEnquiryForm button[value="price"]');
    const cartUrl = await page.evaluate(() => window.testEnquiryUrl);
    assert.match(decodeURIComponent(cartUrl), /wa\.me\/919430047804.*Kothia/s);
    await page.click('.cart-item-row .cart-remove-btn');
    assert.equal((await page.$$('.cart-item-row')).length, 2);
    assert.equal(await page.$eval('#cartArea', input => input.value), 'Kothia');
    results.interactions.cart = true;

    await visit(page, routes.enquiry);
    await page.evaluate(() => { window.open = url => { window.testEnquiryUrl = url; }; });
    await page.select('#prodMaterial', 'Tiles & Wall Tiles');
    await page.type('#prodQty', '200 sq. ft.');
    await page.type('#enquiryArea', 'Kothia');
    await page.click('#enquiryForm .enquiry-delivery-options summary');
    await page.click('#enquiryForm button[value="delivery"]');
    assert.match(await page.$eval('[data-delivery-error]', error => error.textContent), /full delivery address/i);
    await page.type('#enquiryAddress', 'Kothia Main Road');
    await page.type('#enquiryPin', '848122');
    await page.click('#enquiryForm button[value="delivery"]');
    assert.match(decodeURIComponent(await page.evaluate(() => window.testEnquiryUrl)), /Tiles & Wall Tiles.*200 sq\. ft\..*848122/s);
    results.interactions.enquiry = true;

    await visit(page, routes['bulk-enquiry']);
    await page.evaluate(() => {
      window.open = url => { window.testEnquiryUrl = url; };
      for (const [id, value] of Object.entries({
        bulkCustName: 'Test Buyer', bulkPhone: '9000000000', bulkDeliveryDate: '2026-12-15',
        bulkQtyDetails: '200 cement bags', bulkLocation: 'Kothia Main Road', bulkDistrict: 'Samastipur'
      })) document.getElementById(id).value = value;
    });
    await page.click('#bulkEnquiryForm button[type="submit"]');
    await page.waitForSelector('#bulk-material-error', { visible: true });
    await page.click('[name="bulkMat"][value^="Branded Cement"]');
    await page.click('#bulkEnquiryForm button[type="submit"]');
    assert.match(decodeURIComponent(await page.evaluate(() => window.testEnquiryUrl)), /Samastipur.*Branded Cement.*200 cement bags/s);
    results.interactions.bulkEnquiry = true;

    await visit(page, routes.home);
    const galleryCount = (await page.$$('.showroom-strip-grid .showroom-photo')).length;
    await page.click('.showroom-view-all-card');
    assert.equal(await page.$eval('[data-viewer-counter]', element => element.textContent), `1 / ${galleryCount}`);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.$eval('[data-viewer-counter]', element => element.textContent), `${galleryCount} / ${galleryCount}`);
    await swipe(page, '.showroom-viewer-stage');
    assert.equal(await page.$eval('[data-viewer-counter]', element => element.textContent), `1 / ${galleryCount}`);
    await page.click('[data-viewer-zoom]');
    assert.equal(await page.$eval('[data-viewer-zoom]', button => button.getAttribute('aria-pressed')), 'true');
    await page.click('[data-viewer-zoom]');
    await capture(page, 'components/showroom-lightbox');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('showroom-view-all-card')), true);
    results.interactions.showroom = true;

    for (const width of [390, 1920]) {
      await page.setViewport(viewport(width));
      await visit(page, routes.home);
      for (const [selector, part] of [['.featured-products-section', 'featured-carousel'], ['.main-footer-v2', 'footer'], ['.promo-banners-section', 'promotions'], ['.hero-slider-section', 'home-hero']]) {
        await clip(page, selector, `${part}-${width}`);
      }
      for (const [selector, part] of [['.promo-cement', 'cement-banner'], ['.promo-simpolo', 'simpolo-banner']]) {
        if (width === 1920) await clip(page, selector, `${part}-${width}`);
      }
    }

    for (const [name, section] of [['home', '.location-three-col-grid'], ['contact', '.showroom-card[aria-labelledby="showroom-map-title"]']]) {
      await visit(page, routes[name]);
      await page.$eval('.showroom-map', element => element.scrollIntoView({ block: 'center' }));
      await page.waitForFunction(() => {
        const map = document.querySelector('.showroom-map');
        return map.getAttribute('aria-busy') === 'false' && (map.querySelector('iframe').src || map.querySelector('[role="status"]').textContent.includes('unavailable'));
      }, { timeout: 22000 });
      results.maps[name] = await page.$eval('.showroom-map iframe', frame => ({
        configured: frame.dataset.src,
        loaded: !frame.hidden,
        status: frame.parentElement.querySelector('.showroom-map-message').textContent
      }));
      await clip(page, section, `${name}-google-maps-1920`);
    }
    results.interactions.ist = await page.$eval('#liveClockTime', element => element.textContent.endsWith('(IST)'));
    results.interactions.districts = await (async () => {
      await visit(page, routes['bulk-enquiry']);
      return page.$$eval('#bulkDistrict option', options => options.length - 1);
    })();
    assert.equal(results.interactions.districts, 38);
    assert.deepEqual(results.matrix.filter(result => result.pageScale !== 1 || result.overflow > 0 || result.outside.length || result.broken.length), []);
    const storefrontErrors = results.errors.filter(([url]) => url.startsWith(base));
    assert.deepEqual(storefrontErrors, []);
    console.log('Completed', results.matrix.length, 'viewports and', results.categories.length, 'category routes');
  } finally {
    fs.writeFileSync(path.join(output, 'verification.json'), JSON.stringify(results, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
