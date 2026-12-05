const https = require('https');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');

function fetchBuf(url, retries = 2) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0' },
      timeout: 20000
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return resolve(fetchBuf(new URL(res.headers.location, url).href, retries));
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, buf: Buffer.concat(chunks) }));
    });
    req.on('error', e => retries > 0 ? resolve(fetchBuf(url, retries - 1)) : reject(e));
    req.on('timeout', () => { req.destroy(); retries > 0 ? resolve(fetchBuf(url, retries - 1)) : reject(new Error('timeout')); });
  });
}

const ITEMS = [
  ['assets/images/products/cement/ultratech/ultratech-super-50kg.webp', 'https://www.ultratechcement.com/content/ultratechcement/in/en/home/for-homebuilders/products/overview/ultratech-super/_jcr_content/root/container/container_copy/container_267731970_/teaser.coreimg.png/1707274350397/super.png'],
  ['assets/images/products/cement/ultratech/ultratech-ppc-50kg.webp', 'https://www.ultratechcement.com/content/ultratechcement/in/en/home/for-homebuilders/products/overview/ppc/_jcr_content/root/container/container/container_267731970_/teaser.coreimg.png/1786966964993/yellwobioy.png'],
  ['assets/images/products/cement/ultratech/ultratech-premium-50kg.webp', 'https://www.ultratechcement.com/content/ultratechcement/in/en/home/for-homebuilders/products/overview/ultratech-premium/_jcr_content/root/container/container_copy_copy/container_267731970_/teaser.coreimg.png/1707274352158/premium.png'],
  ['assets/images/products/cement/ultratech/ultratech-weather-plus-50kg.webp', 'https://www.ultratechcement.com/content/ultratechcement/in/en/home/for-homebuilders/products/ultratech-building-solution/ultratech-weather-plus/_jcr_content/root/container/container_181469918/teaser_31344578_copy.coreimg.jpeg/1786966250477/weather-plus-product-image--580-x-500pixels.jpeg'],
  ['assets/images/products/cement/ultratech/ultratech-opc-50kg.webp', 'https://www.ultratechcement.com/content/ultratechcement/in/en/home/for-homebuilders/products/overview/opc/_jcr_content/root/container/container/container_copy_copy/teaser.coreimg.png/1786966901000/opc.png'],
  ['assets/images/products/cement/dalmia/dalmia-dsp-50kg.webp', 'https://www.dalmiacement.com/assets/images/products/dsp-cement.png'],
  ['assets/images/products/cement/dalmia/dalmia-cement-50kg.webp', 'https://www.dalmiacement.com/assets/images/products/dalmia-cement.png'],
  ['assets/images/products/cement/dalmia/dalmia-konark-50kg.webp', 'https://www.dalmiacement.com/assets/images/products/konark-cement.png'],
  ['assets/images/products/cement/dalmia/dalmia-weather365-50kg.webp', 'https://www.dalmiacement.com/assets/images/products/weather365-banner.png'],
  ['assets/images/products/cement/other-brands/birla-white-cement.webp', 'https://cms.birlawhite.com/uploads/Whitecement_Category_30ec077409.jpg'],
  ['assets/images/products/cement/jk-cement/jk-whitemaxx.webp', 'https://www.jkcement.com/upload/whiteMaxx/1.-WhiteMaxX_75H1634553891.png'],
  ['assets/images/products/cement/jk-lakshmi/jk-lakshmi-pro-plus-50kg.webp', 'https://www.jklakshmicement.com/wp-content/themes/jk-laxmi/images/Jk-Lakshni-Pro-Plus-Cement.webp'],
  ['assets/images/products/cement/jk-lakshmi/jk-lakshmi-green-pro-50kg.webp', 'https://www.jklakshmicement.com/wp-content/themes/jk-laxmi/images/green-pro-lc3.jpg'],
  ['assets/images/products/cement/mp-birla/mp-birla-samrat-advanced-50kg.webp', 'https://www.mpbirlacement.com/wp-content/uploads/2023/06/product2.8.png'],
  ['assets/images/products/cement/mp-birla/mp-birla-srpc-chetak-50kg.webp', 'https://www.mpbirlacement.com/wp-content/uploads/2023/06/chetak-banner-jpg.webp']
];

(async () => {
  for (const [rel, url] of ITEMS) {
    const dest = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    try {
      const res = await fetchBuf(url);
      if (res.status !== 200) {
        console.log('FAIL', res.status, rel);
        continue;
      }
      await sharp(res.buf)
        .resize({ width: 700, height: 700, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 84 })
        .toFile(dest);
      const thumbDest = dest.replace('.webp', '-thumb.webp');
      await sharp(res.buf)
        .resize({ width: 360, height: 360, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(thumbDest);
      console.log('OK', rel, (fs.statSync(dest).size / 1024).toFixed(1), 'KB');
    } catch (e) {
      console.log('ERR', rel, e.message);
    }
  }
})();
