const https = require('https');

async function searchExact(term) {
  const url = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(term) + '&srnamespace=6&format=json&srlimit=4';
  return new Promise(res => {
    https.get(url, { headers: { 'User-Agent': 'SahuTradersCatalogue/1.0 (info@sahutraders.com)' } }, r => {
      let d = '';
      r.on('data', c => d += c);
      r.on('end', () => {
        try {
          const j = JSON.parse(d);
          res((j.query.search || []).map(s => s.title));
        } catch (e) { res([]); }
      });
    });
  });
}

(async () => {
  const terms = [
    'sand texture close up',
    'yellow sand close up',
    'gravel texture close up',
    'crushed stone aggregate',
    'railway ballast stone',
    'stone quarry dust',
    'dump truck sand delivery'
  ];
  for (const t of terms) {
    const r = await searchExact(t);
    console.log(t, '==>', r);
  }
})();
