const https = require('https');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Helper to query Wikimedia Commons
function searchCommons(term) {
  return new Promise((resolve, reject) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=' + 
                encodeURIComponent(term) + '&gsrlimit=5&prop=imageinfo&iiprop=url|mime|size&format=json';
    https.get(url, { headers: { 'User-Agent': 'SahuTradersAudit/1.0 (contact@sahutraders.com)' } }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (!parsed.query || !parsed.query.pages) return resolve([]);
          const pages = Object.values(parsed.query.pages);
          const urls = pages
            .filter(p => p.imageinfo && p.imageinfo[0] && (p.imageinfo[0].mime === 'image/jpeg' || p.imageinfo[0].mime === 'image/png'))
            .map(p => ({
              title: p.title,
              url: p.imageinfo[0].url
            }));
          resolve(urls);
        } catch (e) {
          resolve([]);
        }
      });
    }).on('error', err => resolve([]));
  });
}

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'SahuTradersAudit/1.0' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location, destPath).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error('Status ' + res.statusCode));
      }
      const file = fs.createWriteStream(destPath);
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', reject);
  });
}

(async () => {
  console.log('Testing Wikimedia query for wash basin...');
  const results = await searchCommons('white ceramic wash basin bathroom');
  console.log('Found:', results.length, 'results');
  if (results.length > 0) {
    console.log('Top URL:', results[0].url);
  }
})();
