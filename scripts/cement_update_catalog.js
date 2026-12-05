const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const productsPath = path.join(ROOT, 'data/products.json');
const featuredPath = path.join(ROOT, 'data/featured-products.json');
const sourcesPath = path.join(ROOT, 'data/cement-product-sources.json');

const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
const sources = JSON.parse(fs.readFileSync(sourcesPath, 'utf8'));

const IMAGE_MAP = {
  'cement-01': 'assets/images/products/cement/ultratech/ultratech-super-50kg.webp',
  'cement-ultratech-ppc': 'assets/images/products/cement/ultratech/ultratech-ppc-50kg.webp',
  'cement-ultratech-premium': 'assets/images/products/cement/ultratech/ultratech-premium-50kg.webp',
  'cement-ultratech-weather-plus': 'assets/images/products/cement/ultratech/ultratech-weather-plus-50kg.webp',
  'cement-ultratech-opc-43': 'assets/images/products/cement/ultratech/ultratech-opc-50kg.webp',
  'cement-ultratech-opc-53': 'assets/images/products/cement/ultratech/ultratech-opc-50kg.webp',
  'cement-03': 'assets/images/products/cement/dalmia/dalmia-dsp-50kg.webp',
  'cement-dalmia-rcf': 'assets/images/products/cement/dalmia/dalmia-cement-50kg.webp',
  'cement-dalmia-opc-43': 'assets/images/products/cement/dalmia/dalmia-cement-50kg.webp',
  'cement-dalmia-opc-53': 'assets/images/products/cement/dalmia/dalmia-cement-50kg.webp',
  'cement-dalmia-konark': 'assets/images/products/cement/dalmia/dalmia-konark-50kg.webp',
  'cement-dalmia-weather365': 'assets/images/products/cement/dalmia/dalmia-weather365-50kg.webp',
  'cement-08': 'assets/images/products/cement/other-brands/birla-white-cement.webp',
  'cement-birla-white-1': 'assets/images/products/cement/other-brands/birla-white-cement.webp',
  'cement-birla-white-5': 'assets/images/products/cement/other-brands/birla-white-cement.webp',
  'cement-birla-white-50': 'assets/images/products/cement/other-brands/birla-white-cement.webp',
  'cement-jk-whitemaxx': 'assets/images/products/cement/jk-cement/jk-whitemaxx.webp',
  'cement-jk-lakshmi-green-pro': 'assets/images/products/cement/jk-lakshmi/jk-lakshmi-green-pro-50kg.webp',
  'cement-mp-birla-samrat-advanced': 'assets/images/products/cement/mp-birla/mp-birla-samrat-advanced-50kg.webp',
  'cement-mp-birla-srpc-chetak': 'assets/images/products/cement/mp-birla/mp-birla-srpc-chetak-50kg.webp'
};

let updatedCount = 0;
for (const p of products) {
  const img = IMAGE_MAP[p.id];
  if (!img || !fs.existsSync(path.join(ROOT, img))) continue;
  const thumb = img.replace('.webp', '-thumb.webp');
  p.image = img;
  p.images = [img];
  p.thumbnail = fs.existsSync(path.join(ROOT, thumb)) ? thumb : img;
  p.imageProvenance = 'Manufacturer packaging';
  if (p.cement) p.cement.photo = 'manufacturer';
  updatedCount++;
}

for (const s of sources) {
  const id = s.id || s.internalProductId;
  const img = IMAGE_MAP[id];
  if (img) {
    s.localImage = img;
    s.imagePermissionStatus = 'official_manufacturer_asset';
    s.verifiedAt = '2026-12-05';
  }
}

const featured = products.filter(p => p.featured);
fs.writeFileSync(productsPath, JSON.stringify(products));
fs.writeFileSync(featuredPath, JSON.stringify(featured));
fs.writeFileSync(sourcesPath, JSON.stringify(sources));

console.log('Updated cement product photos:', updatedCount);
