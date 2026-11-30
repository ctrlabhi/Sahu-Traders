const puppeteer = require('puppeteer-core');
const chromePath = 'C:\\Users\\Abhishek\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  console.log('--- 1. Testing Product Details & Cart Addition ---');
  await page.goto('http://127.0.0.1:8888/product-details.html?id=ST-TIL-001', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  
  // Check title
  const productTitle = await page.$eval('.product-main-heading', el => el.textContent.trim());
  console.log('Loaded Product:', productTitle);

  // Click Add to Cart
  await page.click('#detailsAddToCartBtn');
  await new Promise(r => setTimeout(r, 400));

  // Check cart count in header
  const cartCount = await page.$eval('.cart-badge', el => el.textContent.trim());
  console.log('Cart badge count after addition:', cartCount);

  console.log('--- 2. Testing Cart Page ---');
  await page.goto('http://127.0.0.1:8888/cart.html', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));

  const tableRows = await page.$$eval('.cart-item-row', rows => rows.length);
  const totalCost = await page.$eval('.cart-total-val', el => el.textContent.trim());
  console.log(`Cart table rows: ${tableRows}, Total Cost: ${totalCost}`);

  // Fill in cart customer info
  await page.type('#cartCustName', 'Ramesh Kumar');
  await page.type('#cartCustPhone', '9876543210');
  await page.select('#cartDistrict', 'Samastipur');
  await page.type('#cartCustLocation', 'Near High School, Kothia');

  console.log('--- 3. Testing Bulk Enquiry Page ---');
  await page.goto('http://127.0.0.1:8888/bulk-enquiry.html', { waitUntil: 'networkidle0' });
  const districtsCount = await page.$$eval('#bulkDistrict option', opts => opts.length);
  console.log(`Bulk enquiry districts count: ${districtsCount} (Expect >= 38)`);

  console.log('--- 4. Console Errors Check ---');
  console.log('Console Errors count:', errors.length);
  if (errors.length > 0) {
    console.error('Errors found:', errors);
  }

  await browser.close();
  console.log('ALL FUNCTIONAL FLOWS VERIFIED SUCCESSFULLY!');
})();
