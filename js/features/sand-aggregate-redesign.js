(function (root) {
  'use strict';

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function normUrl(u) {
    if (!u) return '/assets/images/categories/cat-sand.webp';
    return (u.startsWith('/') || u.startsWith('http') || u.startsWith('data:')) ? u : '/' + u;
  }

  function buildHeroHtml() {
    const slides = [
      {
        kicker: 'CONSTRUCTION ESSENTIALS',
        title: 'Sand &amp; <span>Aggregate Collection</span>',
        sub: 'Balu, Gitti, Stone, Ballast &amp; More for Strong and Durable Construction',
        img: '/assets/images/products/aggregate/aggregate-20mm-blue-metal.webp',
        alt: 'Crushed Stone Aggregate and River Sand at Sahu Traders'
      },
      {
        kicker: 'RIVER SAND & M-SAND',
        title: 'Washed <span>Balu &amp; Gitti</span>',
        sub: 'Sone River Sand | Plastering Balu | 10mm &amp; 20mm Aggregate',
        img: '/assets/images/products/sand/sand-coarse-m-sand.webp',
        alt: 'Coarse River Sand and M-Sand at Sahu Traders Samastipur'
      }
    ];

    return `
      <section class="tiles-hero-banner" aria-label="Sand and Aggregate Highlight">
        ${slides.map((s, idx) => `
          <div class="tiles-hero-slide${idx === 0 ? ' active' : ''}" data-sslide="${idx}">
            <div class="tiles-hero-content">
              <p class="tiles-hero-kicker">${s.kicker}</p>
              <h2 class="tiles-hero-title">${s.title}</h2>
              <p class="tiles-hero-sub">${s.sub}</p>
              <div class="tiles-hero-benefits">
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9"/></svg><span>High Quality</span></div>
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Consistent Supply</span></div>
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg><span>Bulk Quantity</span></div>
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14"/></svg><span>Construction Solutions</span></div>
              </div>
              <a href="#sandShowcaseBrowse" class="tiles-hero-cta">Explore Materials &rarr;</a>
            </div>
            <div class="tiles-hero-media">
              <img src="${s.img}" alt="${esc(s.alt)}" width="768" height="320" ${idx === 0 ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy" decoding="async"'}>
            </div>
          </div>
        `).join('')}
        <div class="tiles-hero-dots" role="tablist" aria-label="Sand and Aggregate hero slides">
          ${slides.map((_, idx) => `<button type="button" class="tiles-hero-dot${idx === 0 ? ' active' : ''}" data-sdot="${idx}" aria-label="Slide ${idx + 1}"></button>`).join('')}
        </div>
      </section>
    `;
  }

  function initSandAggregateShowcase(mountEl, allProducts, initialTab = 'all') {
    if (!mountEl) return;
    const materials = allProducts.filter(p => !p.catalogueHidden && (p.category === 'Sand (Balu)' || p.category === 'Aggregate (Gitti)'));

    const subMap = new Map();
    const subThumb = new Map();
    materials.forEach(m => {
      const sub = m.subcategory || m.category;
      subMap.set(sub, (subMap.get(sub) || 0) + 1);
      const thumb = m.thumbnail || m.image;
      if (!subThumb.has(sub) && thumb) subThumb.set(sub, normUrl(thumb));
    });

    const catEntries = [
      { key: 'all', label: 'All Materials', count: materials.length, thumb: '/assets/images/categories/cat-sand.webp', match: () => true },
      { key: 'Sand (Balu)', label: 'Sand (Balu)', count: materials.filter(m => m.category === 'Sand (Balu)').length, thumb: '/assets/images/categories/cat-sand.webp', match: m => m.category === 'Sand (Balu)' },
      { key: 'Aggregate (Gitti)', label: 'Aggregate (Gitti)', count: materials.filter(m => m.category === 'Aggregate (Gitti)').length, thumb: '/assets/images/categories/cat-aggregate.webp', match: m => m.category === 'Aggregate (Gitti)' },
      ...[...subMap.entries()].map(([sub, count]) => ({
        key: sub,
        label: sub,
        count,
        thumb: subThumb.get(sub) || '/assets/images/categories/cat-aggregate.webp',
        match: m => (m.subcategory || m.category) === sub
      }))
    ];

    const sizes = [...new Set(materials.map(m => (m.name.match(/\b(\d+mm)\b/i) || [])[1]).filter(Boolean))];
    const units = [...new Set(materials.map(m => m.unit).filter(Boolean))].sort();

    const state = {
      cat: initialTab === 'sand' ? 'Sand (Balu)' : initialTab === 'aggregate' ? 'Aggregate (Gitti)' : 'all',
      material: initialTab === 'sand' ? 'Sand (Balu)' : initialTab === 'aggregate' ? 'Aggregate (Gitti)' : 'all',
      size: '',
      unit: '',
      price: '',
      sort: 'featured',
      query: '',
      view: 'grid'
    };

    mountEl.innerHTML = `
      ${buildHeroHtml()}
      <nav class="tiles-breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a> &rsaquo; <a href="/products.html">All Products</a> &rsaquo; <span>Sand &amp; Aggregate</span>
      </nav>
      <div class="tiles-showcase-shell" id="sandShowcaseBrowse">
        <aside class="tiles-panel-card tiles-cat-sidebar" aria-label="Sand and Aggregate Categories">
          <div class="tiles-panel-head">
            <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 19 22 19 12 2"/></svg> Material Categories</h2>
          </div>
          <div class="tiles-cat-list">
            ${catEntries.map(c => `
              <button type="button" class="tiles-cat-item${c.key === state.cat ? ' active' : ''}" data-sa-cat="${esc(c.key)}">
                <img src="${esc(c.thumb)}" alt="" width="36" height="36" loading="lazy">
                <span class="tiles-cat-label">${esc(c.label)}</span>
                <span class="tiles-cat-count">${c.count}</span>
              </button>
            `).join('')}
          </div>
        </aside>

        <section aria-label="Sand and Aggregate Product Grid">
          <div class="tiles-main-header">
            <div class="tiles-main-title-wrap">
              <h1>Sand &amp; Aggregate</h1>
              <span class="tiles-count-text" id="saGridCount">(${materials.length} Products)</span>
            </div>
            <div class="tiles-toolbar-controls">
              <label style="font-size:0.82rem;font-weight:700;color:#475569;">Sort By:
                <select id="saSortSelect" class="tiles-filter-select" style="margin-left:4px;">
                  <option value="featured">Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </label>
              <div class="tiles-view-toggle" role="group" aria-label="Layout toggle">
                <button type="button" class="tiles-view-btn active" data-saview="grid" aria-label="Grid view">
                  <svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg>
                </button>
                <button type="button" class="tiles-view-btn" data-saview="list" aria-label="List view">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>
                </button>
              </div>
            </div>
          </div>

          <div class="tiles-filter-bar mobile-collapsed" id="saFilterBar">
            <input type="search" id="saSearchInput" class="tiles-search-inline" placeholder="Search sand, balu, 10mm, 20mm, ballast...">
            <button type="button" class="tiles-mobile-filter-trigger" id="saMobileFilterBtn">Filters &#9662;</button>
            <select id="saMaterial" class="tiles-filter-select" aria-label="Filter by Material">
              <option value="all">Material (All)</option>
              <option value="Sand (Balu)"${state.material === 'Sand (Balu)' ? ' selected' : ''}>Sand (Balu)</option>
              <option value="Aggregate (Gitti)"${state.material === 'Aggregate (Gitti)' ? ' selected' : ''}>Aggregate (Gitti)</option>
            </select>
            <select id="saSize" class="tiles-filter-select" aria-label="Filter by Aggregate Size">
              <option value="">Size (All)</option>
              ${sizes.map(sz => `<option value="${esc(sz)}">${esc(sz)}</option>`).join('')}
            </select>
            <select id="saUnit" class="tiles-filter-select" aria-label="Filter by Pricing Unit">
              <option value="">Unit (All)</option>
              ${units.map(u => `<option value="${esc(u)}">${esc(u)}</option>`).join('')}
            </select>
            <select id="saPrice" class="tiles-filter-select" aria-label="Filter by Price">
              <option value="">Price (All)</option>
              <option value="0-50">Under ₹50 / CFT</option>
              <option value="50-100">₹50 – ₹100 / CFT</option>
              <option value="100-99999">Bulk Loads (₹100+)</option>
            </select>
            <button type="button" class="tiles-clear-btn" id="saClearBtn">Clear All</button>
          </div>

          <div class="tiles-products-grid" id="saRedesignedGrid"></div>
        </section>

        <aside class="tiles-panel-card tiles-brands-aside" aria-label="Material Benefits and Bulk Enquiry">
          <div class="tiles-panel-head">
            <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> Bulk Requirement?</h3>
          </div>
          <form id="saBulkForm" style="padding:12px;display:flex;flex-direction:column;gap:8px;">
            <input type="text" id="saBulkName" placeholder="Your Name (Optional)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;">
            <select id="saBulkMat" class="tiles-filter-select" style="width:100%;">
              ${materials.map(m => `<option value="${esc(m.name)}">${esc(m.name)}</option>`).join('')}
            </select>
            <input type="text" id="saBulkQty" placeholder="Qty & Unit (e.g. 400 CFT)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;" required>
            <input type="text" id="saBulkLoc" placeholder="Delivery Location (Bihar)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;" required>
            <textarea id="saBulkNotes" rows="2" placeholder="Additional notes..." style="padding:6px 8px;border:1px solid #CBD5E1;border-radius:8px;font-size:0.8rem;"></textarea>
            <button type="submit" style="background:#16A34A;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:750;font-size:0.82rem;cursor:pointer;">Enquire on WhatsApp</button>
          </form>
        </aside>
      </div>

      <section class="cement-benefits-strip" aria-label="Construction Material Benefits">
        <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg></div><div><strong>Quality Screened Material</strong><span>Low silt &amp; graded aggregate</span></div></div>
        <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/></svg></div><div><strong>Bulk Quantity Available</strong><span>For small &amp; large projects</span></div></div>
        <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/></svg></div><div><strong>Material Planning</strong><span>2-mode CFT &amp; cost estimator</span></div></div>
        <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg></div><div><strong>Competitive Quotations</strong><span>Direct WhatsApp &amp; phone support</span></div></div>
      </section>

      <section class="cement-bottom-trio" aria-label="Material Calculator, Guide and Promo">
        <div class="cement-calc-card" id="saCalculatorCard">
          <h3><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF7900" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/></svg> Material Requirement Calculator</h3>
          <div style="display:flex;gap:6px;">
            <button type="button" class="tiles-size-pill active" data-samode="direct" style="flex:1;">Direct Quantity</button>
            <button type="button" class="tiles-size-pill" data-samode="volume" style="flex:1;">Area &amp; Volume</button>
          </div>
          <label class="cement-calc-field">Select Material
            <select id="saCalcMat">
              ${materials.map(m => `<option value="${esc(m.id)}" data-price="${m.price || 0}" data-unit="${esc(m.unit)}" data-cat="${esc(m.category)}">${esc(m.name)} (₹${m.price}/${esc(m.unit)})</option>`).join('')}
            </select>
          </label>
          <div id="saModeDirect" class="cement-calc-grid">
            <label class="cement-calc-field">Required Quantity
              <input type="number" id="saDirectQty" value="200" min="1" max="99999">
            </label>
            <label class="cement-calc-field">Unit
              <input type="text" id="saDirectUnit" value="CFT" readonly>
            </label>
          </div>
          <div id="saModeVolume" class="cement-calc-grid" hidden>
            <label class="cement-calc-field">Length (ft)
              <input type="number" id="saLen" value="20" min="1" step="0.5">
            </label>
            <label class="cement-calc-field">Width (ft)
              <input type="number" id="saWid" value="15" min="1" step="0.5">
            </label>
            <label class="cement-calc-field">Depth / Thickness (in)
              <input type="number" id="saDepth" value="5" min="0.5" step="0.5">
            </label>
            <label class="cement-calc-field">Wastage (%)
              <input type="number" id="saWaste" value="5" min="0" max="25">
            </label>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" id="saCalcBtn" class="tiles-hero-cta" style="flex:1;">Calculate Requirement</button>
            <button type="button" id="saCalcReset" class="tiles-clear-btn">Reset</button>
          </div>
          <div class="cement-calc-result" id="saCalcOut"></div>
          <p style="margin:0;font-size:0.7rem;color:#64748B;line-height:1.35;">Material quantity and cost calculations are approximate. Actual requirements depend on material density, moisture content, compaction, wastage and construction specifications. Confirm final quantities and prices with the supplier or a qualified engineer.</p>
        </div>

        <div class="cement-guide-card">
          <h3><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF7900" stroke-width="2"><polygon points="12 2 2 19 22 19 12 2"/></svg> Know Your Construction Materials</h3>
          <div class="cement-guide-list">
            <div class="cement-guide-item"><strong>Coarse &amp; Fine Sand (Balu)</strong><span style="font-size:0.76rem;color:#475569;">Coarse river sand / M-Sand for RCC slabs &amp; columns; fine yellow sand for plastering &amp; brickwork.</span><button type="button" data-sa-guide="Sand (Balu)">Explore Sand &rarr;</button></div>
            <div class="cement-guide-item"><strong>10mm &amp; 20mm Aggregate (Gitti)</strong><span style="font-size:0.76rem;color:#475569;">Graded crushed black trap stone chips for beams, columns, slabs, and structural concrete mix.</span><button type="button" data-sa-guide="Aggregate (Gitti)">Explore Aggregate &rarr;</button></div>
            <div class="cement-guide-item"><strong>40mm Ballast &amp; Stone Dust</strong><span style="font-size:0.76rem;color:#475569;">Heavy sub-grade stone ballast for road bases &amp; foundations; stone dust for block/paver bedding.</span><button type="button" data-sa-guide="Stone Dust">Explore Stone Dust &rarr;</button></div>
          </div>
        </div>

        <div class="cement-promo-card">
          <div>
            <h3 style="margin:0 0 6px;font-size:1.3rem;color:#fff;">Complete <span style="color:#FF7900;">Construction Solution</span></h3>
            <p style="margin:0;font-size:0.84rem;color:#CBD5E1;">Sand, Gitti, Ballast &amp; All Aggregates ready for enquiry.</p>
          </div>
          <img src="/assets/images/categories/cat-aggregate.webp" alt="Sand and Aggregate Supply" loading="lazy">
          <a href="#sandShowcaseBrowse" class="tiles-hero-cta" style="margin-top:12px;">Explore Now &rarr;</a>
        </div>
      </section>
    `;

    // Hero slide toggle
    const sSlides = [...mountEl.querySelectorAll('[data-sslide]')];
    const sDots = [...mountEl.querySelectorAll('[data-sdot]')];
    sDots.forEach(d => d.addEventListener('click', () => {
      const idx = Number(d.dataset.sdot);
      sSlides.forEach((s, i) => s.classList.toggle('active', i === idx));
      sDots.forEach((x, i) => x.classList.toggle('active', i === idx));
    }));

    const gridEl = mountEl.querySelector('#saRedesignedGrid');
    const countEl = mountEl.querySelector('#saGridCount');
    if (typeof initProductCardControls === 'function') initProductCardControls(gridEl);

    function applyAndRender() {
      const catEntry = catEntries.find(c => c.key === state.cat) || catEntries[0];
      const q = state.query.trim().toLowerCase();
      let list = materials.filter(item => {
        if (!catEntry.match(item)) return false;
        if (state.material !== 'all' && item.category !== state.material) return false;
        if (state.size && !item.name.toLowerCase().includes(state.size.toLowerCase())) return false;
        if (state.unit && item.unit !== state.unit) return false;
        if (state.price) {
          const [minP, maxP] = state.price.split('-').map(Number);
          if (item.price == null || item.price < minP || item.price > maxP) return false;
        }
        if (q) {
          const hay = `${item.name} ${item.category} ${item.subcategory || ''} ${item.description || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      if (state.sort === 'price-asc') list.sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
      else if (state.sort === 'price-desc') list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
      else if (state.sort === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name));

      countEl.textContent = `(${list.length} Products)`;
      gridEl.classList.toggle('is-list-view', state.view === 'list');
      gridEl.innerHTML = list.length
        ? list.map(renderProductCard).join('')
        : `<div style="grid-column:1/-1;background:#fff;padding:28px;border-radius:12px;text-align:center;color:#475569;"><strong>No materials match these filters.</strong><br><button type="button" class="tiles-clear-btn" onclick="document.getElementById('saClearBtn')?.click()">Reset Filters</button></div>`;
      window.SahuSmartExp?.syncSavedButtons();
    }

    mountEl.querySelectorAll('[data-sa-cat]').forEach(btn => btn.addEventListener('click', () => {
      state.cat = btn.dataset.saCat;
      state.material = (state.cat === 'Sand (Balu)' || state.cat === 'Aggregate (Gitti)') ? state.cat : 'all';
      mountEl.querySelector('#saMaterial').value = state.material;
      mountEl.querySelectorAll('[data-sa-cat]').forEach(b => b.classList.toggle('active', b === btn));
      applyAndRender();
    }));

    mountEl.querySelector('#saMobileFilterBtn').addEventListener('click', () => mountEl.querySelector('#saFilterBar').classList.toggle('mobile-collapsed'));
    [['#saMaterial', 'material'], ['#saSize', 'size'], ['#saUnit', 'unit'], ['#saPrice', 'price']].forEach(([s, k]) => {
      mountEl.querySelector(s).addEventListener('change', e => {
        state[k] = e.target.value;
        if (k === 'material') {
          state.cat = e.target.value;
          mountEl.querySelectorAll('[data-sa-cat]').forEach(b => b.classList.toggle('active', b.dataset.saCat === state.cat));
        }
        applyAndRender();
      });
    });
    mountEl.querySelector('#saSortSelect').addEventListener('change', e => { state.sort = e.target.value; applyAndRender(); });
    mountEl.querySelector('#saSearchInput').addEventListener('input', e => { state.query = e.target.value; applyAndRender(); });
    mountEl.querySelectorAll('[data-saview]').forEach(b => b.addEventListener('click', () => {
      state.view = b.dataset.saview;
      mountEl.querySelectorAll('[data-saview]').forEach(x => x.classList.toggle('active', x === b));
      applyAndRender();
    }));
    mountEl.querySelector('#saClearBtn').addEventListener('click', () => {
      Object.assign(state, { cat: 'all', material: 'all', size: '', unit: '', price: '', sort: 'featured', query: '' });
      mountEl.querySelector('#saMaterial').value = 'all';
      ['#saSize', '#saUnit', '#saPrice'].forEach(s => { mountEl.querySelector(s).value = ''; });
      mountEl.querySelector('#saSortSelect').value = 'featured';
      mountEl.querySelector('#saSearchInput').value = '';
      mountEl.querySelectorAll('[data-sa-cat]').forEach(b => b.classList.toggle('active', b.dataset.saCat === 'all'));
      applyAndRender();
    });

    mountEl.querySelectorAll('[data-sa-guide]').forEach(b => b.addEventListener('click', () => {
      state.cat = b.dataset.saGuide;
      state.material = 'all';
      mountEl.querySelectorAll('[data-sa-cat]').forEach(x => x.classList.toggle('active', x.dataset.saCat === state.cat));
      applyAndRender();
      mountEl.querySelector('#sandShowcaseBrowse')?.scrollIntoView({ behavior: 'smooth' });
    }));

    // Bulk form -> manual WhatsApp
    mountEl.querySelector('#saBulkForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = mountEl.querySelector('#saBulkName').value.trim();
      const mat = mountEl.querySelector('#saBulkMat').value;
      const qty = mountEl.querySelector('#saBulkQty').value.trim();
      const loc = mountEl.querySelector('#saBulkLoc').value.trim();
      const notes = mountEl.querySelector('#saBulkNotes').value.trim();
      const msg = `Hello Sahu Traders,\n\nBulk Material Enquiry:\n${name ? `Name: ${name}\n` : ''}Material: ${mat}\nRequired Qty: ${qty}\nDelivery Location: ${loc}${notes ? `\nNotes: ${notes}` : ''}`;
      window.open(`https://wa.me/919430047804?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    });

    // 2-Mode Material Calculator
    let calcMode = 'direct';
    const calcMatSel = mountEl.querySelector('#saCalcMat');
    const directBox = mountEl.querySelector('#saModeDirect');
    const volBox = mountEl.querySelector('#saModeVolume');
    const updateUnitField = () => {
      mountEl.querySelector('#saDirectUnit').value = calcMatSel.selectedOptions[0]?.dataset.unit || 'CFT';
    };
    calcMatSel.addEventListener('change', updateUnitField);

    mountEl.querySelectorAll('[data-samode]').forEach(b => b.addEventListener('click', () => {
      calcMode = b.dataset.samode;
      mountEl.querySelectorAll('[data-samode]').forEach(x => x.classList.toggle('active', x === b));
      directBox.hidden = calcMode !== 'direct';
      volBox.hidden = calcMode !== 'volume';
    }));

    const computeCalc = () => {
      const opt = calcMatSel.selectedOptions[0];
      const prodId = calcMatSel.value;
      const unitPrice = Number(opt?.dataset.price || 0);
      const unit = opt?.dataset.unit || 'CFT';
      const isSand = (opt?.dataset.cat || '').includes('Sand');
      let qty = 1;
      let detailLine = '';
      if (calcMode === 'direct') {
        qty = Math.max(1, Number(mountEl.querySelector('#saDirectQty').value) || 1);
        detailLine = `Selected Quantity: <strong>${qty} ${esc(unit)}</strong>`;
      } else {
        const l = Math.max(0.5, Number(mountEl.querySelector('#saLen').value) || 20);
        const w = Math.max(0.5, Number(mountEl.querySelector('#saWid').value) || 15);
        const dIn = Math.max(0.5, Number(mountEl.querySelector('#saDepth').value) || 5);
        const waste = Math.max(0, Number(mountEl.querySelector('#saWaste').value) || 0);
        const baseCft = l * w * (dIn / 12);
        const cft = Math.ceil(baseCft * (1 + waste / 100));
        const m3 = (cft / 35.3147).toFixed(2);
        const approxTons = (Number(m3) * (isSand ? 1.6 : 1.5)).toFixed(2);
        qty = unit === 'Bundle' ? Math.max(1, Math.round(cft / 400)) : cft;
        detailLine = `Estimated Volume: <strong>${cft} CFT</strong> (${m3} m³ &bull; ~${approxTons} Tons @ ${isSand ? '1.6' : '1.5'} T/m³)`;
      }
      const total = unitPrice > 0 ? Math.round(qty * unitPrice) : 0;
      mountEl.querySelector('#saCalcOut').innerHTML = `
        <div>${detailLine}</div>
        <div style="font-size:0.78rem;color:#475569;margin:3px 0 8px;">Approx Cost: <strong>${total ? `₹${total.toLocaleString('en-IN')}` : 'Rate on Request'}</strong></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="saCalcAddBtn" style="background:#FFFFFF;color:#D95300;border:1.5px solid #FF7900;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.78rem;cursor:pointer;">Add ${qty} ${esc(unit)} to Cart</button>
          <a href="https://wa.me/919430047804?text=${encodeURIComponent(`Hello Sahu Traders, I need ~${qty} ${unit} of ${opt?.textContent}.`)}" target="_blank" rel="noopener noreferrer" style="background:#16A34A;color:#fff;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.78rem;text-decoration:none;">WhatsApp Requirement</a>
        </div>
      `;
      mountEl.querySelector('#saCalcAddBtn')?.addEventListener('click', () => {
        if (typeof CartManager !== 'undefined') CartManager.addItem(prodId, qty);
      });
    };
    mountEl.querySelector('#saCalcBtn').addEventListener('click', computeCalc);
    mountEl.querySelector('#saCalcReset').addEventListener('click', () => {
      mountEl.querySelector('#saDirectQty').value = 200;
      mountEl.querySelector('#saLen').value = 20;
      mountEl.querySelector('#saWid').value = 15;
      mountEl.querySelector('#saDepth').value = 5;
      mountEl.querySelector('#saWaste').value = 5;
      computeCalc();
    });
    updateUnitField();
    computeCalc();
    applyAndRender();
  }

  root.SahuSandAggRedesign = { initSandAggregateShowcase };
})(typeof globalThis !== 'undefined' ? globalThis : this);
