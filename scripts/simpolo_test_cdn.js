const https = require('https');

function head(url) {
  return new Promise(resolve => {
    const req = https.request(url, { method: 'HEAD', timeout: 10000 }, res => {
      resolve({ url, status: res.statusCode, ct: res.headers['content-type'], len: res.headers['content-length'] });
    });
    req.on('error', e => resolve({ url, error: e.message }));
    req.on('timeout', () => { req.destroy(); resolve({ url, error: 'timeout' }); });
    req.end();
  });
}

(async () => {
  const paths = [
    'https://simpolo-web.s3.ap-south-1.amazonaws.com/uploads/imports/tiles/products/INMATA10294/SPECTRA-SALT_1200x1200.jpg',
    'https://admin.simpolo.com/uploads/imports/tiles/products/INMATA10294/SPECTRA-SALT_1200x1200.jpg',
    'https://simpolo-web.s3.ap-south-1.amazonaws.com/uploads/imports/bathware/products/60004S/1629091504_01_Sandoz-Preview.jpg',
    'https://admin.simpolo.com/uploads/imports/bathware/products/60004S/1629091504_01_Sandoz-Preview.jpg',
    'https://admin.simpolo.com/uploads/media/logo/black-logo-400-x-252.png'
  ];
  for (const p of paths) console.log(await head(p));
})();
