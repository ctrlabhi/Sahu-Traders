const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function getHash(filePath) {
  const content = fs.readFileSync(filePath);
  return crypto.createHash('md5').update(content).digest('hex');
}

function walkDir(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.git' || file === 'scripts' || file === 'sahu-traders' || file === 'review-screenshots') continue;
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath, fileList);
    } else {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

const rootFiles = walkDir('.');
console.log(`Checking ${rootFiles.length} root files against sahu-traders/ directory...`);

let differences = [];
for (const rf of rootFiles) {
  const rel = path.relative('.', rf);
  const nested = path.join('sahu-traders', rel);
  if (!fs.existsSync(nested)) {
    differences.push({ file: rel, status: 'Missing in sahu-traders/' });
  } else {
    const h1 = getHash(rf);
    const h2 = getHash(nested);
    if (h1 !== h2) {
      differences.push({ file: rel, status: 'Hash mismatch' });
    }
  }
}

if (differences.length === 0) {
  console.log('SUCCESS: All files in root and sahu-traders/ are currently 100% identical in content and hash.');
} else {
  console.log('Differences found:', differences);
}
