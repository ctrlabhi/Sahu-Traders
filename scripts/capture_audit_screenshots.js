const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const chromePath = path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe');
const artifactDir = 'C:/Users/Abhishek/.gemini/antigravity/brain/34e2b05d-859c-4f46-910f-095693f9caaf';

async function run() {
  console.log('Launching Chrome from:', chromePath);
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const outDir = path.join(__dirname, '..', 'review-screenshots', 'catalogue-audit');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // Helper to save to both review-screenshots and artifactDir
  async function takeShot(name, full = false) {
    const localP = path.join(outDir, name);
    const artP = path.join(artifactDir, name);
    await page.screenshot({ path: localP, fullPage: full });
    fs.copyFileSync(localP, artP);
    console.log(`Saved ${name}`);
  }

  // 1. Contact Sheet
  console.log('Capturing contact sheet...');
  await page.goto('http://127.0.0.1:8888/review-screenshots/catalogue-audit/index.html', { waitUntil: 'networkidle0' });
  await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
  await takeShot('contact-sheet-overview.png');

  // 2. Sand category
  console.log('Capturing sand category...');
  await page.goto('http://127.0.0.1:8888/products.html?category=sand', { waitUntil: 'networkidle0' });
  await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
  await takeShot('audit-sand-products.png');

  // 3. Aggregate category
  console.log('Capturing aggregate category...');
  await page.goto('http://127.0.0.1:8888/products.html?category=aggregate', { waitUntil: 'networkidle0' });
  await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
  await takeShot('audit-aggregate-products.png');

  // 4. Tiles category
  console.log('Capturing tiles category...');
  await page.goto('http://127.0.0.1:8888/products.html?category=tiles', { waitUntil: 'networkidle0' });
  await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
  await takeShot('audit-tiles-products.png');

  // 5. Plumbing category
  console.log('Capturing plumbing category...');
  await page.goto('http://127.0.0.1:8888/products.html?category=plumbing', { waitUntil: 'networkidle0' });
  await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
  await takeShot('audit-plumbing-products.png');

  // 6. Electrical category
  console.log('Capturing electrical category...');
  await page.goto('http://127.0.0.1:8888/products.html?category=electrical', { waitUntil: 'networkidle0' });
  await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
  await takeShot('audit-electrical-products.png');

  // 7. Steel category
  console.log('Capturing steel category...');
  await page.goto('http://127.0.0.1:8888/products.html?category=steel', { waitUntil: 'networkidle0' });
  await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
  await takeShot('audit-steel-products.png');

  // 8. Bricks category
  console.log('Capturing bricks category...');
  await page.goto('http://127.0.0.1:8888/products.html?category=bricks', { waitUntil: 'networkidle0' });
  await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
  await takeShot('audit-bricks-products.png');

  await browser.close();
  console.log('All QA audit screenshots captured successfully!');
}

run().catch(console.error);
