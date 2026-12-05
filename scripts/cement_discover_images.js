const https = require('https');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const sources = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cement-product-sources.json'), 'utf8'));

function fetchHtml(url, retries = 2) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      timeout: 15000
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = res.headers.location.startsWith('http')
          ? res.headers.location
          : new URL(res.headers.location, url).href;
        res.resume();
        return resolve(fetchHtml(nextUrl, retries));
      }
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    });
    req.on('error', err => retries > 0 ? resolve(fetchHtml(url, retries - 1)) : resolve({ status: 0, error: err.message, data: '' }));
    req.on('timeout', () => { req.destroy(); retries > 0 ? resolve(fetchHtml(url, retries - 1)) : resolve({ status: 0, error: 'timeout', data: '' }); });
  });
}

async function main() {
  const uniqueUrls = [...new Set(sources.map(s => (s.officialSourceUrl || s.sourceUrl || '').split('#')[0]).filter(u => u && !u.endsWith('.pdf') && !u.endsWith('.ashx')))];
  console.log('Checking official non-PDF URLs:', uniqueUrls.length);
  const out = {};
  for (const url of uniqueUrls) {
    const res = await fetchHtml(url);
    const imgs = [...res.data.matchAll(/<img[^>]+(?:src|data-src)=["']([^"']+)["'][^>]*>/gi)]
      .map(m => {
        try { return new URL(m[1], url).href; } catch { return m[1]; }
      })
      .filter(u => /\.(png|jpe?g|webp)(\?|$)/i.test(u) && !/logo|icon|arrow|facebook|twitter|linkedin|instagram|youtube|whatsapp|favicon/i.test(u));
    const og = res.data.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] || null;
    out[url] = { status: res.status, og, imgs: [...new Set(imgs)].slice(0, 15) };
    console.log(`${res.status} | ${url} | imgs: ${out[url].imgs.length}`);
  }
  fs.writeFileSync(path.join(__dirname, 'cement-discovered-images.json'), JSON.stringify(out, null, 2));
}

main();
