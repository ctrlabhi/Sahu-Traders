const https = require('https');
const fs = require('fs');
const path = require('path');

function fetchText(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      timeout: 20000
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = res.headers.location.startsWith('http')
          ? res.headers.location
          : new URL(res.headers.location, url).href;
        return resolve(fetchText(nextUrl));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
  });
}

function extractNextData(html) {
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) return null;
  return JSON.parse(m[1]);
}

async function main() {
  const outDir = path.join(__dirname, 'simpolo-staging');
  fs.mkdirSync(outDir, { recursive: true });

  const targets = [
    { name: 'sample-collection', url: 'https://www.simpolo.com/tiles/collection/spectra' },
    { name: 'sample-tile', url: 'https://www.simpolo.com/product-detail/spectra-salt' },
    { name: 'sample-bathware', url: 'https://www.simpolo.com/bathware/product-detail/sandoz' }
  ];

  for (const t of targets) {
    console.log('=== Fetching:', t.url);
    const res = await fetchText(t.url);
    console.log('Status:', res.status, 'Length:', res.data.length);
    const nd = extractNextData(res.data);
    if (!nd) {
      console.log('No __NEXT_DATA__ found!');
      continue;
    }
    const pageProps = nd.props && nd.props.pageProps ? nd.props.pageProps : {};
    fs.writeFileSync(path.join(outDir, `${t.name}.json`), JSON.stringify(pageProps, null, 2));
    console.log('Saved:', `${t.name}.json`, 'Top keys:', Object.keys(pageProps));
    // Also check image URLs in HTML to confirm CDN/base URL
    const imgMatches = [...res.data.matchAll(/https?:\/\/[^"'\s>]+uploads\/media\/[^"'\s>]+/g)].map(m => m[0]);
    const uniqueImgs = [...new Set(imgMatches)].slice(0, 5);
    console.log('Sample full image URLs in HTML:', uniqueImgs);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
