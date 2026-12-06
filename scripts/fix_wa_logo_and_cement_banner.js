const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');

const REAL_WA_SVG = `<svg viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="16" fill="#25D366"/>
              <path fill="#FFFFFF" fill-rule="evenodd" clip-rule="evenodd" d="M16 6.5c-5.24 0-9.5 4.25-9.5 9.5 0 1.84.52 3.55 1.43 5L6.7 25.5l4.64-1.22A9.45 9.45 0 0 0 16 25.5c5.24 0 9.5-4.25 9.5-9.5S21.24 6.5 16 6.5zm0 17.36a7.83 7.83 0 0 1-4-.1.1.1 0 0 0-.08 0l-2.74.72.73-2.67a.1.1 0 0 0-.01-.08A7.84 7.84 0 0 1 8.14 16c0-4.33 3.53-7.86 7.86-7.86 4.33 0 7.86 3.53 7.86 7.86 0 4.33-3.53 7.86-7.86 7.86zm4.31-5.88c-.24-.12-1.4-.69-1.62-.77-.22-.08-.38-.12-.54.12-.16.24-.62.77-.76.93-.14.16-.28.18-.52.06-.24-.12-1-.37-1.9-1.17-.7-.63-1.18-1.4-1.32-1.64-.14-.24-.01-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.19-.47-.39-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.52.1.46-.07 1.4-.57 1.6-1.12.2-.55.2-1.02.14-1.12-.06-.1-.22-.16-.46-.28z"/>
            </svg>`;

async function buildCementBanner() {
  const ut = await sharp(path.join(ROOT, 'assets/images/products/cement/ultratech/ultratech-weather-plus-50kg.webp'))
    .resize({ width: 320, height: 420, fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).toBuffer();
  const acc = await sharp(path.join(ROOT, 'assets/images/products/cement/acc/acc-gold.webp'))
    .resize({ width: 290, height: 390, fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).toBuffer();
  const dalmia = await sharp(path.join(ROOT, 'assets/images/products/cement/dalmia/dalmia-dsp-50kg.webp'))
    .resize({ width: 290, height: 390, fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).toBuffer();

  const canvas900 = await sharp({
    create: { width: 900, height: 600, channels: 4, background: { r: 248, g: 250, b: 252, alpha: 1 } }
  })
    .composite([
      { input: acc, left: 40, top: 115 },
      { input: dalmia, left: 570, top: 115 },
      { input: ut, left: 290, top: 85 }
    ])
    .webp({ quality: 86 })
    .toBuffer();

  fs.writeFileSync(path.join(ROOT, 'assets/images/banners/promo-cement-900.webp'), canvas900);
  await sharp(canvas900).resize({ width: 420, height: 280 }).webp({ quality: 84 }).toFile(path.join(ROOT, 'assets/images/banners/promo-cement-420.webp'));
  console.log('Generated real branded promo-cement-900.webp & promo-cement-420.webp');
}

function updateWhatsAppSvg() {
  const pages = [
    'index.html', 'products.html', 'product-details.html', 'cart.html', 'checkout.html',
    'construction-calculators.html', 'about.html', 'contact.html', 'bulk-enquiry.html', 'enquiry.html'
  ];
  for (const f of pages) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    let html = fs.readFileSync(p, 'utf8');
    const updated = html.replace(
      /<div class="whatsapp-icon-wrap">[\s\S]*?<\/div>/g,
      `<div class="whatsapp-icon-wrap">\n            ${REAL_WA_SVG}\n          </div>`
    );
    if (updated !== html) {
      fs.writeFileSync(p, updated);
      console.log('Updated WhatsApp logo ->', f);
    }
  }
}

(async () => {
  await buildCementBanner();
  updateWhatsAppSvg();
})();
