const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/products.json'), 'utf8'));
const sources = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cement-product-sources.json'), 'utf8'));
const srcMap = Object.fromEntries(sources.map(s => [s.id || s.internalProductId, s]));

const missing = products
  .filter(p => p.categorySlug === 'cement' && !p.catalogueHidden)
  .filter(p => {
    const img = p.image || (p.images && p.images[0]) || '';
    return !img || img.includes('photo-unavailable') || !fs.existsSync(path.join(ROOT, img));
  });

console.log('Visible cement products missing photos:', missing.length);
missing.forEach(p => {
  const s = srcMap[p.id] || {};
  console.log(`${p.id} | ${p.brand} | ${p.name} | src: ${s.officialSourceUrl || s.sourceUrl || 'none'}`);
});
