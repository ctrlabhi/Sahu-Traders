const fs = require('fs');
const puppeteer = require('puppeteer-core');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const baseUrl = 'http://127.0.0.1:8888';

(async () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const products = JSON.parse(fs.readFileSync('data/products.json', 'utf8'));
  const ids = ['tile-01', 'cement-01', 'agg-01', 'plumb-01', 'plumb-23', 'elec-17'];

  console.log('--- Featured Products Price/Name Comparison (index.html vs products.json) ---');
  ids.forEach(id => {
    const p = products.find(x => x.id === id);
    const idx = html.indexOf(`data-product-id="${id}"`);
    const chunk = idx > -1 ? html.slice(idx, idx + 1200) : '';
    const titleMatch = chunk.match(/featured-card-title">\s*<a[^>]*>([\s\S]*?)<\/a>/);
    const priceMatch = chunk.match(/featured-card-price">([\s\S]*?)<\/span>/);
    const htmlTitle = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : 'N/A';
    const htmlPrice = priceMatch ? priceMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : 'N/A';
    console.log(`${id}:`);
    console.log(`  HTML: ${htmlTitle} | ${htmlPrice}`);
    console.log(`  JSON: ${p?.name} | Rs. ${p?.price} / ${p?.unit}`);
  });

  const browser = await puppeteer.launch({ executablePath: edgePath, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // Check cart.html actual rendered rows
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.removeItem('sahu_cart'));
  await page.click('.featured-product-card .featured-add-cart-btn');
  await page.goto(`${baseUrl}/cart.html`, { waitUntil: 'networkidle0' });
  const cartRows = await page.evaluate(() => {
    const rows = document.querySelectorAll('.cart-product-cell');
    return {
      count: rows.length,
      firstItem: rows[0]?.innerText.trim(),
      totalText: document.querySelector('.cart-summary, #cartSummary')?.innerText.replace(/\s+/g, ' ').slice(0, 120)
    };
  });
  console.log('\n--- Cart Page Verification ---', cartRows);

  // Check enquiry.html, bulk-enquiry.html, contact.html forms
  for (const formPage of ['enquiry.html', 'bulk-enquiry.html', 'contact.html']) {
    await page.goto(`${baseUrl}/${formPage}`, { waitUntil: 'networkidle0' });
    const formInfo = await page.evaluate(() => {
      const form = document.querySelector('form');
      const requiredInputs = [...document.querySelectorAll('form [required]')].length;
      return { hasForm: !!form, requiredInputs };
    });
    console.log(`Form check (${formPage}):`, formInfo);
  }

  await browser.close();
})();
