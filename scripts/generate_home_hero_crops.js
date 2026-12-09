const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT, 'assets/images/hero');
const WIDTHS = [480, 800, 1280];

const heroImages = [
  { name: 'hero-showroom', source: 'assets/images/shop/optimized/sahu-traders-storefront-1600.avif' },
  { name: 'hero-reception', source: 'assets/images/shop/optimized/showroom-reception-1-1280.webp' },
  { name: 'hero-lounge', source: 'assets/images/shop/optimized/showroom-reception-2-1280.webp' },
  { name: 'hero-tiles', source: 'assets/images/shop/optimized/tiles-and-bathware-showroom.webp' },
  { name: 'hero-bathroom', source: 'assets/images/shop/optimized/bathroom-hero-landscape.webp' },
  { name: 'hero-cement', source: 'assets/images/banners/hero-slide-3.webp' }
];

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  for (const item of heroImages) {
    const sourcePath = path.join(ROOT, item.source);
    if (!fs.existsSync(sourcePath)) throw new Error(`Missing hero source: ${item.source}`);

    const source = fs.readFileSync(sourcePath);
    const metadata = await sharp(source).metadata();
    console.log(`${item.name}: keeping full ${metadata.width}x${metadata.height} source frame`);

    for (const width of WIDTHS) {
      await sharp(source)
        .resize({ width, fit: 'inside' })
        .webp({ quality: 84, effort: 6 })
        .toFile(path.join(OUTPUT_DIR, `${item.name}-${width}.webp`));
    }
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
