const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 8899;

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || '/').split('?')[0];
  const fullPath = path.join(ROOT, cleanUrl === '/' ? '/index.html' : cleanUrl);
  if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fullPath)] || 'application/octet-stream' });
  fs.createReadStream(fullPath).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: EDGE_PATH, headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const cdp = await page.target().createCDPSession();
  await cdp.send('Network.enable');
  const reqs = new Map();
  const imgs = [];
  cdp.on('Network.requestWillBeSent', e => reqs.set(e.requestId, e.request.url));
  cdp.on('Network.loadingFinished', e => {
    const url = reqs.get(e.requestId) || '';
    if (/\.(webp|png|jpg|jpeg|svg)/i.test(url)) {
      imgs.push({ url: url.replace(`http://127.0.0.1:${PORT}/`, ''), kb: Math.round((e.encodedDataLength || 0) / 1024) });
    }
  });
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle2' });
  imgs.sort((a, b) => b.kb - a.kb).slice(0, 15).forEach(x => console.log(`${x.kb} KB\t${x.url}`));
  await browser.close();
  server.close();
})();
