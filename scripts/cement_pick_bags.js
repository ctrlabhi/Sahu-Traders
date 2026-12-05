const fs = require('fs');
const path = require('path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'cement-discovered-images.json'), 'utf8'));
for (const [url, info] of Object.entries(data)) {
  if (/jswcement/.test(url)) continue; // already has 100% photos
  console.log('\n===', url);
  if (info.og) console.log('  OG:', info.og);
  info.imgs.forEach(i => console.log('  IMG:', i));
}
