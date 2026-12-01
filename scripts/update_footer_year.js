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

files.forEach(file => {
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<span data-footer-year>2026<\/span>/g, '<span data-footer-year>2027</span>');
  fs.writeFileSync(file, html, 'utf8');
  fs.copyFileSync(file, path.join('sahu-traders', file));
  console.log('Updated footer year to 2027 & synced:', file);
});

fs.copyFileSync('js/main.js', path.join('sahu-traders', 'js/main.js'));
console.log('Synced js/main.js');
