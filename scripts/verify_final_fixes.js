const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: edgePath, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 768 });

  const pages = ['index.html', 'about.html', 'products.html', 'product-details.html', 'cart.html', 'enquiry.html', 'bulk-enquiry.html', 'contact.html'];
  for (const p of pages) {
    await page.goto('http://127.0.0.1:8888/' + p, { waitUntil: 'networkidle0' });
    const dev = await page.evaluate(() => {
      const el = document.querySelector('.footer-developer-credit');
      const link = el ? el.querySelector('a') : null;
      return {
        text: el ? el.innerText.replace(/\s+/g, ' ').trim() : null,
        href: link ? link.getAttribute('href') : null,
        hasNumber: el ? el.innerText.includes('91350') : false
      };
    });
    if (!dev.href || !dev.href.startsWith('https://wa.me/919135010134') || dev.hasNumber) {
      console.error('FAIL on ' + p + ':', dev);
      process.exit(1);
    }
  }
  console.log('All 8 pages developer credit verified: Designed & Developed by Abhishek Kumar -> WhatsApp link, number removed');

  await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.querySelector('.featured-brands-section')?.scrollIntoView());
  await new Promise(r => setTimeout(r, 400));
  const checks = await page.evaluate(() => {
    const varmora = document.querySelector('img[alt="Varmora"]');
    const promo = document.querySelector('img[src*="promo-cement-420"]');
    const pinPresent = document.body.innerText.includes('848122');
    return {
      varmoraSrc: varmora?.getAttribute('src'),
      varmoraLoaded: varmora ? (varmora.complete && varmora.naturalWidth > 0) : false,
      promoAlt: promo?.getAttribute('alt'),
      pinPresent
    };
  });
  console.log('Index checks:', checks);
  await browser.close();

  // Sync HTML files to sahu-traders/
  const srcRoot = 'D:/Sahu Traders';
  const destRoot = 'D:/Sahu Traders/sahu-traders';
  pages.forEach(p => {
    fs.copyFileSync(path.join(srcRoot, p), path.join(destRoot, p));
  });
  console.log('Synced all 8 HTML files to sahu-traders/');
})();
