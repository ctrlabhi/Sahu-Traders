const puppeteer = require('puppeteer-core');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const viewports = [
  { name: 'Mobile-320', width: 320, height: 600 },
  { name: 'Mobile-390', width: 390, height: 844 },
  { name: 'Tablet-768', width: 768, height: 1024 },
  { name: 'Laptop-1024', width: 1024, height: 768 },
  { name: 'Laptop-1366', width: 1366, height: 768 },
  { name: 'Desktop-1440', width: 1440, height: 900 },
  { name: 'Desktop-1920', width: 1920, height: 1080 }
];

const pages = [
  { name: 'Home', url: 'http://127.0.0.1:8888/index.html' },
  { name: 'Products', url: 'http://127.0.0.1:8888/products.html' },
  { name: 'Product-Details', url: 'http://127.0.0.1:8888/product-details.html?id=tile-01' },
  { name: 'Cart', url: 'http://127.0.0.1:8888/cart.html' },
  { name: 'Enquiry', url: 'http://127.0.0.1:8888/enquiry.html' },
  { name: 'Bulk-Enquiry', url: 'http://127.0.0.1:8888/bulk-enquiry.html' },
  { name: 'About', url: 'http://127.0.0.1:8888/about.html' },
  { name: 'Contact', url: 'http://127.0.0.1:8888/contact.html' }
];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const results = [];
  let totalIssues = 0;

  for (const p of pages) {
    const pageErrors = [];
    page.removeAllListeners('pageerror');
    page.removeAllListeners('console');
    
    page.on('pageerror', err => pageErrors.push(err.toString()));
    page.on('console', msg => {
      if (msg.type() === 'error') pageErrors.push(msg.text());
    });

    console.log(`Auditing ${p.name}...`);

    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await page.goto(p.url, { waitUntil: 'networkidle0' });

      const check = await page.evaluate((expectedWidth) => {
        const docWidth = document.documentElement.scrollWidth;
        const bodyWidth = document.body.scrollWidth;
        const innerWidth = window.innerWidth;
        const hasHorizontalOverflow = docWidth > innerWidth + 1; // 1px tolerance for subpixel
        
        // Find overflowing elements if any
        let badEl = null;
        if (hasHorizontalOverflow) {
          const all = document.querySelectorAll('*');
          for (const el of all) {
            const rect = el.getBoundingClientRect();
            if (rect.right > innerWidth + 2) {
              badEl = `${el.tagName}.${el.className || ''}#${el.id || ''} (right: ${Math.round(rect.right)}px)`;
              break;
            }
          }
        }

        return {
          innerWidth,
          docWidth,
          bodyWidth,
          hasHorizontalOverflow,
          badEl
        };
      }, vp.width);

      if (check.hasHorizontalOverflow) {
        totalIssues++;
        console.warn(`  [OVERFLOW] ${p.name} @ ${vp.name} (${vp.width}px): docWidth=${check.docWidth}, bad element: ${check.badEl}`);
      }

      results.push({
        page: p.name,
        viewport: vp.name,
        width: vp.width,
        overflow: check.hasHorizontalOverflow,
        badEl: check.badEl,
        errors: pageErrors.length
      });
    }

    if (pageErrors.length > 0) {
      console.warn(`  [ERRORS] ${p.name} had ${pageErrors.length} console/page errors:`, pageErrors);
    }
  }

  await browser.close();
  console.log(`\nAudit completed! Total overflow issues: ${totalIssues}`);
})();
