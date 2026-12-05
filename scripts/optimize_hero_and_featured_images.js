const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');

async function optimizeFile(relPath, maxWidth, quality = 78) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return;
  const before = fs.statSync(full).size;
  const buf = fs.readFileSync(full);
  const meta = await sharp(buf).metadata();
  let pipe = sharp(buf);
  if (meta.width && meta.width > maxWidth) {
    pipe = pipe.resize({ width: maxWidth, withoutEnlargement: true });
  }
  const outBuf = await pipe.webp({ quality }).toBuffer();
  if (outBuf.length < before) {
    fs.writeFileSync(full, outBuf);
    console.log(`Optimized ${relPath}: ${(before / 1024).toFixed(1)} KB -> ${(outBuf.length / 1024).toFixed(1)} KB`);
  } else {
    console.log(`Kept ${relPath}: ${(before / 1024).toFixed(1)} KB`);
  }
}

async function main() {
  // Hero banners
  await optimizeFile('assets/images/banners/hero-slide-2.webp', 1100, 78);
  await optimizeFile('assets/images/banners/hero-slide-3.webp', 1100, 78);

  // Oversized featured product images (> 45 KB)
  const featuredCandidates = [
    'assets/images/products/aggregate/aggregate-20mm-blue-metal.webp',
    'assets/images/products/electrical/wires/copper-wire-coil-red.webp',
    'assets/images/products/plumbing/taps/pillar-cock-tap.webp'
  ];
  for (const rel of featuredCandidates) {
    await optimizeFile(rel, 600, 78);
  }
}

main().catch(err => { console.error(err); process.exit(1); });
