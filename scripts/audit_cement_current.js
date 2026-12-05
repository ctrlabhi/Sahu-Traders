const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/products.json'), 'utf8'));
const cement = products.filter(p => p.categorySlug === 'cement');

const byBrand = {};
const byPhoto = { manufacturer: 0, unavailable: 0, other: 0 };
const missingImgBrands = {};

for (const p of cement) {
  const b = p.brand || 'Unbranded';
  byBrand[b] = (byBrand[b] || 0) + 1;
  const img = p.image || (p.images && p.images[0]) || '';
  const hasRealImg = img && !img.includes('photo-unavailable') && fs.existsSync(path.join(ROOT, img));
  if (hasRealImg) byPhoto.manufacturer++;
  else if (img.includes('photo-unavailable') || !img) {
    byPhoto.unavailable++;
    missingImgBrands[b] = (missingImgBrands[b] || 0) + 1;
  } else {
    byPhoto.other++;
  }
}

console.log('Total Cement:', cement.length, '| Visible:', cement.filter(p => !p.catalogueHidden).length);
console.log('By Brand:', byBrand);
console.log('Photo Status:', byPhoto);
console.log('Missing Photo by Brand:', missingImgBrands);
console.log('Cement dirs on disk:', fs.readdirSync(path.join(ROOT, 'assets/images/products/cement')));
