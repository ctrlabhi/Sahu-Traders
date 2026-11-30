const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const chromePath = 'C:\\Users\\Abhishek\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const testUrl = 'https://upload.wikimedia.org/wikipedia/commons/9/98/Wash_basin_gn.jpg';
  console.log('Fetching test wash basin image...');
  const resp = await page.goto(testUrl, { waitUntil: 'networkidle0' });
  if (resp.status() === 200) {
    const buf = await resp.buffer();
    const outPath = path.join('assets', 'images', 'products', 'plumbing', 'basins', 'ceramic-wash-basin-wall.webp');
    await sharp(buf)
      .resize(600, 600, { fit: 'cover', position: 'center' })
      .webp({ quality: 85 })
      .toFile(outPath);
    console.log('Saved valid WebP:', outPath, 'Size:', fs.statSync(outPath).size, 'bytes');
  } else {
    console.error('Failed with status:', resp.status());
  }

  await browser.close();
})();
