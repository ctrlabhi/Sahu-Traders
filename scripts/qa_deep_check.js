const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const baseUrl = 'http://127.0.0.1:8888';

const pagesToTest = [
  'index.html',
  'products.html',
  'products.html?category=simpolo',
  'products.html?category=cement&brand=UltraTech',
  'product-details.html?id=tile-01',
  'cart.html',
  'enquiry.html',
  'bulk-enquiry.html',
  'about.html',
  'contact.html'
];

(async () => {
  const report = {
    assetCheck: {},
    pages: {},
    flows: {}
  };

  // 1. Check all files referenced in products.json exist on disk
  const products = JSON.parse(fs.readFileSync('data/products.json', 'utf8'));
  const missingProductImages = [];
  products.forEach(p => {
    const imgs = new Set();
    if (p.image) imgs.add(p.image);
    if (Array.isArray(p.images)) p.images.forEach(i => imgs.add(i));
    imgs.forEach(img => {
      if (!fs.existsSync(img)) {
        missingProductImages.push({ id: p.id, name: p.name, img });
      }
    });
  });
  report.assetCheck = {
    totalProducts: products.length,
    missingProductImagesCount: missingProductImages.length,
    missingProductImages: missingProductImages.slice(0, 10)
  };

  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  // 2. Audit every page on Desktop (1366x768) and Mobile (390x844)
  for (const relUrl of pagesToTest) {
    const page = await browser.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const failedRequests = [];

    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => pageErrors.push(err.toString()));
    page.on('response', res => {
      if (res.status() >= 400 && res.url().startsWith(baseUrl)) {
        failedRequests.push({ url: res.url(), status: res.status() });
      }
    });

    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`${baseUrl}/${relUrl}`, { waitUntil: 'networkidle0' });

    // Scroll through page to trigger lazy images/iframes
    await page.evaluate(async () => {
      for (let y = 0; y <= document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 80));
      }
      window.scrollTo(0, 0);
    });
    await new Promise(r => setTimeout(r, 500));

    const desktopAudit = await page.evaluate(() => {
      const brokenImgs = [...document.querySelectorAll('img')]
        .filter(img => {
          const style = window.getComputedStyle(img);
          return style.display !== 'none' && img.offsetParent !== null && (!img.complete || img.naturalWidth === 0);
        })
        .map(img => ({ src: img.getAttribute('src'), alt: img.alt }));

      const emptyLinks = [...document.querySelectorAll('a')]
        .filter(a => {
          const href = a.getAttribute('href');
          return href === '#' || href === '' || href === null;
        })
        .map(a => ({ text: a.textContent.trim(), cls: a.className }));

      const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;

      return {
        title: document.title,
        overflow,
        docWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        brokenImgs,
        emptyLinks
      };
    });

    await page.setViewport({ width: 390, height: 844 });
    await new Promise(r => setTimeout(r, 200));
    const mobileAudit = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      docWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    }));

    report.pages[relUrl] = {
      consoleErrors,
      pageErrors,
      failedRequests,
      desktop: desktopAudit,
      mobile: mobileAudit
    };

    await page.close();
  }

  // 3. Functional flow tests
  const flowPage = await browser.newPage();
  await flowPage.setViewport({ width: 1366, height: 768 });

  // 3a. Search dropdown on homepage
  await flowPage.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  await flowPage.type('.search-input', 'Simpolo');
  await new Promise(r => setTimeout(r, 350));
  report.flows.searchDropdown = await flowPage.evaluate(() => {
    const dd = document.querySelector('.search-suggestions, .search-dropdown, #searchDropdown');
    return {
      exists: !!dd,
      visible: dd ? window.getComputedStyle(dd).display !== 'none' : false,
      items: dd ? dd.querySelectorAll('a, .suggestion-item, li').length : 0
    };
  });

  // 3b. Map iframe state on index.html and contact.html
  report.flows.indexMap = await flowPage.evaluate(() => {
    const iframe = document.querySelector('.showroom-map iframe');
    const msg = document.querySelector('.showroom-map-message');
    return {
      hasIframe: !!iframe,
      hiddenAttr: iframe ? iframe.hasAttribute('hidden') : null,
      src: iframe ? iframe.getAttribute('src') : null,
      dataSrc: iframe ? iframe.getAttribute('data-src') : null,
      msgHidden: msg ? msg.hidden || window.getComputedStyle(msg).display === 'none' : null
    };
  });

  // 3c. Hero slider next button
  const slideBefore = await flowPage.evaluate(() => {
    const active = document.querySelector('.hero-slide.active');
    return [...document.querySelectorAll('.hero-slide')].indexOf(active);
  });
  await flowPage.click('.slider-control-btn.next');
  await new Promise(r => setTimeout(r, 250));
  const slideAfter = await flowPage.evaluate(() => {
    const active = document.querySelector('.hero-slide.active');
    return [...document.querySelectorAll('.hero-slide')].indexOf(active);
  });
  report.flows.heroSlider = { slideBefore, slideAfter };

  // 3d. Mobile drawer open/close
  await flowPage.setViewport({ width: 390, height: 844 });
  await flowPage.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  const toggleExists = await flowPage.evaluate(() => !!document.querySelector('.mobile-menu-toggle, #mobileMenuBtn, .hamburger-btn'));
  if (toggleExists) {
    await flowPage.click('.mobile-menu-toggle, #mobileMenuBtn, .hamburger-btn');
    await new Promise(r => setTimeout(r, 250));
    const navOpen = await flowPage.evaluate(() => document.querySelector('.main-nav')?.classList.contains('mobile-active'));
    report.flows.mobileDrawer = { toggleExists, navOpen };
  } else {
    report.flows.mobileDrawer = { toggleExists: false };
  }

  // 3e. Cart add -> cart.html -> qty change -> remove
  await flowPage.setViewport({ width: 1366, height: 768 });
  await flowPage.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  await flowPage.evaluate(() => localStorage.removeItem('sahu_cart'));
  await flowPage.click('.featured-product-card .featured-add-cart-btn');
  await flowPage.goto(`${baseUrl}/cart.html`, { waitUntil: 'networkidle0' });
  report.flows.cartPage = await flowPage.evaluate(() => {
    const rows = document.querySelectorAll('.cart-item, .cart-row, tr[data-id]');
    return {
      cartItemsRendered: rows.length,
      bodyTextSnippet: document.getElementById('cartContainer')?.innerText.slice(0, 120) || ''
    };
  });

  await flowPage.close();
  await browser.close();

  fs.writeFileSync('scripts/qa_deep_report.json', JSON.stringify(report, null, 2));
  console.log('QA Deep Check Complete. Summary:');
  console.log('Missing product images:', report.assetCheck.missingProductImagesCount);
  for (const [p, d] of Object.entries(report.pages)) {
    if (d.consoleErrors.length || d.pageErrors.length || d.failedRequests.length || d.desktop.overflow || d.mobile.overflow || d.desktop.brokenImgs.length || d.desktop.emptyLinks.length) {
      console.log(`ISSUE on ${p}:`, JSON.stringify(d));
    } else {
      console.log(`OK: ${p}`);
    }
  }
  console.log('Flows:', JSON.stringify(report.flows, null, 2));
})();
