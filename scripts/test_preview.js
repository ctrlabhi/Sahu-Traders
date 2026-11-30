const puppeteer = require('puppeteer-core');
const path = require('path');
const chromePath = 'C:\\Users\\Abhishek\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe';
const targetDir = 'C:\\Users\\Abhishek\\.gemini\\antigravity\\brain\\34e2b05d-859c-4f46-910f-095693f9caaf';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  
  // Test at 880px (the exact IDE split pane width shown in user screenshot)
  await page.setViewport({ width: 880, height: 800 });
  await page.goto('http://127.0.0.1:8888/bulk-enquiry.html', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  const topText = await page.$eval('.top-bar-inner', el => el.innerText.replace(/\n+/g, ' | '));
  console.log('Top bar text at 880px (IDE preview):', topText);

  await page.screenshot({ path: path.join(targetDir, 'preview_880px_bulk_enquiry.png') });

  // Test at 1280px desktop
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  const desktopText = await page.$eval('.top-bar-inner', el => el.innerText.replace(/\n+/g, ' | '));
  console.log('Top bar text at 1280px (Desktop):', desktopText);

  await page.screenshot({ path: path.join(targetDir, 'preview_1280px_index.png') });

  await browser.close();
  console.log('Captured verification previews successfully.');
})();
