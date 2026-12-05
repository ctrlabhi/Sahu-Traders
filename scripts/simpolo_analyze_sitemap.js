const fs = require('fs');
const path = require('path');

const stageDir = path.join(__dirname, 'simpolo-staging');
const locs = JSON.parse(fs.readFileSync(path.join(stageDir, 'sitemap_locs.json'), 'utf8'));

const groups = {};
locs.forEach(u => {
  const p = new URL(u).pathname.split('/').filter(Boolean);
  const key = p.slice(0, 2).join('/');
  groups[key] = (groups[key] || 0) + 1;
});
console.log('Top 25 URL groups:', Object.entries(groups).sort((a, b) => b[1] - a[1]).slice(0, 25));

const tileDetails = locs.filter(u => u.includes('/tiles/') && u.split('/').length >= 6);
const bathwareDetails = locs.filter(u => u.includes('/bathware/') && u.split('/').length >= 6);
const tileProducts = locs.filter(u => u.includes('/tiles/product') || u.includes('/product/'));
const collections = locs.filter(u => u.includes('/collection'));

console.log('tileDetails (>=6 slashes):', tileDetails.length, tileDetails.slice(0, 8));
console.log('bathwareDetails (>=6 slashes):', bathwareDetails.length, bathwareDetails.slice(0, 8));
console.log('collections:', collections.length, collections.slice(0, 12));

['product-gallery.html', 'bathware.html'].forEach(f => {
  const html = fs.readFileSync(path.join(stageDir, f), 'utf8');
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  console.log(f, 'has __NEXT_DATA__:', !!m);
  if (m) {
    const data = JSON.parse(m[1]);
    console.log('  pageProps keys:', Object.keys(data.props?.pageProps || {}));
    fs.writeFileSync(path.join(stageDir, f.replace('.html', '-nextdata.json')), JSON.stringify(data.props?.pageProps || {}, null, 2));
  }
});
