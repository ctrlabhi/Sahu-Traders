const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const footerPattern = /<footer class="main-footer-v2(?: site-footer)?"[^>]*>[\s\S]*?<\/footer>/;
const footer = homepage.match(footerPattern)?.[0];
if (!footer?.includes('class="main-footer-v2 site-footer"')) {
  throw new Error('The shared site footer is missing from index.html.');
}

const check = process.argv.includes('--check');
const outdated = [];
for (const file of fs.readdirSync(root, { withFileTypes: true })) {
  if (!file.isFile() || !file.name.endsWith('.html')) continue;
  const location = path.join(root, file.name);
  const original = fs.readFileSync(location, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const stylesheet = '<link rel="stylesheet" href="/css/footer.css">';
  if (!footerPattern.test(original) || !original.includes('</head>')) {
    throw new Error(`Cannot find the footer and page head in ${file.name}.`);
  }
  let updated = original
    .replace(/<!-- =+\s+(?:12\. )?PREMIUM 5-COLUMN DARK NAVY FOOTER\s+=+ -->/, '<!-- Site footer. Edit index.html and run node scripts/sync-footer.cjs. -->')
    .replace(footerPattern, () => footer.replace(/\r?\n/g, newline));
  if (!updated.includes(stylesheet)) {
    updated = updated.replace('</head>', `  ${stylesheet}${newline}</head>`);
  }
  if (updated === original) continue;
  if (check) outdated.push(file.name);
  else fs.writeFileSync(location, updated);
}

if (outdated.length) {
  console.error(`Run node scripts/sync-footer.cjs for ${outdated.join(', ')}.`);
  process.exitCode = 1;
}
