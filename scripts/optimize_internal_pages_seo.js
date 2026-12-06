const fs = require('fs');
const path = require('path');

const pages = [
  {
    file: 'products.html',
    title: 'Building Materials & Tiles Catalogue | Sahu Traders Samastipur',
    desc: 'Browse 260+ construction materials, Simpolo designer tiles, cement bags, sand, aggregate, plumbing fittings, and electrical supplies with direct site delivery across Bihar.',
    schemaType: 'CollectionPage'
  },
  {
    file: 'product-details.html',
    title: 'Product Specifications & Indicative Rates | Sahu Traders',
    desc: 'Detailed specifications, indicative pricing, and bulk quotation for building materials and tiles at Sahu Traders, Kothia, Samastipur.',
    schemaType: 'ItemPage'
  },
  {
    file: 'cart.html',
    title: 'Enquiry Cart & Material Estimate | Sahu Traders',
    desc: 'Review your selected building materials, estimate quantities, and send a direct site supply enquiry via WhatsApp to Sahu Traders.',
    schemaType: 'CheckoutPage'
  },
  {
    file: 'enquiry.html',
    title: 'Direct Material Enquiry & Site Supply | Sahu Traders Samastipur',
    desc: 'Submit your building materials and tiles enquiry for site delivery across all 38 districts of Bihar. Quick WhatsApp & phone quotes.',
    schemaType: 'ContactPage'
  },
  {
    file: 'bulk-enquiry.html',
    title: 'Bulk Site Supply & Contractor Quotation | Sahu Traders',
    desc: 'Special wholesale rates for contractors, builders, and engineers on full-truck cement, sand, stone aggregate, and TMT rebar dispatch across Bihar.',
    schemaType: 'ContactPage'
  },
  {
    file: 'about.html',
    title: 'About Sahu Traders | Showroom & Building Materials Supplier Kothia',
    desc: 'Learn about Sahu Traders, founded by Manoj Kumar & Rahul Kumar. Visit our modern Simpolo Tiles & Bathware showroom in Kothia, Samastipur.',
    schemaType: 'AboutPage'
  },
  {
    file: 'contact.html',
    title: 'Contact Sahu Traders | Storefront Location, Phone & Directions',
    desc: 'Visit Sahu Traders in Kothia, Samastipur, Bihar - 848122. Phone: +91 94300 47804. Open Monday-Sunday 8:00 AM to 10:00 PM.',
    schemaType: 'ContactPage'
  }
];

pages.forEach(p => {
  const filePath = path.join(__dirname, '..', p.file);
  if (!fs.existsSync(filePath)) return;
  let html = fs.readFileSync(filePath, 'utf8');

  // Update Title
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${p.title}</title>`);

  // Update or insert Meta Description
  if (html.includes('<meta name="description"')) {
    html = html.replace(/<meta name="description" content="[\s\S]*?">/i, `<meta name="description" content="${p.desc}">`);
  } else {
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${p.title}</title>\n  <meta name="description" content="${p.desc}">`);
  }

  // Update or insert Open Graph
  if (!html.includes('property="og:title"')) {
    const ogBlock = `
  <meta property="og:title" content="${p.title}">
  <meta property="og:description" content="${p.desc}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://sahutraders.co.in/assets/images/shop/optimized/sahu-traders-storefront.webp">
  <meta property="og:locale" content="en_IN">
  <meta name="twitter:card" content="summary_large_image">`;
    html = html.replace('</head>', `${ogBlock}\n</head>`);
  }

  // Add Skip Link if missing
  if (!html.includes('class="skip-link"')) {
    html = html.replace(/<body([^>]*)>/i, `<body$1>\n  <a href="#main-content" class="skip-link">Skip to main content</a>`);
  }

  // Ensure <main has id="main-content"
  if (html.includes('<main') && !html.includes('id="main-content"')) {
    html = html.replace(/<main([^>]*)>/i, `<main id="main-content"$1>`);
  }

  fs.writeFileSync(filePath, html, 'utf8');
  console.log(`Updated SEO & Accessibility for: ${p.file}`);
});
