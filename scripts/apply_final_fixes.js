const fs = require('fs');

const htmlFiles = [
  'index.html',
  'about.html',
  'products.html',
  'product-details.html',
  'cart.html',
  'enquiry.html',
  'bulk-enquiry.html',
  'contact.html'
];

// 1. Update developer credit across all 8 HTML files
const devPattern = /<div class="footer-developer-credit">[\s\S]*?<\/div>/g;
const devReplacement = `<div class="footer-developer-credit">
          <span>
            Designed &amp; Developed by
            <a href="https://wa.me/919135010134?text=Hello%20Abhishek%20Kumar%2C%20I%20visited%20the%20Sahu%20Traders%20website%20and%20would%20like%20to%20connect." target="_blank" rel="noopener noreferrer" aria-label="Chat with website developer Abhishek Kumar on WhatsApp"><strong>Abhishek Kumar</strong></a>
          </span>
        </div>`;

htmlFiles.forEach(file => {
  let html = fs.readFileSync(file, 'utf8');
  if (devPattern.test(html)) {
    html = html.replace(devPattern, devReplacement);
    fs.writeFileSync(file, html, 'utf8');
    console.log('Updated developer credit:', file);
  } else {
    console.warn('Developer credit not found in:', file);
  }
});

// 2. Fix promo-cement alt text & Varmora transparent SVG in index.html
let indexHtml = fs.readFileSync('index.html', 'utf8');
indexHtml = indexHtml.replace(
  'sizes="(max-width: 767px) 48vw, 330px" width="900" height="600" alt="" loading="lazy" decoding="async">',
  'sizes="(max-width: 767px) 48vw, 330px" width="900" height="600" alt="Cement bags for strong foundations and reliable construction" loading="lazy" decoding="async">'
);
indexHtml = indexHtml.replace(
  '<img src="assets/images/brands/featured-varmora.webp" alt="Varmora" class="brand-logo-img" width="160" height="45" loading="lazy" decoding="async">',
  '<img src="assets/images/brands/varmora.svg" alt="Varmora" class="brand-logo-img" width="200" height="50" loading="lazy" decoding="async">'
);
fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('Updated index.html promo alt & Varmora SVG');

// 3. Report any remaining alt="" in index.html, js/products.js, js/product-details.js, cart.html
['index.html', 'js/products.js', 'js/product-details.js', 'cart.html'].forEach(f => {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => {
    if (l.includes('alt=""')) {
      console.log(`${f}:${i + 1}: ${l.trim()}`);
    }
  });
});
