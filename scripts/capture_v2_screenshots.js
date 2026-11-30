const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = path.join(__dirname, '..', 'review-screenshots', 'v2-approved-ui');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  console.log('Capturing screenshots into:', outDir);

  // 1. Homepage 1920
  console.log('1. 01-homepage-desktop-1920.png');
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(outDir, '01-homepage-desktop-1920.png') });

  // 2. Homepage 1440
  console.log('2. 02-homepage-desktop-1440.png');
  await page.setViewport({ width: 1440, height: 900 });
  await page.screenshot({ path: path.join(outDir, '02-homepage-desktop-1440.png') });

  // 3. Homepage 1366
  console.log('3. 03-homepage-laptop-1366.png');
  await page.setViewport({ width: 1366, height: 768 });
  await page.screenshot({ path: path.join(outDir, '03-homepage-laptop-1366.png') });

  // 4. Homepage full desktop
  console.log('4. 04-homepage-full-desktop.png');
  await page.setViewport({ width: 1440, height: 900 });
  await page.screenshot({ path: path.join(outDir, '04-homepage-full-desktop.png'), fullPage: true });

  // 5. Homepage mobile 390
  console.log('5. 05-homepage-mobile-390.png');
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(outDir, '05-homepage-mobile-390.png') });

  // 6. Homepage full mobile
  console.log('6. 06-homepage-full-mobile.png');
  await page.screenshot({ path: path.join(outDir, '06-homepage-full-mobile.png'), fullPage: true });

  // 7. Homepage tablet 768
  console.log('7. 07-homepage-tablet-768.png');
  await page.setViewport({ width: 768, height: 1024 });
  await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(outDir, '07-homepage-tablet-768.png') });

  // 8. Featured products section
  console.log('8. 08-featured-products.png');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    document.querySelector('.featured-products-section')?.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(outDir, '08-featured-products.png') });

  // 9. Showroom gallery section
  console.log('9. 09-showroom-gallery.png');
  await page.evaluate(() => {
    document.querySelector('.showroom-strip-section')?.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(outDir, '09-showroom-gallery.png') });

  // 10. Google Maps & Rating section
  console.log('10. 10-google-maps-rating-section.png');
  await page.evaluate(() => {
    document.querySelector('.location-maps-section-v2')?.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(outDir, '10-google-maps-rating-section.png') });

  // 11. Simpolo catalogue desktop
  console.log('11. 11-simpolo-catalogue-desktop.png');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:8888/products.html?category=simpolo', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outDir, '11-simpolo-catalogue-desktop.png') });

  // 12. Simpolo catalogue mobile
  console.log('12. 12-simpolo-catalogue-mobile.png');
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8888/products.html?category=simpolo', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outDir, '12-simpolo-catalogue-mobile.png') });

  // 13. Product details desktop
  console.log('13. 13-product-details-desktop.png');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:8888/product-details.html?id=tile-01', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outDir, '13-product-details-desktop.png') });

  // 14. Product details mobile
  console.log('14. 14-product-details-mobile.png');
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8888/product-details.html?id=tile-01', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outDir, '14-product-details-mobile.png') });

  // 15. Enquiry cart
  console.log('15. 15-enquiry-cart.png');
  await page.setViewport({ width: 1440, height: 900 });
  // Add a sample item to localStorage cart so cart isn't empty
  await page.goto('http://127.0.0.1:8888/cart.html', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('sahu_cart', JSON.stringify([
      {
        id: 'tile-01',
        name: 'Simpolo Carrara White Glazed Vitrified Tiles (600x1200mm)',
        category: 'Tiles & Wall Tiles',
        price: 85,
        unit: 'Sq. Ft.',
        quantity: 150,
        image: 'assets/images/products/tiles/tile-carrara-white.webp'
      },
      {
        id: 'cement-01',
        name: 'UltraTech Cement (OPC 53 Grade)',
        category: 'Cement',
        price: 390,
        unit: 'Bag',
        quantity: 50,
        image: 'assets/images/products/cement/ultratech-cement-bag.webp'
      }
    ]));
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outDir, '15-enquiry-cart.png') });

  // 16. About page
  console.log('16. 16-about-page.png');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:8888/about.html', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outDir, '16-about-page.png'), fullPage: true });

  // 17. Contact page
  console.log('17. 17-contact-page.png');
  await page.goto('http://127.0.0.1:8888/contact.html', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outDir, '17-contact-page.png'), fullPage: true });

  await browser.close();
  console.log('All 17 screenshots successfully captured in review-screenshots/v2-approved-ui/ !');
})();
