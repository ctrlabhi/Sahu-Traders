const fs = require('fs');
const path = require('path');

const files = [
  'index.html',
  'products.html',
  'product-details.html',
  'cart.html',
  'enquiry.html',
  'bulk-enquiry.html',
  'about.html',
  'contact.html'
];

const mobileSearchHtml = `

  <!-- Mobile Search Bar -->
  <div class="mobile-search-bar">
    <form class="search-box" action="products.html" method="GET">
      <input type="text" name="search" class="search-input" placeholder="Search Balu, Gitti, Sariya, Cement, Tiles...">
      <button type="submit" class="search-btn" aria-label="Submit Search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg></button>
    </form>
  </div>`;

files.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  let content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes('class="mobile-search-bar"')) {
    const marker = '</header>';
    const firstClose = content.indexOf(marker);
    const secondClose = content.indexOf(marker, firstClose + 1);
    if (secondClose !== -1) {
      content = content.slice(0, secondClose + marker.length) + mobileSearchHtml + content.slice(secondClose + marker.length);
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Added mobile-search-bar to ${file}`);
    }
  }
});
