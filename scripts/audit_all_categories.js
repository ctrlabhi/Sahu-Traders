const fs = require('fs');
const puppeteer = require('puppeteer-core');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const baseUrl = 'http://127.0.0.1:8888';

const categories = ['tiles', 'cement', 'sand', 'aggregate', 'bricks', 'steel', 'plumbing', 'electrical'];

(async () => {
  const products = JSON.parse(fs.readFileSync('data/products.json', 'utf8'));
  console.log('=== 1. PRODUCTS.JSON CATEGORY DATA AUDIT ===');
  const dataIssues = [];

  for (const cat of categories) {
    const items = products.filter(p => p.categorySlug === cat);
    const uniqueImgs = new Set();
    let missingImgFile = 0;
    let missingSpecs = 0;
    let missingDesc = 0;
    let invalidPrice = 0;

    items.forEach(p => {
      const img = (p.images && p.images[0]) || p.image;
      if (!img || !fs.existsSync(img)) missingImgFile++;
      else uniqueImgs.add(img);
      if (!p.specifications || Object.keys(p.specifications).length === 0) missingSpecs++;
      if (!p.description || p.description.trim().length < 20) missingDesc++;
      if (p.price !== null && (typeof p.price !== 'number' || p.price <= 0)) invalidPrice++;

      // Cross-category image sanity check (e.g. tile image in cement, tap image in sand, etc.)
      if (img) {
        const imgLower = img.toLowerCase();
        if (cat === 'tiles' && !imgLower.includes('tile')) dataIssues.push({ id: p.id, cat, issue: 'non-tile img: ' + img });
        if (cat === 'cement' && !imgLower.includes('cement')) dataIssues.push({ id: p.id, cat, issue: 'non-cement img: ' + img });
        if (cat === 'sand' && !imgLower.includes('sand')) dataIssues.push({ id: p.id, cat, issue: 'non-sand img: ' + img });
        if (cat === 'aggregate' && !imgLower.includes('agg')) dataIssues.push({ id: p.id, cat, issue: 'non-agg img: ' + img });
        if (cat === 'bricks' && !imgLower.includes('brick') && !imgLower.includes('block') && !imgLower.includes('paver')) dataIssues.push({ id: p.id, cat, issue: 'non-brick img: ' + img });
        if (cat === 'steel' && !imgLower.includes('steel') && !imgLower.includes('tmt') && !imgLower.includes('wire') && !imgLower.includes('mesh')) dataIssues.push({ id: p.id, cat, issue: 'non-steel img: ' + img });
        if (cat === 'plumbing' && !imgLower.includes('plumbing')) dataIssues.push({ id: p.id, cat, issue: 'non-plumbing img: ' + img });
        if (cat === 'electrical' && !imgLower.includes('electrical')) dataIssues.push({ id: p.id, cat, issue: 'non-electrical img: ' + img });
      }
    });

    console.log(`${cat.padEnd(11)} | count: ${String(items.length).padEnd(3)} | uniqueImgs: ${String(uniqueImgs.size).padEnd(3)} | missingFiles: ${missingImgFile} | missingSpecs: ${missingSpecs} | missingDesc: ${missingDesc} | badPrice: ${invalidPrice}`);
  }
  console.log('Cross-category image mismatches:', dataIssues.length, dataIssues.slice(0, 10));

  console.log('\n=== 2. BROWSER TEST OF ALL 8 CATEGORY PAGES + DETAILS ===');
  const browser = await puppeteer.launch({ executablePath: edgePath, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  for (const cat of categories) {
    const errors = [];
    const failedReqs = [];
    page.removeAllListeners('console');
    page.removeAllListeners('pageerror');
    page.removeAllListeners('response');
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('pageerror', err => errors.push(err.toString()));
    page.on('response', res => { if (res.status() >= 400 && res.url().startsWith(baseUrl)) failedReqs.push(`${res.status()} ${res.url()}`); });

    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`${baseUrl}/products.html?category=${cat}`, { waitUntil: 'networkidle0' });

    // Scroll to load all lazy images
    await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll('.product-item-card img')];
      for (const img of imgs) {
        img.scrollIntoView();
        await new Promise(r => setTimeout(r, 20));
      }
      await new Promise(r => setTimeout(r, 400));
    });

    const catResult = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.product-item-card')];
      const brokenImgs = cards.map(c => c.querySelector('img')).filter(img => !img || !img.complete || img.naturalWidth === 0).map(img => img?.getAttribute('src'));
      const subPills = document.querySelectorAll('.subfilter-pill').length;
      const status = document.getElementById('catalogStatus')?.innerText;
      const firstId = cards[0]?.dataset.id;
      const title = document.querySelector('.section-title')?.innerText;
      const overflowDesktop = document.documentElement.scrollWidth > window.innerWidth + 1;
      return {
        title,
        renderedCards: cards.length,
        subPills,
        status,
        firstId,
        brokenImgs,
        overflowDesktop
      };
    });

    // Mobile overflow check
    await page.setViewport({ width: 390, height: 844 });
    const overflowMobile = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

    // Test first product's detail page
    let detailResult = null;
    if (catResult.firstId) {
      await page.setViewport({ width: 1366, height: 768 });
      await page.goto(`${baseUrl}/product-details.html?id=${catResult.firstId}`, { waitUntil: 'networkidle0' });
      detailResult = await page.evaluate(() => {
        const img = document.getElementById('mainGalleryImg');
        const specsRows = document.querySelectorAll('.specs-table tr, .spec-item, table tr').length;
        const h1 = document.querySelector('h1')?.innerText;
        const overflowD = document.documentElement.scrollWidth > window.innerWidth + 1;
        return {
          h1,
          imgOk: img ? (img.complete && img.naturalWidth > 0) : false,
          specsRows,
          overflowD
        };
      });
    }

    console.log(`[${cat}] cards=${catResult.renderedCards} subPills=${catResult.subPills} brokenImgs=${catResult.brokenImgs.length} ovfD=${catResult.overflowDesktop} ovfM=${overflowMobile} errs=${errors.length} reqFails=${failedReqs.length} | detail(${catResult.firstId}): imgOk=${detailResult?.imgOk} specs=${detailResult?.specsRows}`);
    if (catResult.brokenImgs.length || errors.length || failedReqs.length || catResult.overflowDesktop || overflowMobile || !detailResult?.imgOk) {
      console.log('  -> DETAILS:', { brokenImgs: catResult.brokenImgs, errors, failedReqs, detailResult });
    }
  }

  await browser.close();
})();
