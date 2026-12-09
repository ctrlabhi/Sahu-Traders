const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ORIGIN = 'https://sahutraders.co.in';
const OG_IMAGE = `${ORIGIN}/assets/images/og/sahu-traders-og-1200x630.jpg`;

const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'products.json'), 'utf8'));
const productsMtime = fs.statSync(path.join(ROOT, 'data', 'products.json')).mtime.toISOString().slice(0, 10);
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

// Extract shared top bar, header, nav, and footer from index.html and normalize relative links to root-relative (/...)
function extractBetween(html, startMarker, endMarker) {
  const s = html.indexOf(startMarker);
  const e = html.indexOf(endMarker, s);
  if (s === -1 || e === -1) return '';
  return html.slice(s, e);
}

function toRootRelative(fragment) {
  return fragment
    .replace(/(href|src)="(?!https?:|mailto:|tel:|#|data:|javascript:|\/)/g, '$1="/')
    .replace(/((?:image|data-)?srcset)="([^"]*)"/g, (_, attribute, candidates) =>
      attribute + '="' + candidates.replace(/(^|,\s*)(?=assets\/)/g, '$1/') + '"')
    .replace(/href="\/#([^"]*)"/g, 'href="/#$1"');
}

const topBar = toRootRelative(extractBetween(indexHtml, '<header class="top-bar"', '<main id="main-content">'));
const siteFooter = toRootRelative(indexHtml.match(/<footer class="main-footer-v2[\s\S]*?<\/footer>/)?.[0] || '');

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function productSlug(p) {
  const base = slugify(p.name);
  const idSlug = slugify(p.id);
  if (!base) return idSlug;
  if (base.endsWith(idSlug) || idSlug.includes(base)) return idSlug;
  return `${base}-${idSlug}`.slice(0, 110);
}

const CATEGORIES = [
  {
    slug: 'tiles',
    name: 'Tiles & Wall Tiles',
    h1: 'Simpolo Tiles, Floor Tiles & Wall Tiles in Samastipur',
    title: 'Tiles & Wall Tiles Showroom in Samastipur, Bihar | Sahu Traders',
    desc: 'Explore 1,650+ Simpolo vitrified floor tiles, bathroom wall tiles, kitchen tiles and outdoor parking tiles at Sahu Traders, Kothia, Samastipur, Bihar.',
    intro: 'Browse Sahu Traders’ complete tile collection in Kothia, Samastipur — featuring Simpolo vitrified floor tiles, glazed wall tiles, kitchen backsplash tiles, elevation tiles, and heavy-duty parking tiles with delivery across Samastipur and Bihar.',
    calcHref: '/construction-calculators.html#tiles',
    calcLabel: 'Open Tiles Quantity Calculator',
    filterHref: '/products.html?category=simpolo',
    match: p => p.category === 'Tiles & Wall Tiles'
  },
  {
    slug: 'cement',
    name: 'Cement',
    h1: 'OPC & PPC Cement Brands in Samastipur, Bihar',
    title: 'Cement Supplier in Samastipur, Bihar | UltraTech, Ambuja, Dalmia | Sahu Traders',
    desc: 'Check genuine OPC 43/53, PPC and PSC cement bags from UltraTech, Ambuja, Dalmia, Bangur, Nuvoco and ACC at Sahu Traders, Kothia, Samastipur.',
    intro: 'Sahu Traders supplies genuine OPC, PPC, and composite cement bags for residential slab casting, brickwork, plastering, and commercial construction across Samastipur and nearby Bihar districts.',
    calcHref: '/construction-calculators.html#cement',
    calcLabel: 'Open Cement Bag Calculator',
    filterHref: '/products.html?category=cement',
    match: p => p.category === 'Cement'
  },
  {
    slug: 'sand',
    name: 'Sand (Balu)',
    h1: 'River Sand & Construction Balu Supplier in Samastipur',
    title: 'Sand (Balu) Supplier in Samastipur, Bihar | Sahu Traders',
    desc: 'Order coarse plastering sand, Sone river balu, and concreting sand in CFT or tractor-trolley loads from Sahu Traders, Kothia, Samastipur.',
    intro: 'Get washed coarse sand, fine plastering balu, and M-Sand delivered to your construction site in Kothia, Tajpur, Samastipur, and nearby areas with transparent CFT measurements.',
    calcHref: '/construction-calculators.html#sand',
    calcLabel: 'Open Sand & Mortar Calculator',
    filterHref: '/products.html?category=sand',
    match: p => p.category === 'Sand (Balu)'
  },
  {
    slug: 'aggregate',
    name: 'Aggregate (Gitti)',
    h1: 'Crushed Stone Aggregate (Gitti) in Samastipur, Bihar',
    title: 'Aggregate (Gitti) 10mm & 20mm Supplier in Samastipur | Sahu Traders',
    desc: '10mm, 20mm and 40mm crushed stone aggregate (gitti) for RCC slab, column and foundation concrete at Sahu Traders, Kothia, Samastipur.',
    intro: 'Order graded 10mm, 20mm, and 40mm Pakur & local stone aggregate (gitti) for durable RCC foundations, beams, columns, and road work in Samastipur, Bihar.',
    calcHref: '/construction-calculators.html#aggregate',
    calcLabel: 'Open Aggregate Calculator',
    filterHref: '/products.html?category=aggregate',
    match: p => p.category === 'Aggregate (Gitti)'
  },
  {
    slug: 'bricks',
    name: 'Bricks & Blocks',
    h1: 'Red Clay Bricks, Fly Ash Bricks & AAC Blocks in Samastipur',
    title: 'Bricks & AAC Blocks Supplier in Samastipur, Bihar | Sahu Traders',
    desc: 'First-class kiln red bricks (eent), fly ash bricks and lightweight AAC blocks supplied across Samastipur, Bihar by Sahu Traders.',
    intro: 'Compare No.1 red clay bricks (eent), machine-pressed fly ash bricks, and AAC lightweight blocks for strong, insulated masonry walls in Samastipur and Bihar.',
    calcHref: '/construction-calculators.html#bricks',
    calcLabel: 'Open Bricks & Blocks Calculator',
    filterHref: '/products.html?category=bricks',
    match: p => p.category === 'Bricks & Blocks'
  },
  {
    slug: 'steel',
    name: 'Steel & TMT Bar',
    h1: 'Fe 500D & Fe 550D TMT Steel Bars (Sariya) in Samastipur',
    title: 'Steel & TMT Bars (Sariya) Supplier in Samastipur | Sahu Traders',
    desc: '8mm to 25mm Fe 500D & Fe 550D TMT sariya bars, binding wire and structural steel for RCC construction in Samastipur, Bihar.',
    intro: 'Source earthquake-resistant Fe 500D and Fe 550D TMT reinforcement bars (8mm, 10mm, 12mm, 16mm, 20mm, 25mm) and binding wire for residential and commercial RCC structures.',
    calcHref: '/construction-calculators.html#steel',
    calcLabel: 'Open Steel Weight Calculator',
    filterHref: '/products.html?category=steel',
    match: p => p.category === 'Steel & TMT Bar'
  },
  {
    slug: 'plumbing',
    name: 'Plumbing & Sanitary',
    h1: 'Sanitaryware, Bathroom Fittings & Plumbing Pipes in Samastipur',
    title: 'Plumbing, Bathware & Sanitaryware Shop in Samastipur | Sahu Traders',
    desc: 'Simpolo sanitaryware, basins, commodes, CPVC/UPVC pipes and bathroom fittings at Sahu Traders showroom in Kothia, Samastipur.',
    intro: 'Explore Simpolo sanitaryware, designer wash basins, water closets, CPVC/UPVC plumbing pipes, and chrome bathroom fittings at our Kothia, Samastipur showroom.',
    calcHref: '/construction-calculators.html',
    calcLabel: 'Open Construction Calculators',
    filterHref: '/products.html?category=plumbing',
    match: p => p.category === 'Plumbing & Sanitary'
  }
];

function headShell({ title, desc, canonical, ogImage = OG_IMAGE, ogType = 'website', noindex = false, jsonLd = [] }) {
  const ldScripts = jsonLd
    .map(obj => `  <script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  ${noindex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${esc(canonical)}">`}
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:type" content="${esc(ogType)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(ogImage)}">
  <meta property="og:locale" content="en_IN">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="/css/style.css">
  <link rel="stylesheet" href="/css/responsive.css">
  <link rel="stylesheet" href="/css/premium.css?v=3">
  <link rel="stylesheet" href="/css/smart-features.css">
  <link rel="stylesheet" href="/css/footer.css">
${ldScripts}
</head>`;
}

const catByName = new Map();
for (const c of CATEGORIES) catByName.set(c.name, c);

// Ensure unique slugs for all 2,137 products
const slugCounts = new Map();
const prodSlugs = new Map();
for (const p of products) {
  let s = productSlug(p);
  const n = (slugCounts.get(s) || 0) + 1;
  slugCounts.set(s, n);
  if (n > 1) s = `${s}-${n}`;
  prodSlugs.set(p.id, s);
}

// 1. Generate 7 Category Pages
let catCount = 0;
for (const cat of CATEGORIES) {
  const items = products.filter(cat.match);
  const featured = items.slice(0, 48);
  const canonical = `${ORIGIN}/categories/${cat.slug}/`;
  const dir = path.join(ROOT, 'categories', cat.slug);
  fs.mkdirSync(dir, { recursive: true });

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: cat.h1,
    description: cat.desc,
    url: canonical,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: featured.slice(0, 12).map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${ORIGIN}/products/${prodSlugs.get(p.id)}/`,
        name: p.name
      }))
    }
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${ORIGIN}/products` },
      { '@type': 'ListItem', position: 3, name: cat.name, item: canonical }
    ]
  };

  const cardsHtml = featured.map(p => {
    const pSlug = prodSlugs.get(p.id);
    const imgSrc = p.image ? `/${p.image.replace(/^\/+/, '')}` : '/assets/images/shop/optimized/sahu-traders-storefront.webp';
    const priceText = p.price > 0 ? `₹${Number(p.price).toLocaleString('en-IN')} / ${esc(p.unit || 'Unit')}` : 'Rate on Request';
    return `      <article class="product-item-card" style="display:flex;flex-direction:column;background:#fff;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
        <a href="/products/${pSlug}/" class="product-item-thumb" style="display:block;aspect-ratio:4/3;background:#F8FAFC;overflow:hidden;">
          <img src="${esc(imgSrc)}" alt="${esc(p.name)} - ${esc(p.brand || 'Sahu Traders')}" loading="lazy" decoding="async" width="320" height="240" style="width:100%;height:100%;object-fit:contain;">
        </a>
        <div style="padding:14px;display:flex;flex-direction:column;gap:6px;flex:1;">
          <span style="font-size:0.75rem;font-weight:700;color:#FF7900;text-transform:uppercase;">${esc(p.brand || cat.name)}</span>
          <h2 style="font-size:0.98rem;margin:0;line-height:1.35;"><a href="/products/${pSlug}/" style="color:#061A2B;text-decoration:none;">${esc(p.name)}</a></h2>
          <p style="margin:0;font-size:0.86rem;color:#475569;">${priceText}</p>
          <div style="margin-top:auto;padding-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
            <a href="/products/${pSlug}/" class="smart-btn-outline" style="font-size:0.8rem;padding:6px 10px;text-decoration:none;">View Details</a>
          </div>
        </div>
      </article>`;
  }).join('\n');

  const isTilesCat = cat.slug === 'tiles';
  const isCementCat = cat.slug === 'cement';
  const isSandAggCat = cat.slug === 'sand' || cat.slug === 'aggregate';
  const isBricksCat = cat.slug === 'bricks';
  const isSteelCat = cat.slug === 'steel';
  const isPlumbCat = cat.slug === 'plumbing';
  const extraCatHead = (isTilesCat ? '\n  <link rel="stylesheet" href="/css/tiles-redesign.css">' : (isCementCat || isSandAggCat || isBricksCat || isSteelCat || isPlumbCat) ? '\n  <link rel="stylesheet" href="/css/tiles-redesign.css">\n  <link rel="stylesheet" href="/css/cement-redesign.css">' : '') + '\n  <link rel="stylesheet" href="/css/mobile-catalogue.css?v=1">';
  const extraCatScripts = isTilesCat ? `
<script src="/js/product-cards.js" defer></script>
<script src="/js/features/tiles-redesign.js" defer></script>
<script>
document.addEventListener('DOMContentLoaded', async function () {
  var m = document.getElementById('tilesShowcaseMount');
  var fb = document.getElementById('catStaticContent');
  if (!m || typeof loadGlobalCatalog !== 'function' || !window.SahuTilesRedesign) return;
  try {
    var all = await loadGlobalCatalog();
    window.SahuTilesRedesign.initTilesShowcase(m, all);
    m.hidden = false;
    if (fb) fb.hidden = true;
  } catch (e) {}
});
</script>` : isCementCat ? `
<script src="/js/product-cards.js" defer></script>
<script src="/js/features/cement-redesign.js" defer></script>
<script>
document.addEventListener('DOMContentLoaded', async function () {
  var m = document.getElementById('cementShowcaseMount');
  var fb = document.getElementById('catStaticContent');
  if (!m || typeof loadGlobalCatalog !== 'function' || !window.SahuCementRedesign) return;
  try {
    var all = await loadGlobalCatalog();
    window.SahuCementRedesign.initCementShowcase(m, all);
    m.hidden = false;
    if (fb) fb.hidden = true;
  } catch (e) {}
});
</script>` : isSandAggCat ? `
<script src="/js/product-cards.js" defer></script>
<script src="/js/features/sand-aggregate-redesign.js" defer></script>
<script>
document.addEventListener('DOMContentLoaded', async function () {
  var m = document.getElementById('sandShowcaseMount');
  var fb = document.getElementById('catStaticContent');
  if (!m || typeof loadGlobalCatalog !== 'function' || !window.SahuSandAggRedesign) return;
  try {
    var all = await loadGlobalCatalog();
    window.SahuSandAggRedesign.initSandAggregateShowcase(m, all, '${cat.slug}');
    m.hidden = false;
    if (fb) fb.hidden = true;
  } catch (e) {}
});
</script>` : isBricksCat ? `
<script src="/js/product-cards.js" defer></script>
<script src="/js/features/bricks-redesign.js" defer></script>
<script>
document.addEventListener('DOMContentLoaded', async function () {
  var m = document.getElementById('bricksShowcaseMount');
  var fb = document.getElementById('catStaticContent');
  if (!m || typeof loadGlobalCatalog !== 'function' || !window.SahuBricksRedesign) return;
  try {
    var all = await loadGlobalCatalog();
    window.SahuBricksRedesign.initBricksShowcase(m, all);
    m.hidden = false;
    if (fb) fb.hidden = true;
  } catch (e) {}
});
</script>` : isSteelCat ? `
<script src="/js/product-cards.js" defer></script>
<script src="/js/features/steel-redesign.js" defer></script>
<script>
document.addEventListener('DOMContentLoaded', async function () {
  var m = document.getElementById('steelShowcaseMount');
  var fb = document.getElementById('catStaticContent');
  if (!m || typeof loadGlobalCatalog !== 'function' || !window.SahuSteelRedesign) return;
  try {
    var all = await loadGlobalCatalog();
    window.SahuSteelRedesign.initSteelShowcase(m, all);
    m.hidden = false;
    if (fb) fb.hidden = true;
  } catch (e) {}
});
</script>` : isPlumbCat ? `
<script src="/js/product-cards.js" defer></script>
<script src="/js/features/plumbing-redesign.js" defer></script>
<script>
document.addEventListener('DOMContentLoaded', async function () {
  var m = document.getElementById('plumbShowcaseMount');
  var fb = document.getElementById('catStaticContent');
  if (!m || typeof loadGlobalCatalog !== 'function' || !window.SahuPlumbingRedesign) return;
  try {
    var all = await loadGlobalCatalog();
    window.SahuPlumbingRedesign.initPlumbingShowcase(m, all);
    m.hidden = false;
    if (fb) fb.hidden = true;
  } catch (e) {}
});
</script>` : '';

  const html = `${headShell({ title: cat.title, desc: cat.desc, canonical, jsonLd: [breadcrumb, itemList] }).replace('</head>', `${extraCatHead}\n</head>`)}
<body>
${topBar}
<main id="main-content" class="container" style="padding:28px 16px 48px;">
  ${isTilesCat ? '<div id="tilesShowcaseMount" hidden></div>' : ''}
  ${isCementCat ? '<div id="cementShowcaseMount" hidden></div>' : ''}
  ${isSandAggCat ? '<div id="sandShowcaseMount" hidden></div>' : ''}
  ${isBricksCat ? '<div id="bricksShowcaseMount" hidden></div>' : ''}
  ${isSteelCat ? '<div id="steelShowcaseMount" hidden></div>' : ''}
  ${isPlumbCat ? '<div id="plumbShowcaseMount" hidden></div>' : ''}
  <div id="catStaticContent">
  <nav aria-label="Breadcrumb" style="font-size:0.85rem;margin-bottom:14px;color:#64748B;">
    <a href="/" style="color:#061A2B;">Home</a> &rsaquo; <a href="/products.html" style="color:#061A2B;">Products</a> &rsaquo; <span>${esc(cat.name)}</span>
  </nav>
  <header style="background:#061A2B;color:#fff;padding:24px;border-radius:14px;margin-bottom:24px;">
    <h1 style="margin:0 0 10px;font-size:clamp(1.4rem,3vw,2rem);color:#fff;">${esc(cat.h1)}</h1>
    <p style="margin:0 0 16px;color:#CBD5E1;max-width:72ch;line-height:1.55;">${esc(cat.intro)}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <a href="${esc(cat.filterHref)}" style="background:#FF7900;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700;">Filter All ${items.length} Products</a>
      <a href="${esc(cat.calcHref)}" style="background:#1E3A5F;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700;">${esc(cat.calcLabel)}</a>
      <a href="https://wa.me/919430047804?text=${encodeURIComponent(`Hello Sahu Traders, I would like to enquire about ${cat.name} in Samastipur.`)}" target="_blank" rel="noopener noreferrer" style="background:#16A34A;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700;">Enquire on WhatsApp</a>
    </div>
  </header>
  <section aria-label="${esc(cat.name)} Catalogue">
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px;">
${cardsHtml}
    </div>
    ${items.length > featured.length ? `<div style="margin-top:24px;text-align:center;"><a href="${esc(cat.filterHref)}" style="display:inline-block;background:#061A2B;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:700;">Browse All ${items.length} ${esc(cat.name)} Products &rarr;</a></div>` : ''}
  </section>
  </div>
</main>
${siteFooter}
<script src="/js/utils/asset-loader.js" defer></script>
<script src="/js/main.js" defer></script>
<script src="/js/ui/polish.js" defer></script>
<script src="/js/features/smart-search.js" defer></script>
<script src="/js/features/smart-experience.js" defer></script>${extraCatScripts}
</body>
</html>`;

  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  catCount++;
}

// 2. Group products by category for related links
const byCategory = new Map();
for (const p of products) {
  if (!byCategory.has(p.category)) byCategory.set(p.category, []);
  byCategory.get(p.category).push(p);
}

// 3. Generate all 2,137 Static Product Pages
let prodCount = 0;
for (const p of products) {
  const slug = prodSlugs.get(p.id);
  const canonical = `${ORIGIN}/products/${slug}/`;
  const cat = catByName.get(p.category) || CATEGORIES[0];
  const imgRel = p.image ? `/${p.image.replace(/^\/+/, '')}` : '/assets/images/shop/optimized/sahu-traders-storefront.webp';
  const ogImg = `${ORIGIN}${imgRel}`;
  const brand = p.brand || 'Sahu Traders';
  const title = `${p.name} | ${brand} | Sahu Traders Samastipur`;
  const rawDesc = p.description
    ? `${p.name} by ${brand} (${p.category}) at Sahu Traders, Kothia, Samastipur, Bihar. ${p.description}`.slice(0, 158)
    : `${p.name} (${p.category}) by ${brand} available for enquiry at Sahu Traders, Kothia, Samastipur, Bihar. Call +91 94300 47804.`;

  const specs = p.specifications && typeof p.specifications === 'object' ? Object.entries(p.specifications) : [];
  if (p.sizes && p.sizes.length) specs.unshift(['Available Sizes', p.sizes.join(', ')]);
  if (p.finishes && p.finishes.length) specs.push(['Finish', p.finishes.join(', ')]);
  if (p.unit) specs.push(['Pricing Unit', p.unit]);

  const specsRows = specs.slice(0, 12).map(([k, v]) => `<tr><th style="text-align:left;padding:8px 12px;border-bottom:1px solid #E2E8F0;color:#475569;width:40%;">${esc(k)}</th><td style="padding:8px 12px;border-bottom:1px solid #E2E8F0;color:#0F172A;font-weight:600;">${esc(Array.isArray(v) ? v.join(', ') : v)}</td></tr>`).join('');

  const catList = byCategory.get(p.category) || [];
  const idx = catList.indexOf(p);
  const related = [];
  for (let i = 1; i <= 4 && catList.length > 1; i++) {
    const r = catList[(idx + i) % catList.length];
    if (r && r.id !== p.id) related.push(r);
  }

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    image: ogImg,
    description: rawDesc,
    sku: p.id,
    brand: { '@type': 'Brand', name: brand },
    category: p.category
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: cat.name, item: `${ORIGIN}/categories/${cat.slug}/` },
      { '@type': 'ListItem', position: 3, name: p.name, item: canonical }
    ]
  };

  const priceBlock = p.price > 0
    ? `<p style="font-size:1.35rem;font-weight:800;color:#061A2B;margin:0 0 6px;">₹${Number(p.price).toLocaleString('en-IN')} <span style="font-size:0.9rem;font-weight:600;color:#475569;">/ ${esc(p.unit || 'Unit')} (Indicative)</span></p>`
    : `<p style="font-size:1.15rem;font-weight:800;color:#061A2B;margin:0 0 6px;">Indicative Rate on Request</p>`;

  const relatedHtml = related.map(r => {
    const rSlug = prodSlugs.get(r.id);
    const rImg = r.image ? `/${r.image.replace(/^\/+/, '')}` : '/assets/images/shop/optimized/sahu-traders-storefront.webp';
    return `<a href="/products/${rSlug}/" style="display:flex;flex-direction:column;background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:12px;text-decoration:none;color:#061A2B;">
      <img src="${esc(rImg)}" alt="${esc(r.name)}" loading="lazy" decoding="async" width="220" height="160" style="width:100%;height:140px;object-fit:contain;margin-bottom:8px;">
      <span style="font-size:0.75rem;font-weight:700;color:#FF7900;">${esc(r.brand || cat.name)}</span>
      <strong style="font-size:0.9rem;line-height:1.3;">${esc(r.name)}</strong>
    </a>`;
  }).join('\n');

  const waMsg = encodeURIComponent(`Hello Sahu Traders, I want to enquire about ${p.name} (ID: ${p.id}). Please share current availability and rate.`);

  const isHidden = Boolean(p.catalogueHidden);
  const html = `${headShell({ title, desc: rawDesc, canonical, ogImage: ogImg, ogType: 'product', noindex: isHidden, jsonLd: [breadcrumbSchema, productSchema] })}
<body>
${topBar}
<main id="main-content" class="container" style="padding:28px 16px 48px;">
  <nav aria-label="Breadcrumb" style="font-size:0.85rem;margin-bottom:16px;color:#64748B;">
    <a href="/" style="color:#061A2B;">Home</a> &rsaquo; <a href="/categories/${cat.slug}/" style="color:#061A2B;">${esc(cat.name)}</a> &rsaquo; <span>${esc(p.name)}</span>
  </nav>
  <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:28px;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:22px;">
    <div class="gallery-main" style="background:#F8FAFC;border-radius:12px;display:flex;align-items:center;justify-content:center;min-height:300px;padding:16px;">
      <img src="${esc(imgRel)}" alt="${esc(p.name)} - ${esc(brand)}" width="480" height="380" decoding="async" style="max-width:100%;max-height:380px;object-fit:contain;">
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <span style="font-size:0.8rem;font-weight:800;color:#FF7900;text-transform:uppercase;letter-spacing:0.04em;">${esc(brand)} &bull; ${esc(cat.name)}</span>
      <h1 style="margin:0;font-size:clamp(1.35rem,2.5vw,1.85rem);color:#061A2B;">${esc(p.name)}</h1>
      ${priceBlock}
      <p style="margin:0;font-size:0.84rem;color:#64748B;">Final rate, stock availability, and delivery charges to your site in Samastipur or Bihar are confirmed manually on WhatsApp/call.</p>
      ${p.description ? `<p style="margin:4px 0 0;color:#334155;line-height:1.55;">${esc(p.description)}</p>` : ''}
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
        <button type="button" id="staticAddCartBtn" data-id="${esc(p.id)}" style="background:#061A2B;color:#fff;border:none;padding:11px 18px;border-radius:8px;font-weight:700;cursor:pointer;">Add to Enquiry Cart</button>
        <button type="button" class="btn-save-product" data-save-id="${esc(p.id)}" aria-pressed="false" style="padding:10px 14px;border-radius:8px;border:1px solid #CBD5E1;background:#fff;color:#061A2B;font-weight:700;cursor:pointer;">Save</button>
        <a href="https://wa.me/919430047804?text=${waMsg}" target="_blank" rel="noopener noreferrer" style="background:#16A34A;color:#fff;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:700;">Enquire on WhatsApp</a>
        <a href="/product-details.html?id=${encodeURIComponent(p.id)}" style="background:#F1F5F9;color:#061A2B;padding:11px 16px;border-radius:8px;text-decoration:none;font-weight:700;">Variants &amp; Calculator</a>
      </div>
      ${specsRows ? `<table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:0.88rem;"><tbody>${specsRows}</tbody></table>` : ''}
    </div>
  </section>
  ${relatedHtml ? `<section style="margin-top:34px;">
    <h2 style="font-size:1.25rem;color:#061A2B;margin:0 0 14px;">Related ${esc(cat.name)} Products</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px;">${relatedHtml}</div>
  </section>` : ''}
</main>
${siteFooter}
<script>
document.getElementById('staticAddCartBtn')?.addEventListener('click', function () {
  try {
    var cart = JSON.parse(localStorage.getItem('sahu_cart') || '[]');
    if (!Array.isArray(cart)) cart = [];
    var id = this.getAttribute('data-id');
    var found = cart.find(function (i) { return i && i.id === id; });
    if (found) found.quantity = (Number(found.quantity) || 1) + 1;
    else cart.push({ id: id, quantity: 1 });
    localStorage.setItem('sahu_cart', JSON.stringify(cart));
    this.textContent = 'Added to Enquiry Cart ✓';
    if (typeof updateCartBadge === 'function') updateCartBadge();
  } catch (e) {}
});
document.querySelector('.btn-save-product')?.addEventListener('click', function () {
  var id = this.getAttribute('data-save-id');
  if (window.SahuSmartExperience && typeof window.SahuSmartExperience.toggleSaved === 'function') {
    window.SahuSmartExperience.toggleSaved(id);
  } else {
    try {
      var saved = JSON.parse(localStorage.getItem('sahu_saved_products') || '[]');
      if (!Array.isArray(saved)) saved = [];
      var idx = saved.indexOf(id);
      if (idx >= 0) saved.splice(idx, 1); else saved.unshift(id);
      localStorage.setItem('sahu_saved_products', JSON.stringify(saved));
      this.classList.toggle('is-saved', idx < 0);
    } catch (e) {}
  }
});
</script>
<script src="/js/utils/asset-loader.js" defer></script>
<script src="/js/main.js" defer></script>
<script src="/js/ui/polish.js" defer></script>
<script src="/js/features/smart-search.js" defer></script>
<script src="/js/features/smart-experience.js" defer></script>
</body>
</html>`;

  const pDir = path.join(ROOT, 'products', slug);
  fs.mkdirSync(pDir, { recursive: true });
  fs.writeFileSync(path.join(pDir, 'index.html'), html, 'utf8');
  prodCount++;
}

// 4. Generate Privacy Policy & Terms of Use
const policyPages = [
  {
    file: 'privacy-policy.html',
    canonical: `${ORIGIN}/privacy-policy`,
    title: 'Privacy Policy | Sahu Traders Samastipur',
    desc: 'Privacy Policy for Sahu Traders (sahutraders.co.in): LocalStorage usage, WhatsApp enquiry handling, and external links.',
    h1: 'Privacy Policy',
    body: `<p>Sahu Traders (Kothia, Samastipur, Bihar - 848122) operates <strong>sahutraders.co.in</strong> as a static product catalogue and enquiry website. We do not require user accounts, online payments, or server-side login.</p>
    <h2>1. Browser LocalStorage</h2>
    <p>To keep your enquiry cart, saved shortlist, construction calculator estimates, and optional recent search history working without an account, this website stores preferences locally in your own browser using <code>localStorage</code>. You can clear or pause search history at any time from the search bar or your browser settings.</p>
    <h2>2. WhatsApp &amp; Phone Enquiries</h2>
    <p>When you choose to send an enquiry or order summary via WhatsApp (<strong>+91 94300 47804</strong>) or place a phone call, your message is prepared in your browser and sent only when you manually confirm sending inside WhatsApp.</p>
    <h2>3. External Services &amp; Analytics</h2>
    <p>Our contact and footer links connect to external services such as Google Maps and WhatsApp. Optional privacy-friendly website analytics remain disabled unless explicitly enabled by the business owner, and no customer phone numbers or addresses are sent to analytics.</p>`
  },
  {
    file: 'terms-of-use.html',
    canonical: `${ORIGIN}/terms-of-use`,
    title: 'Terms of Use & Enquiry Information | Sahu Traders Samastipur',
    desc: 'Terms of Use for Sahu Traders: indicative product rates, manual availability confirmation, and delivery charge confirmation across Bihar.',
    h1: 'Terms of Use &amp; Enquiry Information',
    body: `<p>Welcome to <strong>sahutraders.co.in</strong>, the digital showroom for Sahu Traders, Kothia, Samastipur, Bihar - 848122.</p>
    <h2>1. Indicative Pricing &amp; Estimates</h2>
    <p>All prices, material quantities, and construction calculator totals shown on this website are <strong>indicative</strong>. Market rates for cement, TMT steel, sand, aggregate, bricks, tiles, and plumbing products fluctuate and vary by brand, grade, and quantity.</p>
    <h2>2. Manual Stock &amp; Delivery Confirmation</h2>
    <p>Adding products to your Enquiry Cart or generating a PDF/WhatsApp summary does not constitute a binding online sale. Stock availability, final billing rate, loading, and delivery charges across Samastipur and Bihar are confirmed manually by Sahu Traders on <strong>+91 94300 47804</strong>.</p>
    <h2>3. Product Specifications</h2>
    <p>Product photographs and specifications are compiled from manufacturer documentation for reference. Please inspect physical tile shades, finishes, and brand batches at our Kothia showroom before final dispatch.</p>`
  }
];

for (const pg of policyPages) {
  const html = `${headShell({ title: pg.title, desc: pg.desc, canonical: pg.canonical })}
<body>
${topBar}
<main id="main-content" class="container" style="padding:32px 16px 56px;max-width:860px;line-height:1.7;color:#1E293B;">
  <h1 style="color:#061A2B;margin-bottom:16px;">${pg.h1}</h1>
  ${pg.body}
</main>
${siteFooter}
<script src="/js/utils/asset-loader.js" defer></script>
<script src="/js/main.js" defer></script>
<script src="/js/ui/polish.js" defer></script>
<script src="/js/features/smart-search.js" defer></script>
<script src="/js/features/smart-experience.js" defer></script>
</body>
</html>`;
  fs.writeFileSync(path.join(ROOT, pg.file), html, 'utf8');
}

// 5. Update robots.txt
const robotsTxt = `User-agent: *
Allow: /
Disallow: /scripts/
Disallow: /node_modules/
Disallow: /review-screenshots/
Disallow: /sahu-traders/

Sitemap: ${ORIGIN}/sitemap.xml
`;
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');

// 6. Generate clean sitemap.xml with real lastmod dates
function fileLastMod(rel) {
  try {
    return fs.statSync(path.join(ROOT, rel)).mtime.toISOString().slice(0, 10);
  } catch {
    return productsMtime;
  }
}

const staticUrls = [
  { loc: `${ORIGIN}/`, lastmod: fileLastMod('index.html'), changefreq: 'daily', priority: '1.0' },
  { loc: `${ORIGIN}/products`, lastmod: fileLastMod('products.html'), changefreq: 'daily', priority: '0.9' },
  { loc: `${ORIGIN}/construction-calculators`, lastmod: fileLastMod('construction-calculators.html'), changefreq: 'weekly', priority: '0.8' },
  { loc: `${ORIGIN}/about`, lastmod: fileLastMod('about.html'), changefreq: 'monthly', priority: '0.7' },
  { loc: `${ORIGIN}/contact`, lastmod: fileLastMod('contact.html'), changefreq: 'monthly', priority: '0.7' },
  { loc: `${ORIGIN}/enquiry`, lastmod: fileLastMod('enquiry.html'), changefreq: 'monthly', priority: '0.6' },
  { loc: `${ORIGIN}/bulk-enquiry`, lastmod: fileLastMod('bulk-enquiry.html'), changefreq: 'monthly', priority: '0.6' },
  { loc: `${ORIGIN}/privacy-policy`, lastmod: fileLastMod('privacy-policy.html'), changefreq: 'yearly', priority: '0.4' },
  { loc: `${ORIGIN}/terms-of-use`, lastmod: fileLastMod('terms-of-use.html'), changefreq: 'yearly', priority: '0.4' }
];

for (const cat of CATEGORIES) {
  staticUrls.push({
    loc: `${ORIGIN}/categories/${cat.slug}/`,
    lastmod: productsMtime,
    changefreq: 'weekly',
    priority: '0.85'
  });
}

for (const p of products) {
  if (p.catalogueHidden) continue;
  staticUrls.push({
    loc: `${ORIGIN}/products/${prodSlugs.get(p.id)}/`,
    lastmod: productsMtime,
    changefreq: 'monthly',
    priority: '0.7'
  });
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrls.map(u => `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');

// 7. Ensure cart.html, checkout.html, 404.html have noindex, follow & update og:image on root HTMLs
for (const fname of fs.readdirSync(ROOT)) {
  if (!fname.endsWith('.html')) continue;
  const fp = path.join(ROOT, fname);
  let h = fs.readFileSync(fp, 'utf8');
  let changed = false;
  if (['cart.html', 'checkout.html', '404.html'].includes(fname) && !h.includes('name="robots"')) {
    h = h.replace('<meta name="viewport"', '<meta name="robots" content="noindex, follow">\n  <meta name="viewport"');
    changed = true;
  }
  if (h.includes('sahu-traders-storefront.webp') && h.includes('property="og:image"')) {
    h = h.replace(
      /<meta property="og:image" content="[^"]*">/,
      `<meta property="og:image" content="${OG_IMAGE}">`
    );
    changed = true;
  }
  if (changed) fs.writeFileSync(fp, h, 'utf8');
}

console.log(`Generated ${catCount} category pages, ${prodCount} product pages, 2 policy pages, robots.txt, and sitemap.xml (${staticUrls.length} URLs).`);

// 8. Mirror products.html to products/index.html with root-relative paths so /products/?category=... never shows directory index
const prodListingHtml = toRootRelative(fs.readFileSync(path.join(ROOT, 'products.html'), 'utf8'));
fs.mkdirSync(path.join(ROOT, 'products'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'products', 'index.html'), prodListingHtml, 'utf8');
