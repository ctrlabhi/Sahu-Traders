const https = require('https');
const fs = require('fs');
const path = require('path');

function fetchText(url, retries = 2) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      timeout: 35000
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = res.headers.location.startsWith('http')
          ? res.headers.location
          : new URL(res.headers.location, url).href;
        return resolve(fetchText(nextUrl, retries));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    });
    req.on('error', err => {
      if (retries > 0) return resolve(fetchText(url, retries - 1));
      reject(err);
    });
    req.on('timeout', () => {
      req.destroy();
      if (retries > 0) return resolve(fetchText(url, retries - 1));
      reject(new Error('Timeout'));
    });
  });
}

async function main() {
  const outDir = path.join(__dirname, 'simpolo-staging');
  const locs = JSON.parse(fs.readFileSync(path.join(outDir, 'sitemap_locs.json'), 'utf8'));
  const tileUrl = locs.find(u => u.includes('/product-detail/') && !u.includes('/bathware/'));
  const bathUrl = locs.find(u => u.includes('/bathware/product-detail/'));
  console.log('Picking tileUrl:', tileUrl);
  console.log('Picking bathUrl:', bathUrl);

  for (const [name, url] of [['sample-tile', tileUrl], ['sample-bathware', bathUrl]]) {
    const res = await fetchText(url);
    console.log(name, 'status:', res.status, 'len:', res.data.length);
    const m = res.data.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
    if (m) {
      const nd = JSON.parse(m[1]);
      const pageProps = nd.props && nd.props.pageProps ? nd.props.pageProps : {};
      fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(pageProps, null, 2));
      console.log('Saved', `${name}.json`, 'Top keys:', Object.keys(pageProps));
      const imgMatches = [...res.data.matchAll(/https?:\/\/[^"'\s>]+uploads\/media\/[^"'\s>]+/g)].map(x => x[0]);
      console.log('Sample imgs:', [...new Set(imgMatches)].slice(0, 6));
    }
  }
}

main().catch(err => { console.error(err); process.exit(1); });
