const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const widths = [320, 360, 390, 414, 768, 980, 1024, 1280, 1366, 1440, 1920];
const pages = ['index.html', 'about.html', 'bulk-enquiry.html', 'cart.html', 'checkout.html', 'contact.html', 'enquiry.html', 'product-details.html', 'products.html'];

(async () => {
  const srv = spawn('node', ['scripts/server.js'], { env: { ...process.env, PORT: '8899' }, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 900));

  const browser = await puppeteer.launch({ executablePath: edgePath, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  console.log('=== 1. 11-VIEWPORT FOOTER & OVERFLOW AUDIT ===');
  for (const w of widths) {
    await page.setViewport({ width: w, height: 844 });
    await page.goto('http://127.0.0.1:8899/index.html', { waitUntil: 'networkidle0' });
    const info = await page.evaluate(() => {
      const bar = document.querySelector('.footer-bottom-bar');
      const rect = bar.getBoundingClientRect();
      const ovf = document.documentElement.scrollWidth > window.innerWidth + 1;
      const icons = !!bar.querySelector('.footer-contact-icons');
      const copy = document.querySelector('.footer-copyright')?.innerText.trim();
      const devText = document.querySelector('.footer-developer-credit')?.innerText.replace(/\s+/g, ' ').trim();
      const devHref = document.querySelector('.footer-developer-credit a')?.getAttribute('href');
      return { height: Math.round(rect.height), ovf, icons, copy, devText, devHref };
    });
    console.log(`Width ${String(w).padEnd(4)}px | height=${info.height}px | ovf=${info.ovf} | icons=${info.icons} | copy="${info.copy}"`);
    if (info.ovf || info.icons || !info.copy.includes('2026')) {
      console.error('FAIL at width', w, info);
      process.exit(1);
    }
  }

  console.log('\n=== 2. VERIFY ALL 9 PAGES ===');
  for (const p of pages) {
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto('http://127.0.0.1:8899/' + p, { waitUntil: 'networkidle0' });
    const check = await page.evaluate(() => {
      const bar = document.querySelector('.footer-bottom-bar');
      const devLink = bar?.querySelector('.footer-developer-credit a');
      const supportLink = bar?.querySelector('.footer-site-links a');
      return {
        height: bar ? Math.round(bar.getBoundingClientRect().height) : 0,
        copy: bar?.querySelector('.footer-copyright')?.innerText.trim(),
        devHref: devLink?.getAttribute('href'),
        supportHref: supportLink?.getAttribute('href')
      };
    });
    console.log(`${p.padEnd(20)} | height=${check.height}px | ${check.copy} | support=${check.supportHref}`);
  }

  await browser.close();
  srv.kill();

  // Sync to sahu-traders/
  const srcRoot = 'D:/Sahu Traders';
  const destRoot = 'D:/Sahu Traders/sahu-traders';
  [...pages, 'css/footer.css', 'js/main.js', 'scripts/sync-footer.cjs'].forEach(f => {
    fs.copyFileSync(path.join(srcRoot, f), path.join(destRoot, f));
  });
  const shotSrc = path.join(srcRoot, 'review-screenshots/footer-refinement');
  const shotDest = path.join(destRoot, 'review-screenshots/footer-refinement');
  if (!fs.existsSync(shotDest)) fs.mkdirSync(shotDest, { recursive: true });
  fs.readdirSync(shotSrc).forEach(f => fs.copyFileSync(path.join(shotSrc, f), path.join(shotDest, f)));
  console.log('\nSynced all footer updates & screenshots to sahu-traders/');
})();
