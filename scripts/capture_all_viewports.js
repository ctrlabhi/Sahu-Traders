const puppeteer = require('puppeteer-core');
const path = require('path');

const chromePath = 'C:\\Users\\Abhishek\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe';
const targetDir = 'C:\\Users\\Abhishek\\.gemini\\antigravity\\brain\\34e2b05d-859c-4f46-910f-095693f9caaf';

const viewports = [
  { name: 'desktop_1920', width: 1920, height: 1080 },
  { name: 'laptop_1366', width: 1366, height: 768 },
  { name: 'tablet_768', width: 768, height: 1024, isMobile: true, hasTouch: true },
  { name: 'mobile_390', width: 390, height: 844, isMobile: true, hasTouch: true }
];

(async () => {
  try {
    const browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();

    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
      await page.goto('http://127.0.0.1:8888/', { waitUntil: 'networkidle0' });
      await new Promise(r => setTimeout(r, 600));

      await page.screenshot({ path: path.join(targetDir, vp.name + '_view.png') });
      await page.screenshot({ path: path.join(targetDir, vp.name + '_fullpage.png'), fullPage: true });
      console.log('Captured ' + vp.name);
    }

    // Additional page captures
    await page.setViewport({ width: 1280, height: 850 });
    
    await page.goto('http://127.0.0.1:8888/product-details.html?id=ST-TIL-001', { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(targetDir, 'desktop_product_details.png') });
    console.log('Captured product-details');

    await page.goto('http://127.0.0.1:8888/bulk-enquiry.html', { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(targetDir, 'desktop_bulk_enquiry.png') });
    console.log('Captured bulk-enquiry');

    await page.goto('http://127.0.0.1:8888/about.html', { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(targetDir, 'desktop_about.png') });
    console.log('Captured about');

    await page.goto('http://127.0.0.1:8888/contact.html', { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(targetDir, 'desktop_contact.png') });
    console.log('Captured contact');

    console.log('All verification screenshots saved successfully.');
    await browser.close();
  } catch (err) {
    console.error('Capture error:', err);
    process.exit(1);
  }
})();
