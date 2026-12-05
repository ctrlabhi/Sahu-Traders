const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const productsPath = path.join(ROOT, 'data/products.json');
const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

const featured = products.filter(p => p.featured);
fs.writeFileSync(path.join(ROOT, 'data/featured-products.json'), JSON.stringify(featured));

const filesToMinify = [
  'data/products.json',
  'data/simpolo-collections.json',
  'data/simpolo-product-sources.json',
  'data/cement-product-sources.json'
];

for (const rel of filesToMinify) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const before = fs.statSync(full).size;
  const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
  const minified = JSON.stringify(parsed);
  fs.writeFileSync(full, minified);
  const after = fs.statSync(full).size;
  console.log(`${rel}: ${(before / 1024).toFixed(1)} KB -> ${(after / 1024).toFixed(1)} KB (-${(((before - after) / before) * 100).toFixed(1)}%)`);
}
console.log(`data/featured-products.json: ${featured.length} items, ${(fs.statSync(path.join(ROOT, 'data/featured-products.json')).size / 1024).toFixed(1)} KB`);
