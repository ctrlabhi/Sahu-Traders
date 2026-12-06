const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const svgPath = path.join(ROOT, 'favicon.svg');

function buildIcoFromPng(pngBuf, size = 32) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // ICO
  header.writeUInt16LE(1, 4); // 1 image
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size === 256 ? 0 : size, 0);
  entry.writeUInt8(size === 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(pngBuf.length, 8);
  entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, pngBuf]);
}

(async () => {
  const svg = fs.readFileSync(svgPath);
  await sharp(svg).resize(16, 16).png().toFile(path.join(ROOT, 'favicon-16x16.png'));
  const png32 = await sharp(svg).resize(32, 32).png().toBuffer();
  fs.writeFileSync(path.join(ROOT, 'favicon-32x32.png'), png32);
  fs.writeFileSync(path.join(ROOT, 'favicon.ico'), buildIcoFromPng(png32, 32));
  console.log('Generated favicon-16x16.png, favicon-32x32.png, favicon.ico');

  const publicCanonicals = {
    'index.html': 'https://sahutraders.netlify.app/',
    'products.html': 'https://sahutraders.netlify.app/products.html',
    'product-details.html': 'https://sahutraders.netlify.app/product-details.html',
    'construction-calculators.html': 'https://sahutraders.netlify.app/construction-calculators.html',
    'about.html': 'https://sahutraders.netlify.app/about.html',
    'contact.html': 'https://sahutraders.netlify.app/contact.html',
    'bulk-enquiry.html': 'https://sahutraders.netlify.app/bulk-enquiry.html',
    'enquiry.html': 'https://sahutraders.netlify.app/enquiry.html'
  };

  const iconBlock = `<link rel="icon" type="image/svg+xml" href="favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="favicon-16x16.png">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">`;

  for (const [file, canon] of Object.entries(publicCanonicals)) {
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full)) continue;
    let html = fs.readFileSync(full, 'utf8');
    if (!html.includes('favicon-32x32.png')) {
      html = html.replace('<link rel="icon" type="image/svg+xml" href="favicon.svg">', iconBlock);
    }
    if (!html.includes('rel="canonical"')) {
      html = html.replace('</head>', `  <link rel="canonical" href="${canon}">\n</head>`);
    }
    fs.writeFileSync(full, html);
    console.log('Updated icons & canonical ->', file);
  }
})();
