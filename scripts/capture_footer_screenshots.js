const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = 'D:/Sahu Traders/review-screenshots/footer-refinement';
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const prefix = process.argv[2] || 'before';

(async () => {
  const srv = spawn('node', ['scripts/server.js'], { env: { ...process.env, PORT: '8899' }, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 900));
  const browser = await puppeteer.launch({ executablePath: edgePath, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  await page.setViewport({ width: 1366, height: 768 });
  await page.goto('http://127.0.0.1:8899/index.html', { waitUntil: 'networkidle0' });
  const barD = await page.$('.footer-bottom-bar');
  const boxD = await barD.boundingBox();
  await barD.screenshot({ path: path.join(outDir, `${prefix}-laptop-1366.png`) });

  await page.setViewport({ width: 390, height: 844 });
  const barM = await page.$('.footer-bottom-bar');
  const boxM = await barM.boundingBox();
  await barM.screenshot({ path: path.join(outDir, `${prefix}-mobile-390.png`) });

  console.log(`Captured ${prefix} screenshots! Laptop height: ${Math.round(boxD.height)}px, Mobile height: ${Math.round(boxM.height)}px`);
  await browser.close();
  srv.kill();
})();
