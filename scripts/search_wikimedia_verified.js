const https = require('https');
const fs = require('fs');
const path = require('path');

function searchCommons(query) {
  return new Promise((resolve, reject) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(query) + '&srnamespace=6&format=json&srlimit=5';
    const req = https.get(url, { headers: { 'User-Agent': 'SahuTradersQualityAudit/1.0 (info@sahutraders.com)' } }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json.query.search || []);
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
  });
}

function getImageUrl(fileTitle) {
  return new Promise((resolve, reject) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + encodeURIComponent(fileTitle) + '&prop=imageinfo&iiprop=url&iiurlwidth=600&format=json';
    const req = https.get(url, { headers: { 'User-Agent': 'SahuTradersQualityAudit/1.0 (info@sahutraders.com)' } }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const page = Object.values(json.query.pages)[0];
          if (page.imageinfo && page.imageinfo[0]) {
            resolve(page.imageinfo[0].thumburl || page.imageinfo[0].url);
          } else {
            resolve(null);
          }
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
  });
}

async function test() {
  const queries = [
    'crushed stone aggregate',
    'river sand construction',
    'rebar steel',
    'basin tap faucet',
    'water closet toilet',
    'pvc pipe fitting'
  ];

  for (const q of queries) {
    console.log(`\nSearching for: "${q}"...`);
    const results = await searchCommons(q);
    for (const r of results.slice(0, 2)) {
      const imgUrl = await getImageUrl(r.title);
      console.log(`  - ${r.title}: ${imgUrl}`);
    }
  }
}

test().catch(err => console.error('Error:', err));
