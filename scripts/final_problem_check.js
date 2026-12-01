const fs = require('fs');
const puppeteer = require('puppeteer-core');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const baseUrl = 'http://127.0.0.1:8888';

(async () => {
  const browser = await puppeteer.launch({ executablePath: edgePath, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  const routes = [
    'index.html',
    'products.html',
    'products.html?category=simpolo',
    'products.html?category=cement&brand=UltraTech',
    'products.html?category=tiles',
    'products.html?category=steel',
    'products.html?category=plumbing',
    'products.html?category=electrical',
    'product-details.html?id=tile-01',
    'cart.html',
    'enquiry.html',
    'bulk-enquiry.html',
    'about.html',
    'contact.html'
  ];

  const issues = [];

  for (const r of routes) {
    const errs = [];
    const reqFails = [];
    page.removeAllListeners('console');
    page.removeAllListeners('pageerror');
    page.removeAllListeners('response');
    page.on('console', msg => { if (msg.type() === 'error') errs.push(msg.text()); });
    page.on('pageerror', err => errs.push(err.toString()));
    page.on('response', res => { if (res.status() >= 400 && res.url().startsWith(baseUrl)) reqFails.push(`${res.status()} ${res.url()}`); });

    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`${baseUrl}/${r}`, { waitUntil: 'networkidle0' });

    await page.evaluate(async () => {
      for (const img of document.querySelectorAll('img')) {
        img.scrollIntoView();
        await new Promise(res => setTimeout(res, 15));
      }
      await new Promise(res => setTimeout(res, 350));
    });

    const d = await page.evaluate(() => {
      const brokenImgs = [...document.querySelectorAll('img')]
        .filter(img => img.offsetParent !== null && (!img.complete || img.naturalWidth === 0))
        .map(img => img.getAttribute('src'));
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
      const copyright = document.querySelector('.footer-copyright')?.innerText.trim();
      const devLink = document.querySelector('.footer-developer-credit a')?.getAttribute('href');
      const sitemapLink = !!document.querySelector('.footer-site-links');
      return { brokenImgs, overflow, copyright, devLink, sitemapLink };
    });

    await page.setViewport({ width: 390, height: 844 });
    const mobileOvf = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

    if (errs.length || reqFails.length || d.brokenImgs.length || d.overflow || mobileOvf || d.sitemapLink || !d.copyright?.includes('2027') || !d.devLink?.startsWith('https://wa.me/919135010134')) {
      issues.push({ route: r, errs, reqFails, d, mobileOvf });
    }
  }

  // Check products.json summary
  const products = JSON.parse(fs.readFileSync('data/products.json', 'utf8'));
  const unavailCount = products.filter(p => JSON.stringify(p).includes('photo-unavailable')).length;

  // Check index.html specific latest edits
  await page.setViewport({ width: 1366, height: 768 });
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  const indexSummary = await page.evaluate(() => ({
    heroArrows: document.querySelectorAll('.slider-control-btn').length,
    featuredBrandsDupBadge: !!document.querySelector('.brands-badge'),
    showroomVisibleCards: [...document.querySelectorAll('.showroom-strip-card')].filter(el => !el.hidden).length,
    googleRating: document.querySelector('.google-numeric-score')?.textContent,
    googleLink: document.querySelector('.google-reviews-link')?.getAttribute('href'),
    pin848122: document.body.innerText.includes('848122')
  }));

  await browser.close();

  console.log('Total routes audited:', routes.length);
  console.log('Route issues found:', issues.length);
  if (issues.length) console.log(JSON.stringify(issues, null, 2));
  console.log('Products total:', products.length, '| photo-unavailable remaining:', unavailCount);
  console.log('Homepage summary:', indexSummary);
})();
