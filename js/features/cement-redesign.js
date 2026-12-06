(function (root) {
  'use strict';

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function buildHeroHtml() {
    const slides = [
      {
        kicker: 'PREMIUM QUALITY',
        title: 'Cement <span>Collection</span>',
        sub: 'Strong Foundation for Every Construction',
        img: '/assets/images/banners/cement-packshots.webp',
        alt: 'UltraTech, ACC, Dalmia and Ambuja Cement Bags at Sahu Traders'
      },
      {
        kicker: 'AUTHORISED SUPPLY',
        title: 'OPC, PPC &amp; <span>PSC Cement</span>',
        sub: 'RCC Slabs | Brickwork | Plastering | Mass Concrete',
        img: '/assets/images/banners/banner-ultratech-promo.webp',
        alt: 'UltraTech Cement Range at Sahu Traders Samastipur'
      }
    ];

    return `
      <section class="tiles-hero-banner cement-hero-banner" aria-label="Cement Collection Highlight">
        ${slides.map((s, idx) => `
          <div class="tiles-hero-slide${idx === 0 ? ' active' : ''}" data-cslide="${idx}">
            <div class="tiles-hero-content">
              <p class="tiles-hero-kicker">${s.kicker}</p>
              <h2 class="tiles-hero-title">${s.title}</h2>
              <p class="tiles-hero-sub">${s.sub}</p>
              <div class="tiles-hero-benefits">
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>High Strength</span></div>
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg><span>Long Lasting</span></div>
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18"/></svg><span>Reliable Quality</span></div>
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14"/></svg><span>Construction Solutions</span></div>
              </div>
              <a href="#cementShowcaseBrowse" class="tiles-hero-cta">Explore Cement Range &rarr;</a>
            </div>
            <div class="tiles-hero-media">
              <img src="${s.img}" alt="${esc(s.alt)}" width="768" height="320" ${idx === 0 ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy" decoding="async"'} style="object-position:center;">
            </div>
          </div>
        `).join('')}
        <div class="tiles-hero-dots" role="tablist" aria-label="Cement hero slides">
          ${slides.map((_, idx) => `<button type="button" class="tiles-hero-dot${idx === 0 ? ' active' : ''}" data-cdot="${idx}" aria-label="Slide ${idx + 1}"></button>`).join('')}
        </div>
      </section>
    `;
  }

  function calcBags({ app, areaSqft, thicknessIn, mixRatio, bagKg, wastagePct }) {
    const areaSqm = areaSqft * 0.092903;
    const thickM = thicknessIn * 0.0254;
    const wetVol = areaSqm * thickM;
    // Dry volume factor: 1.54 for concrete, 1.33 for mortar/plaster/brickwork
    const dryFactor = (app === 'brickwork' || app === 'plastering') ? 1.33 : 1.54;
    const dryVol = wetVol * dryFactor;
    const parts = mixRatio.split(':').map(Number);
    const sumParts = parts.reduce((a, b) => a + b, 0) || 5.5;
    const cementVol = (parts[0] / sumParts) * dryVol;
    const cementKgBase = cementVol * 1440; // bulk density 1440 kg/m3
    const wastageKg = cementKgBase * (wastagePct / 100);
    const totalKg = cementKgBase + wastageKg;
    const bags = Math.max(1, Math.ceil(totalKg / bagKg));
    return {
      wetVol: wetVol.toFixed(2),
      totalKg: Math.round(totalKg),
      wastageBags: Math.ceil(wastageKg / bagKg),
      bags
    };
  }

  function initCementShowcase(mountEl, allProducts) {
    if (!mountEl) return;
    const cements = allProducts.filter(p => !p.catalogueHidden && p.category === 'Cement');

    const catDefs = [
      { key: 'all', label: 'All Cement', match: () => true },
      { key: 'PPC Cement', label: 'PPC Cement', match: p => (p.cement?.typeFilters || [p.subcategory]).includes('PPC Cement') },
      { key: 'OPC Cement', label: 'OPC Cement', match: p => (p.cement?.typeFilters || [p.subcategory]).includes('OPC Cement') },
      { key: 'OPC 43', label: 'OPC 43 Grade', match: p => String(p.cement?.grade) === '43' },
      { key: 'OPC 53', label: 'OPC 53 Grade', match: p => String(p.cement?.grade) === '53' },
      { key: 'PSC Cement', label: 'PSC Cement', match: p => (p.cement?.typeFilters || [p.subcategory]).includes('PSC Cement') },
      { key: 'Composite Cement', label: 'Composite Cement', match: p => (p.cement?.typeFilters || [p.subcategory]).includes('Composite Cement') },
      { key: 'White Cement', label: 'White Cement', match: p => (p.cement?.typeFilters || [p.subcategory]).includes('White Cement') },
      { key: 'Specialty Cement', label: 'Speciality Cement', match: p => (p.cement?.typeFilters || [p.subcategory]).includes('Specialty Cement') }
    ].map(c => ({ ...c, count: cements.filter(c.match).length })).filter(c => c.count > 0);

    const brandCounts = new Map();
    cements.forEach(c => { if (c.brand && c.brand !== 'Standard Commercial') brandCounts.set(c.brand, (brandCounts.get(c.brand) || 0) + 1); });
    const brands = [...brandCounts.entries()].sort((a, b) => b[1] - a[1]);
    const allBrandsList = [...new Set(cements.map(c => c.brand).filter(Boolean))].sort();
    const grades = [...new Set(cements.map(c => c.cement?.grade).filter(Boolean).map(String))].sort();
    const weights = [...new Set(cements.flatMap(c => c.cement?.packWeights || []).map(String))].sort((a, b) => Number(a) - Number(b));

    const state = { cat: 'all', brand: 'all', type: '', grade: '', weight: '', price: '', sort: 'featured', query: '', view: 'grid', limit: 20 };

    mountEl.innerHTML = `
      ${buildHeroHtml()}
      <nav class="tiles-breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a> &rsaquo; <a href="/products.html">All Products</a> &rsaquo; <span>Cement Collection</span>
      </nav>
      <div class="tiles-showcase-shell" id="cementShowcaseBrowse">
        <aside class="tiles-panel-card tiles-cat-sidebar" aria-label="Cement Categories">
          <div class="tiles-panel-head">
            <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16v14H4z"/><path d="M8 6V4h8v2"/></svg> Cement Categories</h2>
          </div>
          <div class="tiles-cat-list">
            ${catDefs.map(c => `
              <button type="button" class="tiles-cat-item${c.key === 'all' ? ' active' : ''}" data-c-cat="${esc(c.key)}">
                <img src="/assets/images/categories/cat-cement.webp" alt="" width="36" height="36" loading="lazy">
                <span class="tiles-cat-label">${esc(c.label)}</span>
                <span class="tiles-cat-count">${c.count}</span>
              </button>
            `).join('')}
          </div>
        </aside>

        <section aria-label="Cement Product Catalogue">
          <div class="tiles-main-header">
            <div class="tiles-main-title-wrap">
              <h1>Cement Collection</h1>
              <span class="tiles-count-text" id="cementGridCount">(${cements.length} Products)</span>
            </div>
            <div class="tiles-toolbar-controls">
              <label style="font-size:0.82rem;font-weight:700;color:#475569;">Sort By:
                <select id="cSortSelect" class="tiles-filter-select" style="margin-left:4px;">
                  <option value="featured">Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </label>
              <div class="tiles-view-toggle" role="group" aria-label="Layout toggle">
                <button type="button" class="tiles-view-btn active" data-cview="grid" aria-label="Grid view">
                  <svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg>
                </button>
                <button type="button" class="tiles-view-btn" data-cview="list" aria-label="List view">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>
                </button>
              </div>
            </div>
          </div>

          <div class="tiles-filter-bar mobile-collapsed" id="cementFilterBar">
            <input type="search" id="cSearchInput" class="tiles-search-inline" placeholder="Search cement by brand, grade or type...">
            <button type="button" class="tiles-mobile-filter-trigger" id="cMobileFilterBtn">Filters &#9662;</button>
            <select id="cBrand" class="tiles-filter-select" aria-label="Filter by Brand">
              <option value="all">Brand (All)</option>
              ${allBrandsList.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}
            </select>
            <select id="cGrade" class="tiles-filter-select" aria-label="Filter by Grade">
              <option value="">Grade (All)</option>
              ${grades.map(g => `<option value="${esc(g)}">OPC ${esc(g)} Grade</option>`).join('')}
            </select>
            <select id="cWeight" class="tiles-filter-select" aria-label="Filter by Pack Size">
              <option value="">Pack Size (All)</option>
              ${weights.map(w => `<option value="${esc(w)}">${esc(w)} Kg Bag</option>`).join('')}
            </select>
            <select id="cPrice" class="tiles-filter-select" aria-label="Filter by Price">
              <option value="">Price Range (All)</option>
              <option value="0-380">Under ₹380</option>
              <option value="380-420">₹380 – ₹420</option>
              <option value="420-99999">₹420 &amp; Above</option>
            </select>
            <button type="button" class="tiles-clear-btn" id="cClearBtn">Clear All</button>
          </div>

          <div class="tiles-products-grid" id="cementRedesignedGrid"></div>
          <div style="text-align:center;margin-top:20px;" id="cementLoadMoreWrap">
            <button type="button" id="cementLoadMoreBtn" class="tiles-hero-cta" style="margin:0 auto;">Load More Cement</button>
          </div>
        </section>

        <aside class="tiles-panel-card tiles-brands-aside" aria-label="Top Cement Brands">
          <div class="tiles-panel-head">
            <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9"/></svg> Top Cement Brands</h3>
          </div>
          <div class="tiles-brands-list">
            ${brands.slice(0, 8).map(([b, cnt]) => `
              <button type="button" class="tiles-brand-tile" data-c-brand="${esc(b)}">
                <strong style="color:#061A2B;font-size:0.84rem;">${esc(b)}</strong>
                <span>${cnt} Products</span>
              </button>
            `).join('')}
            <button type="button" class="tiles-brand-tile" data-c-brand="all">
              <strong style="color:#D95300;font-size:0.84rem;">View All Brands &rarr;</strong>
              <span>${cements.length} Total</span>
            </button>
          </div>
        </aside>
      </div>

      <section class="cement-benefits-strip" aria-label="Customer Benefits">
        <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div><div><strong>100% Genuine Products</strong><span>Fresh manufacturer batches</span></div></div>
        <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg></div><div><strong>Timely Site Delivery</strong><span>Samastipur &amp; across Bihar</span></div></div>
        <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg></div><div><strong>Trusted Brands</strong><span>UltraTech, ACC, Ambuja, Dalmia &amp; more</span></div></div>
        <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg></div><div><strong>Expert Guidance</strong><span>Quick WhatsApp quote &amp; support</span></div></div>
      </section>

      <section class="cement-bottom-trio" aria-label="Cement Tools and Guide">
        <div class="cement-promo-card">
          <div>
            <h3 style="margin:0 0 6px;font-size:1.3rem;color:#fff;">Build Stronger with <span style="color:#FF7900;">Trusted Cement</span></h3>
            <p style="margin:0;font-size:0.84rem;color:#CBD5E1;">For Homes, Commercial &amp; Large Projects across Bihar.</p>
          </div>
          <img src="/assets/images/banners/promo-cement-900.webp" alt="Cement Supply for Construction" loading="lazy">
          <a href="#cementShowcaseBrowse" class="tiles-hero-cta" style="margin-top:12px;">Explore Cement &rarr;</a>
        </div>

        <div class="cement-calc-card" id="inlineCementCalc">
          <h3><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF7900" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/></svg> Cement Requirement Calculator</h3>
          <div class="cement-calc-grid">
            <label class="cement-calc-field">Application
              <select id="ccApp">
                <option value="slab">RCC Slab</option>
                <option value="concrete">Concrete Work</option>
                <option value="brickwork">Brickwork</option>
                <option value="plastering">Plastering</option>
                <option value="flooring">Flooring</option>
              </select>
            </label>
            <label class="cement-calc-field">Mix Ratio
              <select id="ccMix">
                <option value="1:1.5:3">1:1.5:3 (M20 RCC)</option>
                <option value="1:2:4">1:2:4 (M15 Concrete)</option>
                <option value="1:4">1:4 (Plaster / Mortar)</option>
                <option value="1:6">1:6 (Brickwork)</option>
              </select>
            </label>
            <label class="cement-calc-field">Area (Sq. Ft.)
              <input type="number" id="ccArea" value="1000" min="1" max="1000000">
            </label>
            <label class="cement-calc-field">Thickness (Inches)
              <input type="number" id="ccThick" value="5" min="0.5" max="48" step="0.5">
            </label>
            <label class="cement-calc-field">Wastage (%)
              <input type="number" id="ccWastage" value="5" min="0" max="25">
            </label>
            <label class="cement-calc-field">Cement Product
              <select id="ccProduct">
                ${cements.slice(0, 15).map(p => `<option value="${esc(p.id)}" data-price="${p.price || 0}">${esc(p.name)}${p.price ? ` (₹${p.price})` : ''}</option>`).join('')}
              </select>
            </label>
          </div>
          <button type="button" id="ccRunBtn" class="tiles-hero-cta" style="width:100%;">Calculate Requirement</button>
          <div class="cement-calc-result" id="ccResultBox"></div>
          <p style="margin:0;font-size:0.7rem;color:#64748B;line-height:1.35;">Calculations provide approximate material estimates. Actual requirements depend on construction specifications, mix design and site conditions. Consult a qualified engineer before purchasing materials.</p>
        </div>

        <div class="cement-guide-card">
          <h3><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF7900" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Which Cement to Choose?</h3>
          <div class="cement-guide-list">
            <div class="cement-guide-item"><strong>OPC (43 / 53 Grade)</strong><span style="font-size:0.76rem;color:#475569;">Fast initial strength; suited for RCC slabs, columns, beams, and heavy structures.</span><button type="button" data-guide-cat="OPC Cement">Explore OPC Cement &rarr;</button></div>
            <div class="cement-guide-item"><strong>PPC Cement</strong><span style="font-size:0.76rem;color:#475569;">Durable, crack-resistant with low heat of hydration; ideal for general brickwork &amp; plastering.</span><button type="button" data-guide-cat="PPC Cement">Explore PPC Cement &rarr;</button></div>
            <div class="cement-guide-item"><strong>PSC &amp; Composite Cement</strong><span style="font-size:0.76rem;color:#475569;">Enhanced sulphate/corrosion resistance for damp soils, foundations, and long-term durability.</span><button type="button" data-guide-cat="PSC Cement">Explore PSC Cement &rarr;</button></div>
            <div class="cement-guide-item"><strong>White Cement</strong><span style="font-size:0.76rem;color:#475569;">Decorative finish, marble fixing, terrazzo, and architectural wall/floor applications.</span><button type="button" data-guide-cat="White Cement">Explore White Cement &rarr;</button></div>
          </div>
        </div>
      </section>
    `;

    // Hero slide toggle
    const cSlides = [...mountEl.querySelectorAll('[data-cslide]')];
    const cDots = [...mountEl.querySelectorAll('[data-cdot]')];
    cDots.forEach(d => d.addEventListener('click', () => {
      const idx = Number(d.dataset.cdot);
      cSlides.forEach((s, i) => s.classList.toggle('active', i === idx));
      cDots.forEach((x, i) => x.classList.toggle('active', i === idx));
    }));

    const gridEl = mountEl.querySelector('#cementRedesignedGrid');
    const countEl = mountEl.querySelector('#cementGridCount');
    const loadWrap = mountEl.querySelector('#cementLoadMoreWrap');
    const loadBtn = mountEl.querySelector('#cementLoadMoreBtn');
    if (typeof initProductCardControls === 'function') initProductCardControls(gridEl);

    function applyAndRender() {
      const catDef = catDefs.find(c => c.key === state.cat) || catDefs[0];
      const q = state.query.trim().toLowerCase();
      let list = cements.filter(item => {
        if (!catDef.match(item)) return false;
        if (state.brand !== 'all' && item.brand !== state.brand) return false;
        if (state.grade && String(item.cement?.grade || '') !== state.grade) return false;
        if (state.weight && !(item.cement?.packWeights || []).map(String).includes(state.weight)) return false;
        if (state.price) {
          const [minP, maxP] = state.price.split('-').map(Number);
          if (item.price == null || item.price < minP || item.price > maxP) return false;
        }
        if (q) {
          const hay = `${item.name} ${item.brand || ''} ${item.subcategory || ''} ${item.cement?.grade || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      if (state.sort === 'price-asc') list.sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
      else if (state.sort === 'price-desc') list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
      else if (state.sort === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name));

      countEl.textContent = `(${list.length} Products)`;
      gridEl.classList.toggle('is-list-view', state.view === 'list');
      const slice = list.slice(0, state.limit);
      gridEl.innerHTML = slice.length
        ? slice.map(renderProductCard).join('')
        : `<div style="grid-column:1/-1;background:#fff;padding:28px;border-radius:12px;text-align:center;color:#475569;"><strong>No cement products match the selected filters.</strong><br><button type="button" class="tiles-clear-btn" onclick="document.getElementById('cClearBtn')?.click()">Reset Filters</button></div>`;
      window.SahuSmartExp?.syncSavedButtons();
      const hasMore = slice.length < list.length;
      loadWrap.style.display = hasMore ? 'block' : 'none';
      if (hasMore) loadBtn.textContent = `Load More Cement (${slice.length} of ${list.length})`;
    }

    mountEl.querySelectorAll('[data-c-cat]').forEach(btn => btn.addEventListener('click', () => {
      state.cat = btn.dataset.cCat;
      state.limit = 20;
      mountEl.querySelectorAll('[data-c-cat]').forEach(b => b.classList.toggle('active', b === btn));
      applyAndRender();
    }));

    mountEl.querySelectorAll('[data-c-brand]').forEach(btn => btn.addEventListener('click', () => {
      state.brand = btn.dataset.cBrand;
      mountEl.querySelector('#cBrand').value = state.brand;
      state.limit = 20;
      mountEl.querySelectorAll('[data-c-brand]').forEach(b => b.classList.toggle('active', b === btn));
      applyAndRender();
    }));

    mountEl.querySelector('#cMobileFilterBtn').addEventListener('click', () => mountEl.querySelector('#cementFilterBar').classList.toggle('mobile-collapsed'));
    [['#cBrand', 'brand'], ['#cGrade', 'grade'], ['#cWeight', 'weight'], ['#cPrice', 'price']].forEach(([s, k]) => {
      mountEl.querySelector(s).addEventListener('change', e => { state[k] = e.target.value; state.limit = 20; applyAndRender(); });
    });
    mountEl.querySelector('#cSortSelect').addEventListener('change', e => { state.sort = e.target.value; applyAndRender(); });
    mountEl.querySelector('#cSearchInput').addEventListener('input', e => { state.query = e.target.value; state.limit = 20; applyAndRender(); });
    mountEl.querySelectorAll('[data-cview]').forEach(b => b.addEventListener('click', () => {
      state.view = b.dataset.cview;
      mountEl.querySelectorAll('[data-cview]').forEach(x => x.classList.toggle('active', x === b));
      applyAndRender();
    }));
    mountEl.querySelector('#cClearBtn').addEventListener('click', () => {
      Object.assign(state, { cat: 'all', brand: 'all', grade: '', weight: '', price: '', sort: 'featured', query: '', limit: 20 });
      mountEl.querySelector('#cBrand').value = 'all';
      ['#cGrade', '#cWeight', '#cPrice'].forEach(s => { mountEl.querySelector(s).value = ''; });
      mountEl.querySelector('#cSortSelect').value = 'featured';
      mountEl.querySelector('#cSearchInput').value = '';
      mountEl.querySelectorAll('[data-c-cat]').forEach(b => b.classList.toggle('active', b.dataset.cCat === 'all'));
      applyAndRender();
    });
    loadBtn.addEventListener('click', () => { state.limit += 20; applyAndRender(); });
    mountEl.querySelectorAll('[data-guide-cat]').forEach(b => b.addEventListener('click', () => {
      state.cat = b.dataset.guideCat;
      state.limit = 20;
      mountEl.querySelectorAll('[data-c-cat]').forEach(x => x.classList.toggle('active', x.dataset.cCat === state.cat));
      applyAndRender();
      mountEl.querySelector('#cementShowcaseBrowse')?.scrollIntoView({ behavior: 'smooth' });
    }));

    // Calculator logic
    const runCalc = () => {
      const app = mountEl.querySelector('#ccApp').value;
      const mixRatio = mountEl.querySelector('#ccMix').value;
      const areaSqft = Math.max(1, Number(mountEl.querySelector('#ccArea').value) || 1000);
      const thicknessIn = Math.max(0.5, Number(mountEl.querySelector('#ccThick').value) || 5);
      const wastagePct = Math.max(0, Number(mountEl.querySelector('#ccWastage').value) || 0);
      const prodSel = mountEl.querySelector('#ccProduct');
      const prodId = prodSel.value;
      const unitPrice = Number(prodSel.selectedOptions[0]?.dataset.price || 0);
      const res = calcBags({ app, areaSqft, thicknessIn, mixRatio, bagKg: 50, wastagePct });
      const costStr = unitPrice > 0 ? `Est. Cost: <strong>₹${(res.bags * unitPrice).toLocaleString('en-IN')}</strong>` : 'Rate on Request';
      mountEl.querySelector('#ccResultBox').innerHTML = `
        <div><strong>Estimated Requirement: ${res.bags} Bags</strong> (50 Kg each, ${res.totalKg} kg total)</div>
        <div style="font-size:0.75rem;color:#475569;margin:3px 0 8px;">Wet Volume: ${res.wetVol} m³ &bull; Incl. ${res.wastageBags} wastage bags &bull; ${costStr}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="ccAddCartBtn" style="background:#FFFFFF;color:#D95300;border:1.5px solid #FF7900;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.78rem;cursor:pointer;">Add ${res.bags} Bags to Cart</button>
          <a href="https://wa.me/919430047804?text=${encodeURIComponent(`Hello Sahu Traders, I need ~${res.bags} cement bags (${prodSel.selectedOptions[0]?.textContent}) for ${areaSqft} sq ft (${app}). Please share latest rate.`)}" target="_blank" rel="noopener noreferrer" style="background:#16A34A;color:#fff;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.78rem;text-decoration:none;">WhatsApp Requirement</a>
        </div>
      `;
      mountEl.querySelector('#ccAddCartBtn')?.addEventListener('click', () => {
        if (typeof CartManager !== 'undefined') CartManager.addItem(prodId, res.bags);
      });
    };
    mountEl.querySelector('#ccRunBtn').addEventListener('click', runCalc);
    runCalc();

    applyAndRender();
  }

  root.SahuCementRedesign = { initCementShowcase, calcBags };
})(typeof globalThis !== 'undefined' ? globalThis : this);
