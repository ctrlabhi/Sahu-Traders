const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const matches = [...html.matchAll(/(?:src|href)=["'](assets\/[^"']+)["']/g)].map(m => m[1]);
const unique = [...new Set(matches)];
const sized = unique.map(rel => {
  const full = path.join(ROOT, rel);
  return { rel, sizeKB: fs.existsSync(full) ? Math.round(fs.statSync(full).size / 1024) : -1 };
}).sort((a, b) => b.sizeKB - a.sizeKB);

console.log('Top assets referenced in index.html:');
sized.slice(0, 20).forEach(x => console.log(`${x.sizeKB} KB\t${x.rel}`));
