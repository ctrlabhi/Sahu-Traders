const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT = path.join(ROOT, 'review-screenshots/hero-reference-theme');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const viewports = [
  { key: 'mobile-390', width: 390, height: 844, allSlides: true },
  { key: 'tablet-768', width: 768, height: 1024, allSlides: true },
  { key: 'laptop-1366', width: 1366, height: 768, allSlides: true },
  { key: 'mobile-320', width: 320, height: 800, allSlides: false },
  { key: 'tablet-1024', width: 1024, height: 800, allSlides: false },
  { key: 'desktop-1920', width: 1920, height: 1080, allSlides: false },
  { key: 'reference-width-1774', width: 1774, height: 889, allSlides: false }
];

async function main() {
  fs.mkdirSync(OUTPUT, { recursive: true });
  fs.mkdirSync(path.join(OUTPUT, 'image-fit'), { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const errors = [];
  const metrics = [];
  const desktopSlides = [];
  const page = await browser.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));

  for (const viewport of viewports) {
    await page.setViewport({ width: viewport.width, height: viewport.height });
    await page.setCacheEnabled(false);
    await page.goto('http://127.0.0.1:8888/index.html', { waitUntil: 'networkidle0' });
    await page.waitForSelector('.hero-slider-section .slider-dot');
    await page.hover('.hero-slider-section');
    const slideCount = viewport.allSlides ? 6 : 1;

    for (let index = 0; index < slideCount; index++) {
      if (index > 0) {
        await page.evaluate(i => document.querySelectorAll('.hero-slider-section .slider-dot')[i].click(), index);
      }
      await page.waitForFunction(i => document.querySelectorAll('.hero-slide')[i].classList.contains('active'), {}, index);
      await page.waitForFunction(i => {
        const img = document.querySelectorAll('.hero-showcase-img')[i];
        return img && img.complete && img.naturalWidth > 0;
      }, {}, index);
      await new Promise(resolve => setTimeout(resolve, 1400));

      const shot = await page.screenshot({ type: 'png' });
      const filename = `${viewport.key}-slide-${index + 1}.png`;
      fs.writeFileSync(path.join(OUTPUT, 'image-fit', filename), shot);

      const data = await page.evaluate(i => {
        const slide = document.querySelectorAll('.hero-slide')[i];
        const panel = slide.querySelector('.hero-showcase-panel');
        const img = slide.querySelector('.hero-showcase-img');
        const text = slide.querySelector('.hero-content-panel');
        const rect = el => {
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height), bottom: Math.round(r.bottom) };
        };
        const photo = rect(panel);
        const content = rect(text);
        return {
          slide: i + 1,
          active: slide.classList.contains('active'),
          source: img.currentSrc,
          naturalSize: `${img.naturalWidth}x${img.naturalHeight}`,
          objectFit: getComputedStyle(img).objectFit,
          panel: photo,
          content,
          mobilePhotoTextGap: content.y - photo.bottom,
          layout: getComputedStyle(slide.querySelector('.hero-inner')).display,
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: innerWidth,
          heroHeight: Math.round(document.querySelector('.hero-slider-section').getBoundingClientRect().height)
        };
      }, index);
      metrics.push({ viewport: viewport.width, ...data });

      if (viewport.key === 'laptop-1366') desktopSlides.push(shot);
      const named = {
        'mobile-390-slide-1.png': '06-mobile-hero-390.png',
        'tablet-768-slide-1.png': '05-tablet-hero-768.png',
        'laptop-1366-slide-1.png': '04-laptop-hero-1366.png',
        'mobile-320-slide-1.png': '07-mobile-hero-320.png',
        'desktop-1920-slide-1.png': '02-desktop-hero-1920.png'
      }[filename];
      if (named) fs.writeFileSync(path.join(OUTPUT, named), shot);
      if (viewport.key === 'reference-width-1774') {
        fs.writeFileSync(path.join(OUTPUT, 'implementation-reference-width.png'), shot);
      }
      console.log(`${filename}: ${data.naturalSize}, ${data.objectFit}, ${data.layout}, panel ${data.panel.width}x${data.panel.height}, gap ${data.mobilePhotoTextGap}px`);
    }
  }

  if (desktopSlides.length === 6) {
    const cellWidth = 590;
    const cellHeight = 336;
    const cells = await Promise.all(desktopSlides.map(buffer => sharp(buffer)
      .resize({ width: cellWidth, height: cellHeight, fit: 'contain', background: '#06142a' })
      .png().toBuffer()));
    await sharp({
      create: { width: cellWidth * 3, height: cellHeight * 2, channels: 3, background: '#06142a' }
    }).composite(cells.map((input, i) => ({ input, left: (i % 3) * cellWidth, top: Math.floor(i / 3) * cellHeight })))
      .png().toFile(path.join(OUTPUT, '09-all-hero-slides.png'));
  }

  await browser.close();
  fs.mkdirSync(path.join(OUTPUT, 'image-fit'), { recursive: true });
  fs.writeFileSync(path.join(OUTPUT, 'image-fit/viewport-metrics.json'), JSON.stringify({ errors, metrics }, null, 2));
  console.log(`pageErrors=${errors.length}; screenshots=${metrics.length}`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
