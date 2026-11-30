const puppeteer = require('puppeteer-core');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const widths = [320, 360, 375, 390, 414, 430, 768, 1024];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const summary = [];

  for (const w of widths) {
    await page.setViewport({ width: w, height: 800 });
    await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });

    const checks = await page.evaluate((expectedWidth) => {
      const docW = document.documentElement.scrollWidth;
      const innerW = window.innerWidth;
      const overflow = docW > innerW + 1;

      // Check category cards count
      const catCards = document.querySelectorAll('.category-card').length;

      // Check featured products
      const featuredCards = document.querySelectorAll('.featured-product-card').length;
      const track = document.querySelector('.featured-carousel-track');
      const trackScrollable = track ? track.scrollWidth >= track.clientWidth : false;

      // Check showroom photos
      const showroomCards = document.querySelectorAll('.showroom-strip-card').length;

      // Check map iframe width vs window
      const mapIframe = document.querySelector('.map-iframe-container iframe');
      const mapRect = mapIframe ? mapIframe.getBoundingClientRect() : null;
      const mapFits = mapRect ? mapRect.width <= innerW : true;

      // Check footer visibility
      const footer = document.querySelector('.main-footer-v2');
      const footerVisible = !!footer;

      return {
        width: expectedWidth,
        overflow,
        docWidth: docW,
        catCards,
        featuredCards,
        trackScrollable,
        showroomCards,
        mapFits,
        footerVisible
      };
    }, w);

    summary.push(checks);
    console.log(`[Viewport ${w}px] Overflow: ${checks.overflow ? 'FAIL ('+checks.docWidth+'px)' : 'PASS'}, Categories: ${checks.catCards}, Featured: ${checks.featuredCards}, Showroom: ${checks.showroomCards}, Map Fits: ${checks.mapFits}`);
  }

  await browser.close();
  const allPass = summary.every(s => !s.overflow && s.catCards === 8 && s.featuredCards === 6 && s.mapFits);
  console.log(`\nOverall Mobile Matrix Verification: ${allPass ? 'ALL PASSED (100%)' : 'SOME CHECKS FAILED'}`);
})();
