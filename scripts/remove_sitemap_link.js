const fs = require('fs');
const path = require('path');

const files = [
  'index.html',
  'about.html',
  'products.html',
  'product-details.html',
  'cart.html',
  'enquiry.html',
  'bulk-enquiry.html',
  'contact.html'
];

const navPattern = /\s*<nav class="footer-site-links"[\s\S]*?<\/nav>/g;

files.forEach(file => {
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(navPattern, '');
  fs.writeFileSync(file, html, 'utf8');
  fs.copyFileSync(file, path.join('sahu-traders', file));
  console.log('Removed Sitemap & synced:', file);
});

fs.copyFileSync('css/footer.css', path.join('sahu-traders', 'css/footer.css'));
console.log('Synced css/footer.css');
