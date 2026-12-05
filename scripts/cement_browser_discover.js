const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const URLS = [
  'https://www.bangurcement.com/product/bangur-magna',
  'https://www.bangurcement.com/product/bangur-roofon',
  'https://www.bangurcement.com/product/bangur-shree-jungrodhak',
  'https://www.bangurcement.com/product/bangur-powermax',
  'https://www.bangurcement.com/product/bangur-rockstrong',
  'https://www.bangurcement.com/product/bangur-marble',
  'https://www.bangurcement.com/product/bangur-cement-opc',
  'https://www.nuvoco.com/concrete/our-brands',
  'https://www.birlawhite.com/en/products/white-cement',
  'https://www.acclimited.com/products/cement',
  'https://www.ambujacement.com/products'
];

(async () => {
  const browser = await puppeteer.launch({ executablePath: EDGE_PATH, headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const out = {};
  for (const url of URLS) {
    try {
      const resp = await page.goto(url, { waitUntil: 'networkidle2', timeout: 25000 });
      const status = resp ? resp.status() : 0;
      const imgs = await page.evaluate(() => {
        return [...document.querySelectorAll('main img, section img, .product img, img')]
          .map(img => ({
            src: img.currentSrc || img.src,
            alt: img.alt || '',
            w: img.naturalWidth,
            h: img.naturalHeight
          }))
          .filter(i => i.src && i.w >= 120 && !/logo|icon|arrow|whatsapp|social/i.test(i.src + ' ' + i.alt));
      });
      out[url] = { status, imgs: imgs.slice(0, 12) };
      console.log(`${status} | ${url} | imgs>=120px: ${imgs.length}`);
    } catch (e) {
      out[url] = { status: 0, error: e.message };
      console.log(`ERR | ${url} | ${e.message}`);
    }
  }
  fs.writeFileSync(path.join(__dirname, 'cement-browser-discovered.json'), JSON.stringify(out, null, 2));
  await browser.close();
})();
