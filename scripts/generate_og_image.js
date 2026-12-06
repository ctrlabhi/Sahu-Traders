const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'images', 'og');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function main() {
  const storefrontPath = path.join(ROOT, 'assets', 'images', 'shop', 'optimized', 'sahu-traders-storefront-1200.avif');
  const bg = await sharp(storefrontPath)
    .resize(1200, 630, { fit: 'cover', position: 'center' })
    .modulate({ brightness: 0.72 })
    .toBuffer();

  const overlaySvg = Buffer.from(`
  <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#061A2B" stop-opacity="0.94"/>
        <stop offset="55%" stop-color="#061A2B" stop-opacity="0.78"/>
        <stop offset="100%" stop-color="#061A2B" stop-opacity="0.25"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <rect x="0" y="0" width="1200" height="8" fill="#FF7900"/>
    <rect x="64" y="72" width="64" height="64" rx="14" fill="#0D2842" stroke="#FF7900" stroke-width="3"/>
    <path d="M96 86 L76 104 H82 V124 H110 V104 H116 Z" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/>
    <text x="146" y="102" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#FF9E44" letter-spacing="2">SAHU TRADERS</text>
    <text x="146" y="130" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" fill="#CBD5E1">Kothia, Samastipur, Bihar - 848122</text>
    <text x="64" y="235" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="800" fill="#FFFFFF">Building Materials</text>
    <text x="64" y="302" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="800" fill="#FF7900">&amp; Tiles Showroom</text>
    <text x="64" y="368" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="500" fill="#E2E8F0">Simpolo Tiles &amp; Bathware • Cement • Sand • Aggregate</text>
    <text x="64" y="405" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="500" fill="#E2E8F0">Bricks • TMT Steel • Plumbing &amp; Sanitaryware</text>
    <rect x="64" y="468" width="380" height="58" rx="10" fill="#FF7900"/>
    <text x="90" y="505" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#FFFFFF">WhatsApp: +91 94300 47804</text>
    <text x="64" y="575" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#94A3B8">https://sahutraders.co.in/</text>
  </svg>`);

  const outJpg = path.join(OUT_DIR, 'sahu-traders-og-1200x630.jpg');
  await sharp(bg)
    .composite([{ input: overlaySvg, top: 0, left: 0 }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(outJpg);

  console.log('Generated OG image:', outJpg, fs.statSync(outJpg).size, 'bytes');
}

main().catch(e => { console.error(e); process.exit(1); });
