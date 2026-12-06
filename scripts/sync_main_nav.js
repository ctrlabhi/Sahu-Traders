const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const pages = [
  'index.html', 'products.html', 'product-details.html', 'cart.html', 'checkout.html',
  'construction-calculators.html', 'about.html', 'contact.html', 'bulk-enquiry.html', 'enquiry.html'
];

function buildNav(activeKey) {
  const isHome = activeKey === 'index.html';
  const isCalc = activeKey === 'construction-calculators.html';
  const isBulk = activeKey === 'bulk-enquiry.html';
  const isAbout = activeKey === 'about.html';
  const isContact = activeKey === 'contact.html';

  const cls = (on) => (on ? ' active' : '');
  const lnk = (on) => (on ? ' home-active' : '');

  return `<nav class="main-nav" id="main-navigation" aria-label="Primary navigation">
    <div class="site-container">
      <ul class="nav-list">
        <li class="nav-item${cls(isHome)}">
          <a href="/" class="nav-link${lnk(isHome)}">
            <svg viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
            <span>Home</span>
          </a>
        </li>
        <li class="nav-item has-dropdown">
          <a href="/products?category=tiles" class="nav-link">
            <svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg>
            <span>Tiles</span>
            <svg class="arrow-down" viewBox="0 0 24 24" fill="none" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </a>
          <ul class="dropdown-menu">
            <li class="dropdown-item"><a href="/products?category=simpolo">Simpolo Tiles &amp; Bathware</a></li>
            <li class="dropdown-item"><a href="/products?category=tiles">All Tiles &amp; Wall Tiles</a></li>
          </ul>
        </li>
        <li class="nav-item">
          <a href="/products?category=cement" class="nav-link">
            <svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/></svg>
            <span>Cement</span>
          </a>
        </li>
        <li class="nav-item has-dropdown">
          <a href="/products?category=sand" class="nav-link">
            <svg viewBox="0 0 24 24"><path d="M12 3L2 19h20L12 3zm0 4.5l5.5 9h-11l5.5-9z"/></svg>
            <span>Sand &amp; Aggregate</span>
            <svg class="arrow-down" viewBox="0 0 24 24" fill="none" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </a>
          <ul class="dropdown-menu">
            <li class="dropdown-item"><a href="/products?category=sand">Sand (Balu)</a></li>
            <li class="dropdown-item"><a href="/products?category=aggregate">Aggregate (Gitti)</a></li>
          </ul>
        </li>
        <li class="nav-item">
          <a href="/products?category=bricks" class="nav-link">
            <svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="4" rx="1"/><rect x="2" y="10" width="9" height="4" rx="1"/><rect x="13" y="10" width="9" height="4" rx="1"/><rect x="2" y="16" width="20" height="4" rx="1"/></svg>
            <span>Bricks &amp; Blocks</span>
          </a>
        </li>
        <li class="nav-item">
          <a href="/products?category=steel" class="nav-link">
            <svg viewBox="0 0 24 24"><path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/></svg>
            <span>Steel &amp; TMT</span>
          </a>
        </li>
        <li class="nav-item">
          <a href="/products?category=plumbing" class="nav-link">
            <svg viewBox="0 0 24 24"><path d="M18 10h-2V7a3 3 0 00-6 0v3H8a2 2 0 00-2 2v2a2 2 0 002 2h1v4h6v-4h1a2 2 0 002-2v-2a2 2 0 00-2-2zm-6-3a1 1 0 012 0v3h-2V7z"/></svg>
            <span>Plumbing</span>
          </a>
        </li>
        <li class="nav-item has-dropdown${cls(isCalc)}">
          <a href="/construction-calculators" class="nav-link${lnk(isCalc)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="16" y2="15"/></svg>
            <span>Calculators</span>
            <svg class="arrow-down" viewBox="0 0 24 24" fill="none" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </a>
          <ul class="dropdown-menu">
            <li class="dropdown-item"><a href="/construction-calculators?tool=tiles">Tiles Calculator</a></li>
            <li class="dropdown-item"><a href="/construction-calculators?tool=bricks">Bricks Calculator</a></li>
            <li class="dropdown-item"><a href="/construction-calculators?tool=cement">Cement Calculator</a></li>
            <li class="dropdown-item"><a href="/construction-calculators?tool=sand">Sand (Balu) Calculator</a></li>
            <li class="dropdown-item"><a href="/construction-calculators?tool=aggregate">Aggregate (Gitti) Calculator</a></li>
            <li class="dropdown-item"><a href="/construction-calculators?tool=steel">Steel (Sariya) Calculator</a></li>
            <li class="dropdown-item"><a href="/construction-calculators?tool=area">Area Calculator</a></li>
            <li class="dropdown-item"><a href="/construction-calculators?tool=converter">Unit Converter</a></li>
            <li class="dropdown-item"><a href="/construction-calculators?tool=budget">Material Budget Calculator</a></li>
          </ul>
        </li>
        <li class="nav-item${cls(isBulk)}">
          <a href="/bulk-enquiry" class="nav-link${lnk(isBulk)}"><span>Bulk Order</span></a>
        </li>
        <li class="nav-item has-dropdown nav-align-right${cls(isAbout)}">
          <a href="/about" class="nav-link${lnk(isAbout)}">
            <span>About Us</span>
            <svg class="arrow-down" viewBox="0 0 24 24" fill="none" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </a>
          <ul class="dropdown-menu">
            <li class="dropdown-item"><a href="/about">About Sahu Traders</a></li>
            <li class="dropdown-item"><a href="/about#showroom-gallery">Showroom Gallery</a></li>
          </ul>
        </li>
        <li class="nav-item${cls(isContact)}">
          <a href="/contact" class="nav-link${lnk(isContact)}"><span>Contact Us</span></a>
        </li>
      </ul>
    </div>
  </nav>`;
}

for (const file of pages) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) continue;
  let html = fs.readFileSync(full, 'utf8');
  const nextNav = buildNav(file);
  const replaced = html.replace(/<nav class="main-nav" id="main-navigation"[\s\S]*?<\/nav>/, nextNav);
  if (replaced !== html) {
    fs.writeFileSync(full, replaced);
    console.log('Updated nav ->', file);
  }
}
