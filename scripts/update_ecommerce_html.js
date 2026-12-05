const fs = require('fs');

// 1. Update Featured Products in index.html
let indexHtml = fs.readFileSync('index.html', 'utf8');
const btnRegex = /<button type="button" class="featured-add-cart-btn" data-product-id="([^"]+)">[\s\S]*?<\/button>/g;
let featCount = 0;
indexHtml = indexHtml.replace(btnRegex, (match, id) => {
  featCount++;
  return `<div class="featured-actions-row">
                  <button type="button" class="featured-add-cart-btn" data-product-id="${id}">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>
                    <span>Add to Cart</span>
                  </button>
                  <button type="button" class="featured-buy-now-btn" data-product-id="${id}">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                    <span>Buy Now</span>
                  </button>
                </div>`;
});
fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('Updated Featured Product buttons in index.html:', featCount);

// 2. Update header cart aria-label/title across all 9 HTML pages
const allHtml = ['index.html', 'about.html', 'bulk-enquiry.html', 'cart.html', 'checkout.html', 'contact.html', 'enquiry.html', 'product-details.html', 'products.html'];
allHtml.forEach(file => {
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/aria-label="View Enquiry Cart"/g, 'aria-label="View Shopping Cart" title="Shopping Cart"');
  html = html.replace(/<a href="cart\.html" class="action-cart">/g, '<a href="cart.html" class="action-cart" aria-label="View Shopping Cart" title="Shopping Cart">');
  fs.writeFileSync(file, html, 'utf8');
  console.log('Updated header cart label in:', file);
});
