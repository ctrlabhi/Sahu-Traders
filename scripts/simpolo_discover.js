const https = require('https');
const fs = require('fs');
const path = require('path');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/json,*/*'
      }
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const next = new URL(res.headers.location, url).href;
        res.resume();
        return resolve(fetchUrl(next));
      }
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve({ status: res.statusCode, url, body: data }));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout: ' + url)); });
  });
}

(async () => {
  const stageDir = path.join(__dirname, 'simpolo-staging');
  if (!fs.existsSync(stageDir)) fs.mkdirSync(stageDir, { recursive: true });

  const robots = await fetchUrl('https://www.simpolo.com/robots.txt');
  console.log('=== robots.txt (www.simpolo.com) ===\n' + robots.body.slice(0, 800));

  const sitemapXml = await fetchUrl('https://www.simpolo.com/sitemap.xml');
  console.log('\n=== sitemap.xml (www.simpolo.com) === status:', sitemapXml.status, 'len:', sitemapXml.body.length);
  if (sitemapXml.status === 200 && sitemapXml.body.includes('<loc>')) {
    const locs = [...sitemapXml.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    console.log('Total sitemap locs:', locs.length);
    fs.writeFileSync(path.join(stageDir, 'sitemap_locs.json'), JSON.stringify(locs, null, 2));
    console.log('Sample locs:', locs.slice(0, 25));
  }

  const gallery = await fetchUrl('https://www.simpolo.com/product-gallery');
  console.log('\n=== product-gallery === status:', gallery.status, 'len:', gallery.body.length);
  fs.writeFileSync(path.join(stageDir, 'product-gallery.html'), gallery.body);

  const bathware = await fetchUrl('https://www.simpolo.com/bathware');
  console.log('\n=== bathware === status:', bathware.status, 'len:', bathware.body.length);
  fs.writeFileSync(path.join(stageDir, 'bathware.html'), bathware.body);

  const netSitemap = await fetchUrl('https://www.simpolo.net/site-map');
  console.log('\n=== simpolo.net/site-map === status:', netSitemap.status, 'len:', netSitemap.body.length);
  fs.writeFileSync(path.join(stageDir, 'simpolo-net-sitemap.html'), netSitemap.body);
})();
