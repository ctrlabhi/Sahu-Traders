const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const pages = [
  'index.html', 'products.html', 'product-details.html', 'cart.html', 'checkout.html',
  'construction-calculators.html', 'about.html', 'contact.html', 'bulk-enquiry.html', 'enquiry.html'
];

const cssTags = `  <link rel="stylesheet" href="css/smart-features.css">\n  <link rel="stylesheet" href="css/print.css">`;
const jsTags = `  <script src="js/features/smart-search.js" defer></script>\n  <script src="js/features/smart-experience.js" defer></script>\n  <script src="js/ui/polish.js" defer></script>`;

for (const file of pages) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) continue;
  let html = fs.readFileSync(full, 'utf8');

  if (!html.includes('css/smart-features.css')) {
    html = html.replace('</head>', `${cssTags}\n</head>`);
  }
  if (!html.includes('js/features/smart-search.js')) {
    html = html.replace('</body>', `${jsTags}\n</body>`);
  }
  fs.writeFileSync(full, html);
  console.log('Wired smart assets ->', file);
}

// Add Website Feedback trigger in index.html footer bottom links before sync-footer
const indexPath = path.join(ROOT, 'index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');
if (!indexHtml.includes('openFeedbackModal')) {
  indexHtml = indexHtml.replace(
    '<a href="contact.html">Help &amp; Support</a>',
    '<a href="contact.html">Help &amp; Support</a>\n            <button type="button" class="smart-link-btn" style="color:#CBD5E1;font-size:0.82rem;margin-left:8px;" onclick="window.SahuPolish && window.SahuPolish.openFeedbackModal()">Website Feedback</button>'
  );
  fs.writeFileSync(indexPath, indexHtml);
  console.log('Added Website Feedback trigger to index.html footer');
}
