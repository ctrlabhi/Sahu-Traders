const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);

let missing = 0;
let invalidOrigin = 0;
const seen = new Set();
let dupes = 0;

for (const u of locs) {
  if (!u.startsWith('https://sahutraders.co.in/')) { invalidOrigin++; continue; }
  if (seen.has(u)) dupes++;
  seen.add(u);
  const rel = u.slice('https://sahutraders.co.in'.length);
  let fp;
  if (rel === '/') fp = path.join(ROOT, 'index.html');
  else if (rel.endsWith('/')) fp = path.join(ROOT, rel, 'index.html');
  else fp = path.join(ROOT, rel + '.html');
  if (!fs.existsSync(fp)) {
    missing++;
    if (missing <= 10) console.error('Missing sitemap target:', u, '->', fp);
  }
}

// Check OG image, robots.txt, CNAME, favicons
const requiredFiles = [
  'CNAME',
  'robots.txt',
  'sitemap.xml',
  'privacy-policy.html',
  'terms-of-use.html',
  'assets/images/og/sahu-traders-og-1200x630.jpg',
  'favicon.svg',
  'favicon.ico',
  'favicon-32x32.png',
  'favicon-16x16.png',
  'apple-touch-icon.png'
];
const missingReq = requiredFiles.filter(f => !fs.existsSync(path.join(ROOT, f)));

console.log(JSON.stringify({
  sitemapUrls: locs.length,
  uniqueUrls: seen.size,
  dupes,
  invalidOrigin,
  missingTargets: missing,
  missingReq
}));
if (missing > 0 || invalidOrigin > 0 || dupes > 0 || missingReq.length > 0) process.exit(1);
