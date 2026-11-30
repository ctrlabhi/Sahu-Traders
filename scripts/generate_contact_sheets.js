/**
 * SAHU TRADERS - VISUAL CONTACT SHEETS GENERATOR
 * Generates visual contact sheets for all product categories:
 * - tiles-contact-sheet.png
 * - cement-contact-sheet.png
 * - sand-contact-sheet.png
 * - aggregate-contact-sheet.png
 * - bricks-contact-sheet.png
 * - steel-contact-sheet.png
 * - plumbing-contact-sheet-01.png
 * - plumbing-contact-sheet-02.png
 * - electrical-contact-sheet-01.png
 * - electrical-contact-sheet-02.png
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const productsPath = path.join(ROOT, 'data', 'products.json');
const outputDir = path.join(ROOT, 'review-screenshots', 'catalogue-audit');
const chromePath = path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

// Define slices for contact sheets
const sheets = [
  { name: 'tiles-contact-sheet.png', title: 'Tiles & Wall Tiles Collection (Simpolo Ceramics & Architectural Slabs)', filter: p => p.categorySlug === 'tiles' },
  { name: 'cement-contact-sheet.png', title: 'Cement & Structural Bonding (UltraTech, ACC, Dalmia, Waterproofing)', filter: p => p.categorySlug === 'cement' },
  { name: 'sand-contact-sheet.png', title: 'River Sand & M-Sand Range (Koelwar, Sone, Ganga, M-Sand)', filter: p => p.categorySlug === 'sand' },
  { name: 'aggregate-contact-sheet.png', title: 'Construction Aggregate & Crushed Blue Metal (Pakur, Mirza Chowki, Sheikhpura)', filter: p => p.categorySlug === 'aggregate' },
  { name: 'bricks-contact-sheet.png', title: 'Red Clay Bricks, Fly Ash Bricks & AAC Autoclaved Aerated Blocks', filter: p => p.categorySlug === 'bricks' },
  { name: 'steel-contact-sheet.png', title: 'TMT Rebars & Structural Steel (Tata Tiscon, Jindal Panther, Kamdhenu Fe550D)', filter: p => p.categorySlug === 'steel' },
  { name: 'plumbing-contact-sheet-01.png', title: 'Plumbing & Sanitary (Part 1: Taps, Basins, Showers & Toilets)', filter: (p, i) => p.categorySlug === 'plumbing' && /taps|basins|toilets|showers/i.test(p.subcategory || '') },
  { name: 'plumbing-contact-sheet-02.png', title: 'Plumbing & Sanitary (Part 2: Pipes, Fittings, Tanks & Drainage)', filter: (p, i) => p.categorySlug === 'plumbing' && !/taps|basins|toilets|showers/i.test(p.subcategory || '') },
  { name: 'electrical-contact-sheet-01.png', title: 'Electrical Items (Part 1: Modular Switches, Sockets & House Wires)', filter: (p, i) => p.categorySlug === 'electrical' && /switches|wires/i.test(p.subcategory || '') },
  { name: 'electrical-contact-sheet-02.png', title: 'Electrical Items (Part 2: Lighting, MCBs, Protection & Accessories)', filter: (p, i) => p.categorySlug === 'electrical' && !/switches|wires/i.test(p.subcategory || '') }
];

function generateHTML(title, items) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #0F172A; color: #F8FAFC; padding: 30px; }
    .header { margin-bottom: 24px; border-bottom: 2px solid #FF7800; padding-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-end; }
    .header h1 { font-size: 24px; color: #FFF; font-weight: 800; }
    .header h1 span { color: #FF7800; }
    .header .meta { font-size: 13px; color: #94A3B8; text-align: right; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    .card { background: #1E293B; border: 1px solid #334155; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; }
    .img-box { width: 100%; height: 180px; background: #0B1120; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
    .img-box img { max-width: 100%; max-height: 100%; object-fit: contain; }
    .badge { position: absolute; top: 8px; left: 8px; background: #FF7800; color: #FFF; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; }
    .info { padding: 12px; display: flex; flex-direction: column; flex: 1; }
    .subcat { font-size: 11px; color: #38BDF8; font-weight: 600; text-transform: uppercase; margin-bottom: 4px; }
    .name { font-size: 13px; font-weight: 700; color: #F1F5F9; line-height: 1.3; margin-bottom: 8px; height: 34px; overflow: hidden; }
    .price-row { display: flex; justify-content: space-between; align-items: baseline; margin-top: auto; padding-top: 8px; border-top: 1px solid #334155; }
    .price { font-size: 13px; font-weight: 800; color: #4ADE80; }
    .unit { font-size: 11px; color: #94A3B8; }
    .img-path { font-size: 9px; color: #64748B; word-break: break-all; margin-top: 4px; font-family: monospace; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Sahu Traders <span>• Catalogue Visual Audit</span></h1>
      <p style="font-size: 14px; color: #CBD5E1; margin-top: 4px;">${title} (${items.length} items)</p>
    </div>
    <div class="meta">
      <div>Kothia, Samastipur, Bihar • Delivery All Over Bihar</div>
      <div>100% Real Authentic Photography • Verified Indicative Rates</div>
    </div>
  </div>
  <div class="grid">
    ${items.map(item => {
      const img = (item.images && item.images[0]) || item.image;
      const webImg = 'http://127.0.0.1:8888/' + img;
      return `
        <div class="card">
          <div class="img-box">
            <span class="badge">${item.brand || 'Verified'}</span>
            <img src="${webImg}" alt="${item.name}">
          </div>
          <div class="info">
            <span class="subcat">${item.subcategory || item.category}</span>
            <div class="name" title="${item.name}">${item.name}</div>
            <div class="price-row">
              <span class="price">${item.price ? 'Rs. ' + item.price : 'On Request'}</span>
              <span class="unit">/ ${item.unit}</span>
            </div>
            <div class="img-path">${img}</div>
          </div>
        </div>
      `;
    }).join('')}
  </div>
</body>
</html>`;
}

async function run() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--allow-file-access-from-files']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 1200, deviceScaleFactor: 1 });

  for (const sheet of sheets) {
    const items = products.filter(sheet.filter);
    console.log(`Generating ${sheet.name} with ${items.length} products...`);
    const html = generateHTML(sheet.title, items);
    await page.setContent(html, { waitUntil: 'load' });
    await page.waitForTimeout ? page.waitForTimeout(600) : new Promise(r => setTimeout(r, 600));

    const outputPath = path.join(outputDir, sheet.name);
    await page.screenshot({ path: outputPath, fullPage: true });
    console.log(`Saved: ${outputPath}`);
  }

  await browser.close();
  console.log('\nAll 10 contact sheets generated successfully in review-screenshots/catalogue-audit/!');
}

run().catch(err => {
  console.error('Error generating contact sheets:', err);
  process.exit(1);
});
