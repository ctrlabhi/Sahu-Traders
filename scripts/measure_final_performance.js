const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

async function measurePage(url, isMobile = false, throttle = false) {
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  
  if (isMobile) {
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  } else {
    await page.setViewport({ width: 1440, height: 900 });
  }

  let requestCount = 0;
  let totalBytes = 0;
  const requestsByType = {};

  const client = await page.target().createCDPSession();
  await client.send('Network.enable');

  if (throttle) {
    // Simulate Slow 4G: 400ms RTT, 400kbps down, 400kbps up
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 400,
      downloadThroughput: (400 * 1024) / 8,
      uploadThroughput: (400 * 1024) / 8,
      connectionType: 'cellular3g'
    });
    // CPU throttling 4x
    await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }

  page.on('response', async res => {
    requestCount++;
    const headers = res.headers();
    const len = parseInt(headers['content-length'] || '0', 10);
    totalBytes += len;
    const type = res.request().resourceType();
    requestsByType[type] = (requestsByType[type] || 0) + 1;
  });

  const startTime = Date.now();
  await page.goto(url, { waitUntil: 'load' });
  const loadTime = Date.now() - startTime;

  const perfMetrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const paint = performance.getEntriesByType('paint');
    const fcpEntry = paint.find(p => p.name === 'first-contentful-paint');
    
    return {
      domContentLoaded: nav ? Math.round(nav.domContentLoadedEventEnd - nav.startTime) : null,
      loadEvent: nav ? Math.round(nav.loadEventEnd - nav.startTime) : null,
      fcp: fcpEntry ? Math.round(fcpEntry.startTime) : null,
      domNodes: document.querySelectorAll('*').length
    };
  });

  await browser.close();

  return {
    url,
    isMobile,
    throttle,
    loadTimeMs: loadTime,
    domContentLoadedMs: perfMetrics.domContentLoaded,
    fcpMs: perfMetrics.fcp,
    domNodes: perfMetrics.domNodes,
    requestCount,
    totalBytesKb: Math.round(totalBytes / 1024),
    requestsByType
  };
}

(async () => {
  console.log('--- Measuring Final Post-Optimization Performance ---');
  const desktop = await measurePage('http://127.0.0.1:8888/index.html', false, false);
  console.log('Desktop (Unthrottled):', desktop);

  const mobileSlow = await measurePage('http://127.0.0.1:8888/index.html', true, true);
  console.log('Mobile (Slow 4G + CPU 4x Throttled):', mobileSlow);

  fs.writeFileSync(
    path.join(__dirname, 'final_perf.json'),
    JSON.stringify({ desktop, mobileSlow }, null, 2)
  );
  console.log('Saved final_perf.json');
})();
