const fs = require('fs');
const path = require('path');
const http = require('http');
const puppeteer = require('puppeteer-core');

const Order = require('../js/order-summary.js');
const WhatsApp = require('../js/whatsapp-order.js');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const baseUrl = 'http://127.0.0.1:8899';

function startLocalServer() {
  return new Promise(resolve => {
    const { spawn } = require('child_process');
    const srv = spawn('node', ['scripts/server.js'], {
      env: { ...process.env, PORT: '8899' },
      stdio: 'ignore'
    });
    setTimeout(() => resolve(srv), 1000);
  });
}

(async () => {
  const srv = await startLocalServer();

  // 1. Unit tests on calculations, units, amount in words, and WhatsApp message
  console.log('=== 1. CALCULATION & WHATSAPP UNIT TESTS ===');
  const sampleItems = [
    { id: 'tile-01', name: 'Simpolo Carrara White Glazed Vitrified Tiles (600x1200mm)', brand: 'Simpolo', category: 'Tiles & Wall Tiles', price: 85, unit: 'Sq. Ft.', quantity: 500 },
    { id: 'cement-01', name: 'UltraTech Super Portland Pozzolana Cement (PPC 50kg)', brand: 'UltraTech', category: 'Cement', price: 390, unit: 'Bag', quantity: 50 },
    { id: 'steel-01', name: 'TMT Steel Bar 12mm', brand: 'Standard Commercial', category: 'Steel & TMT', price: 62000, unit: 'Ton', quantity: 1.5 }
  ];
  const sum = Order.summarizeOrder(sampleItems);
  const expectedTotal = (85 * 500) + (390 * 50) + (62000 * 1.5); // 42500 + 19500 + 93000 = 155000
  console.log('Subtotal:', sum.subtotal, 'Expected:', expectedTotal, 'Match:', sum.subtotal === expectedTotal);
  console.log('Words:', Order.amountInWordsINR(sum.subtotal));
  console.log('Bihar districts count:', Order.BIHAR_DISTRICTS.length);

  const meta1 = Order.createOrderMeta(sum.items, { fullName: 'Ramesh Kumar', mobile: '9876543210', deliveryMethod: 'delivery', address: 'Main Road', city: 'Kothia', district: 'Samastipur', pincode: '848122' });
  const meta2 = Order.createOrderMeta(sum.items, { fullName: 'Ramesh Kumar', mobile: '9876543210', deliveryMethod: 'delivery', address: 'Main Road', city: 'Kothia', district: 'Samastipur', pincode: '848122' });
  console.log('Consistent Order Ref:', meta1.orderRef, '===', meta2.orderRef, 'Match:', meta1.orderRef === meta2.orderRef);

  // 2. Browser tests
  console.log('\n=== 2. BROWSER FLOW, PDF GENERATION & RESPONSIVE TESTS ===');
  const browser = await puppeteer.launch({ executablePath: edgePath, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.toString()));

  const screenshotDir = path.join(__dirname, '..', 'review-screenshots', 'order-system');
  if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });
  const samplePdfDir = path.join(__dirname, '..', 'sample-pdfs');
  if (!fs.existsSync(samplePdfDir)) fs.mkdirSync(samplePdfDir, { recursive: true });

  // Clear localStorage and add 3 mixed-unit items from homepage + products
  await page.setViewport({ width: 1366, height: 768 });
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('sahu_cart', JSON.stringify([
      { id: 'tile-01', name: 'Simpolo Carrara White Glazed Vitrified Tiles (600x1200mm)', brand: 'Simpolo', category: 'Tiles & Wall Tiles', price: 85, unit: 'Sq. Ft.', quantity: 500, image: 'assets/images/products/tiles/tile-carrara-white.webp' },
      { id: 'cement-01', name: 'UltraTech Super Portland Pozzolana Cement (PPC 50kg)', brand: 'UltraTech', category: 'Cement', price: 390, unit: 'Bag', quantity: 50, image: 'assets/images/products/cement/cement-opc-53-bag.webp' },
      { id: 'agg-01', name: '20mm Crushed Black Trap Stone Aggregate (Standard RCC Casting)', brand: 'Standard Commercial', category: 'Aggregate (Gitti)', price: 58, unit: 'CFT', quantity: 200, image: 'assets/images/products/aggregate/aggregate-20mm-blue-metal.webp' },
      { id: 'steel-01', name: 'Fe-550D High Strength TMT Rebar (12mm)', brand: 'Standard Commercial', category: 'Steel & TMT', price: 62000, unit: 'Ton', quantity: 1.5, image: 'assets/images/products/steel/steel-tmt-rebar-ribbed.webp' },
      { id: 'plumb-01', name: 'Solid Brass Pillar Cock Chrome Tap (Quarter Turn)', brand: 'Standard Commercial', category: 'Plumbing & Sanitary', price: 650, unit: 'Piece', quantity: 12, image: 'assets/images/products/plumbing/taps/pillar-cock-tap.webp' }
    ]));
  });

  // Cart Desktop
  await page.goto(`${baseUrl}/cart.html`, { waitUntil: 'networkidle0' });
  const badgeText = await page.evaluate(() => document.querySelector('.cart-badge')?.textContent);
  console.log('Cart Badge (distinct lines expected 5):', badgeText);
  await page.screenshot({ path: path.join(screenshotDir, '01-cart-desktop.png'), fullPage: true });

  // Cart Mobile
  await page.setViewport({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(screenshotDir, '02-cart-mobile.png'), fullPage: true });

  // Checkout Desktop
  await page.setViewport({ width: 1366, height: 768 });
  await page.goto(`${baseUrl}/checkout.html`, { waitUntil: 'networkidle0' });

  // Test invalid form validation
  await page.click('#btnDownloadPdf');
  const validationErrors = await page.evaluate(() => {
    return [...document.querySelectorAll('.field-error-msg:not([hidden])')].map(e => e.textContent);
  });
  console.log('Validation triggered on empty form:', validationErrors);

  // Fill valid customer details
  await page.type('#custName', 'Rajesh Kumar Verma');
  await page.type('#custMobile', '9876543210');
  await page.select('#custType', 'Contractor');
  await page.type('#custAddress', 'Ward No. 8, Near High School, Kothia');
  await page.type('#custCity', 'Kothia');
  await page.select('#custDistrict', 'Samastipur');
  await page.type('#custPincode', '848122');
  await page.type('#custLandmark', 'Near Gandhi Chowk');
  await page.type('#custInstructions', 'Morning delivery before 11 AM preferred');

  await new Promise(r => setTimeout(r, 200));
  await page.screenshot({ path: path.join(screenshotDir, '03-checkout-desktop.png'), fullPage: true });

  // Order Review focused screenshot
  const reviewCard = await page.$('.checkout-review-sticky');
  await reviewCard.screenshot({ path: path.join(screenshotDir, '05-order-review.png') });

  // Checkout Mobile
  await page.setViewport({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(screenshotDir, '04-checkout-mobile.png'), fullPage: true });

  // Responsive overflow test across all 12 viewports on cart.html and checkout.html
  const viewports = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1366, 1440, 1920];
  const ovfIssues = [];
  for (const vpUrl of ['cart.html', 'checkout.html']) {
    await page.goto(`${baseUrl}/${vpUrl}`, { waitUntil: 'networkidle0' });
    for (const w of viewports) {
      await page.setViewport({ width: w, height: 844 });
      const ovf = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (ovf) ovfIssues.push(`${vpUrl}@${w}`);
    }
  }
  console.log('Responsive overflow issues (24 checks):', ovfIssues.length, ovfIssues);

  // Generate actual 5-item PDF & 50-item multi-page PDF via the browser bundle!
  await page.setViewport({ width: 1366, height: 768 });
  await page.goto(`${baseUrl}/checkout.html`, { waitUntil: 'networkidle0' });

  // Load sahu-order-pdf.js inside page and generate 5-item & 50-item PDFs
  const pdfTestResult = await page.evaluate(async () => {
    const pdfApi = await import('/assets/vendor/sahu-order-pdf.js');

    const cust = {
      deliveryMethod: 'delivery',
      fullName: 'Rajesh Kumar Verma',
      mobile: '9876543210',
      customerType: 'Contractor',
      address: 'Ward No. 8, Near High School',
      city: 'Kothia',
      district: 'Samastipur',
      state: 'Bihar',
      pincode: '848122',
      landmark: 'Near Gandhi Chowk',
      instructions: 'Deliver before 11 AM'
    };

    const items5 = [
      { id: 'tile-01', name: 'Simpolo Carrara White Glazed Vitrified Tiles (600x1200mm)', brand: 'Simpolo', category: 'Tiles & Wall Tiles', price: 85, unit: 'Sq. Ft.', quantity: 500 },
      { id: 'cement-01', name: 'UltraTech Super Portland Pozzolana Cement (PPC 50kg)', brand: 'UltraTech', category: 'Cement', price: 390, unit: 'Bag', quantity: 50 },
      { id: 'agg-01', name: '20mm Crushed Black Trap Stone Aggregate (Standard RCC Casting)', brand: 'Standard Commercial', category: 'Aggregate (Gitti)', price: 58, unit: 'CFT', quantity: 200 },
      { id: 'steel-01', name: 'Fe-550D High Strength TMT Rebar (12mm)', brand: 'Standard Commercial', category: 'Steel & TMT', price: 62000, unit: 'Ton', quantity: 1.5 },
      { id: 'plumb-01', name: 'Solid Brass Pillar Cock Chrome Tap (Quarter Turn)', brand: 'Standard Commercial', category: 'Plumbing & Sanitary', price: 650, unit: 'Piece', quantity: 12 }
    ];
    const sum5 = window.SahuOrder.summarizeOrder(items5);
    const meta5 = window.SahuOrder.createOrderMeta(sum5.items, cust);
    const bytes5 = await window.SahuOrderPdf.generateOrderPdf({
      summary: sum5,
      customer: cust,
      orderMeta: meta5,
      amountInWords: window.SahuOrder.amountInWordsINR
    });

    // 50-item order from real products.json
    const allProducts = await (await fetch('data/products.json')).json();
    const items50 = allProducts.slice(0, 50).map(p => ({ ...p, quantity: p.minimumQuantity || 5 }));
    const sum50 = window.SahuOrder.summarizeOrder(items50);
    const meta50 = window.SahuOrder.createOrderMeta(sum50.items, cust);
    const bytes50 = await window.SahuOrderPdf.generateOrderPdf({
      summary: sum50,
      customer: cust,
      orderMeta: meta50,
      amountInWords: window.SahuOrder.amountInWordsINR
    });

    const wa50 = window.SahuWhatsAppOrder.prepareWhatsAppPayload({ summary: sum50, customer: cust, orderMeta: meta50 });
    const wa5 = window.SahuWhatsAppOrder.prepareWhatsAppPayload({ summary: sum5, customer: cust, orderMeta: meta5 });

    return {
      pdf5Array: Array.from(bytes5),
      pdf50Array: Array.from(bytes50),
      meta5,
      meta50,
      wa5Msg: wa5.fullMessage,
      wa50IsLong: wa50.isLongOrder
    };
  });

  const buf5 = Buffer.from(pdfTestResult.pdf5Array);
  const buf50 = Buffer.from(pdfTestResult.pdf50Array);

  const samplePath5 = path.join(samplePdfDir, `Sahu-Traders-Order-${pdfTestResult.meta5.orderRef}.pdf`);
  const samplePath50 = path.join(samplePdfDir, `Sahu-Traders-Order-${pdfTestResult.meta50.orderRef}-50items.pdf`);
  fs.writeFileSync(samplePath5, buf5);
  fs.writeFileSync(samplePath50, buf50);

  // Check PDF headers & forbidden strings
  const pdf5Str = buf5.toString('latin1');
  const pdf50Str = buf50.toString('latin1');
  const forbidden = ['netlify', 'sahutraders', 'Abhishek', '9135010134'];
  const leaked = forbidden.filter(f => pdf5Str.toLowerCase().includes(f.toLowerCase()) || pdf50Str.toLowerCase().includes(f.toLowerCase()));
  console.log('5-item PDF bytes:', buf5.length, '| Header:', pdf5Str.slice(0, 8));
  console.log('50-item PDF bytes:', buf50.length, '| Header:', pdf50Str.slice(0, 8));
  console.log('Forbidden URLs/credits leaked in PDF:', leaked.length, leaked);
  console.log('50-item WhatsApp long-order fallback triggered:', pdfTestResult.wa50IsLong);

  // Render PDF previews in browser (via Edge's built-in PDF viewer!) for screenshots 06 and 07
  const pdfPage = await browser.newPage();
  await pdfPage.setViewport({ width: 1280, height: 1000 });
  await pdfPage.goto(`file:///${samplePath5.replace(/\\/g, '/')}`, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 1500));
  await pdfPage.screenshot({ path: path.join(screenshotDir, '06-downloaded-pdf-preview.png') });

  await pdfPage.goto(`file:///${samplePath50.replace(/\\/g, '/')}`, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 1500));
  await pdfPage.screenshot({ path: path.join(screenshotDir, '07-multipage-pdf-preview.png') });
  await pdfPage.close();

  // Render clean WhatsApp message preview screenshot (08)
  const waPage = await browser.newPage();
  await waPage.setViewport({ width: 720, height: 960 });
  await waPage.setContent(`
    <html><body style="font-family: 'Segoe UI', sans-serif; background: #E5DDD5; padding: 24px; margin: 0;">
      <div style="background: #075E54; color: #FFF; padding: 14px 18px; border-radius: 10px 10px 0 0; font-weight: 700;">
        WhatsApp Order Preview -> +91 94300 47804 (Sahu Traders)
      </div>
      <div style="background: #DCF8C6; padding: 18px; border-radius: 0 0 10px 10px; white-space: pre-wrap; font-size: 13.5px; line-height: 1.5; color: #111B21; box-shadow: 0 2px 6px rgba(0,0,0,0.12);">${pdfTestResult.wa5Msg.replace(/</g, '&lt;')}</div>
    </body></html>
  `);
  await waPage.screenshot({ path: path.join(screenshotDir, '08-whatsapp-order-message.png'), fullPage: true });
  await waPage.close();

  console.log('Console/Page Errors:', errors);
  await browser.close();
  if (srv) srv.kill();
})();
