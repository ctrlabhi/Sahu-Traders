const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 8899;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg']);

function startServer() {
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    let relPath = decodeURIComponent(cleanUrl === '/' ? '/index.html' : cleanUrl);
    const fullPath = path.join(ROOT, relPath);
    if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const ae = req.headers['accept-encoding'] || '';
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' || ext === '.json' ? 'public, max-age=0, must-revalidate' : 'public, max-age=3600'
    };
    if (COMPRESSIBLE.has(ext) && ae.includes('gzip')) {
      headers['Content-Encoding'] = 'gzip';
      res.writeHead(200, headers);
      fs.createReadStream(fullPath).pipe(zlib.createGzip()).pipe(res);
    } else {
      res.writeHead(200, headers);
      fs.createReadStream(fullPath).pipe(res);
    }
  });
  return new Promise(resolve => server.listen(PORT, '127.0.0.1', () => resolve(server)));
}

function median(arr) {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

async function measureOnce(browser, { urlPath, mobile, cpuRate, networkProfile, warm = false }) {
  const page = await browser.newPage();
  const cdp = await page.target().createCDPSession();
  await cdp.send('Performance.enable');
  await cdp.send('Network.enable');

  if (!warm) {
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  }
  if (cpuRate > 1) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
  }
  if (networkProfile) {
    await cdp.send('Network.emulateNetworkConditions', networkProfile);
  }

  await page.setViewport(mobile ? { width: 390, height: 844, isMobile: true } : { width: 1366, height: 768 });

  await page.evaluateOnNewDocument(() => {
    window.__perf = { fcp: 0, lcp: 0, cls: 0, longTasks: [] };
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) {
        if (e.name === 'first-contentful-paint') window.__perf.fcp = e.startTime;
      }
    }).observe({ type: 'paint', buffered: true });
    new PerformanceObserver(list => {
      const entries = list.getEntries();
      if (entries.length) window.__perf.lcp = entries[entries.length - 1].startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) {
        if (!e.hadRecentInput) window.__perf.cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) {
        if (e.duration > 50) window.__perf.longTasks.push({ start: e.startTime, dur: e.duration });
      }
    }).observe({ type: 'longtask', buffered: true });
  });

  const netStats = { requests: 0, totalBytes: 0, htmlBytes: 0, cssBytes: 0, jsBytes: 0, imgBytes: 0, jsonBytes: 0, fontBytes: 0 };
  const reqUrls = new Map();
  cdp.on('Network.requestWillBeSent', e => {
    reqUrls.set(e.requestId, e.request.url);
  });
  cdp.on('Network.loadingFinished', e => {
    const url = reqUrls.get(e.requestId) || '';
    if (!url.startsWith(`http://127.0.0.1:${PORT}`)) return;
    netStats.requests++;
    const b = e.encodedDataLength || 0;
    netStats.totalBytes += b;
    const clean = url.split('?')[0].toLowerCase();
    if (clean.endsWith('.html') || clean.endsWith('/')) netStats.htmlBytes += b;
    else if (clean.endsWith('.css')) netStats.cssBytes += b;
    else if (clean.endsWith('.js')) netStats.jsBytes += b;
    else if (clean.endsWith('.json')) netStats.jsonBytes += b;
    else if (clean.endsWith('.woff2') || clean.endsWith('.ttf')) netStats.fontBytes += b;
    else if (/\.(webp|png|jpg|jpeg|svg|avif)$/.test(clean)) netStats.imgBytes += b;
  });

  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${PORT}${urlPath}`, { waitUntil: 'networkidle2', timeout: 180000 });
  await new Promise(r => setTimeout(r, 800));
  const loadMs = Date.now() - t0;

  const perfData = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const domNodes = document.querySelectorAll('*').length;
    const tbt = (window.__perf.longTasks || []).reduce((sum, t) => sum + Math.max(0, t.dur - 50), 0);
    return {
      fcp: Math.round(window.__perf.fcp),
      lcp: Math.round(window.__perf.lcp),
      cls: Number(window.__perf.cls.toFixed(4)),
      tbt: Math.round(tbt),
      ttfb: nav ? Math.round(nav.responseStart - nav.requestStart) : 0,
      domNodes
    };
  });

  const cdpMetrics = await cdp.send('Performance.getMetrics');
  const mMap = Object.fromEntries(cdpMetrics.metrics.map(m => [m.name, m.value]));
  const scriptMs = Math.round((mMap.ScriptDuration || 0) * 1000);

  await page.close();
  return { ...perfData, scriptMs, loadMs, ...netStats };
}

async function run() {
  const outArg = process.argv.find(a => a.startsWith('--out='));
  const outPath = outArg ? path.resolve(ROOT, outArg.slice(6)) : path.join(__dirname, 'perf-baseline.json');

  const server = await startServer();

  // Simulated Fast 4G / Slow 4G profile for mobile (1.6 Mbps down, 750 Kbps up, 150ms latency)
  const mobileNet = { offline: false, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8, latency: 150 };

  const scenarios = [
    { key: 'home_mobile', urlPath: '/index.html', mobile: true, cpuRate: 4, networkProfile: mobileNet },
    { key: 'home_desktop', urlPath: '/index.html', mobile: false, cpuRate: 1, networkProfile: null },
    { key: 'simpolo_mobile', urlPath: '/products.html?category=simpolo', mobile: true, cpuRate: 4, networkProfile: mobileNet },
    { key: 'simpolo_desktop', urlPath: '/products.html?category=simpolo', mobile: false, cpuRate: 1, networkProfile: null }
  ];

  const report = { timestamp: new Date().toISOString(), scenarios: {} };

  try {
    for (const sc of scenarios) {
      const runs = [];
      for (let i = 0; i < 3; i++) {
        console.log(`[audit] ${sc.key} run ${i + 1}...`);
        const browser = await puppeteer.launch({
          executablePath: EDGE_PATH,
          headless: 'new',
          args: ['--no-sandbox', '--disable-gpu']
        });
        try {
          runs.push(await measureOnce(browser, sc));
        } finally {
          await browser.close();
        }
      }
      const keys = Object.keys(runs[0]);
      const med = {};
      for (const k of keys) med[k] = median(runs.map(r => r[k]));
      report.scenarios[sc.key] = { median: med, runs };
      console.log(`${sc.key} median:`, JSON.stringify(med));
    }

    // Measure interactive search & filter latency on products.html?category=simpolo
    const browser = await puppeteer.launch({
      executablePath: EDGE_PATH,
      headless: 'new',
      args: ['--no-sandbox', '--disable-gpu']
    });
    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 1366, height: 768 });
      await page.goto(`http://127.0.0.1:${PORT}/products.html?category=simpolo`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('.product-item-card');

      const tFilter0 = Date.now();
      await page.select('[data-simpolo-facet="collection"]', 'SPECTRA');
      await page.waitForFunction(() => document.querySelector('#catalogStatus')?.textContent.includes('49 models'));
      const filterMs = Date.now() - tFilter0;

      const tSearch0 = Date.now();
      await page.type('#catalogSearchInput', 'salt');
      await page.waitForFunction(() => document.querySelectorAll('.product-item-card').length <= 10);
      const searchMs = Date.now() - tSearch0;

      report.interactions = { filterMs, searchMs };
      console.log('interactions:', JSON.stringify(report.interactions));
      await page.close();
    } finally {
      await browser.close();
    }

    fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
    console.log('Saved audit to', outPath);
  } finally {
    server.close();
  }
}

run().catch(err => { console.error(err); process.exit(1); });
