const fs = require('fs');
const path = require('path');

function getAllFiles(dir, exts, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (file !== 'node_modules' && file !== '.git') {
        getAllFiles(fullPath, exts, fileList);
      }
    } else {
      const ext = path.extname(file).toLowerCase();
      if (exts.includes(ext)) {
        fileList.push(fullPath);
      }
    }
  }
  return fileList;
}

const codeFiles = [
  ...getAllFiles('css', ['.css']),
  ...getAllFiles('js', ['.js']),
  ...getAllFiles('.', ['.html', '.json', '.xml', '.txt'])
];

let allCodeText = '';
codeFiles.forEach(f => {
  allCodeText += fs.readFileSync(f, 'utf8') + '\n';
});

const assetFiles = getAllFiles('assets', ['.webp', '.jpg', '.png', '.svg', '.jpeg']);
const unused = [];
const used = [];

assetFiles.forEach(assetPath => {
  const norm = assetPath.replace(/\\/g, '/');
  const base = path.basename(norm);
  // Check if relative path or basename is present
  if (allCodeText.includes(norm) || allCodeText.includes(base)) {
    used.push(norm);
  } else {
    unused.push(norm);
  }
});

console.log(`Total Assets scanned: ${assetFiles.length}`);
console.log(`Used Assets: ${used.length}`);
console.log(`Unreferenced Assets: ${unused.length}`);
if (unused.length > 0) {
  console.log('Sample Unreferenced:', unused.slice(0, 10));
}

fs.writeFileSync(
  'scripts/unused_assets_report.json',
  JSON.stringify({ total: assetFiles.length, used: used.length, unusedCount: unused.length, unusedList: unused }, null, 2)
);
console.log('Report written to scripts/unused_assets_report.json');
