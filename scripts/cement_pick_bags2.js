const fs = require('fs');
const path = require('path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'cement-discovered-images.json'), 'utf8'));
for (const [url, info] of Object.entries(data)) {
  if (!/ultratech|dalmia|bangur|jk|acclimited|ambuja/.test(url)) continue;
  console.log('\n===', url);
  if (info.og) console.log('  OG:', info.og);
  info.imgs
    .filter(i => !/fb\.png|ig\.png|yt\.png|linkedin|arrow|Enquiry-Now|base--|armour\.jpeg/i.test(i))
    .slice(0, 6)
    .forEach(i => console.log('  IMG:', i));
}
