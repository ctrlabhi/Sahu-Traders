(function () {
  'use strict';

  const HERO_IMG = '/assets/images/banners/bricks-hero.webp';
  const FALLBACK_IMG = '/assets/images/products/bricks/brick-red-clay-first-class.webp';
  const WA_NUMBER = '919430047804';

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function parseDimsMm(item) {
    const m = (item.name || '').match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)\s*mm/i);
    if (m) return { l: Number(m[1]), h: Number(m[2]), w: Number(m[3]), label: `${m[1]}×${m[2]}×${m[3]} mm` };
    if (/60mm/i.test(item.name || '')) return { l: 200, h: 100, w: 60, label: '200×100×60 mm' };
    if (/80mm/i.test(item.name || '')) return { l: 200, h: 100, w: 80, label: '200×100×80 mm' };
    return { l: 228, h: 70, w: 108, label: item.specifications?.['Standard Dimensions'] || '228×108×70 mm (9×4.25×2.75 in)' };
  }

  function getStrength(item) {
    return item.specifications?.['Compressive Strength'] || '';
  }

  function initBricksShowcase(mountEl, allProducts) {
    if (!mountEl) return;
    const materials = (allProducts || []).filter(p => p.category === 'Bricks & Blocks');
    if (!materials.length) return;

    const subMap = new Map();
    materials.forEach(p => {
      const sub = p.subcategory || 'Bricks & Blocks';
      if (!subMap.has(sub)) subMap.set(sub, { key: sub, count: 0, img: p.image || FALLBACK_IMG });
      subMap.get(sub).count += 1;
    });

    const catOrder = [
      { key: 'all', label: 'All Bricks & Blocks', count: materials.length, img: materials[0].image || FALLBACK_IMG },
      ...Array.from(subMap.entries()).map(([k, v]) => ({ key: k, label: k, count: v.count, img: v.img }))
    ];

    const strengths = Array.from(new Set(materials.map(getStrength).filter(Boolean)));
    const units = Array.from(new Set(materials.map(p => p.unit || 'Piece')));
    const sizes = Array.from(new Set(materials.map(p => parseDimsMm(p).label)));

    const state = {
      cat: 'all',
      search: '',
      size: '',
      strength: '',
      unit: '',
      price: '',
      sort: 'popular',
      view: 'grid'
    };

    const knowCards = [
      { cat: 'Red Clay Bricks', title: 'Red Bricks', desc: 'Traditional kiln-burnt clay bricks for load-bearing & partition walls.', img: '/assets/images/products/bricks/brick-red-clay-first-class.webp' },
      { cat: 'Fly Ash Bricks', title: 'Fly Ash Bricks', desc: 'Machine-molded uniform cement-fly ash bricks for neat masonry.', img: '/assets/images/products/bricks/brick-fly-ash-machine.webp' },
      { cat: 'AAC Blocks', title: 'AAC Blocks', desc: 'Lightweight thermal-insulated blocks for fast modern construction.', img: '/assets/images/products/bricks/block-aac-lightweight.webp' },
      { cat: 'Concrete Blocks', title: 'Concrete Blocks', desc: 'Solid & hollow concrete blocks for structural & acoustic walls.', img: '/assets/images/products/bricks/block-aac-lightweight.webp' },
      { cat: 'Paver Blocks', title: 'Paver Blocks', desc: 'Heavy-duty interlocking pavers for driveways, courtyards & roads.', img: '/assets/images/products/bricks/paver-block-zigzag.webp' },
      { cat: 'Specialty Bricks', title: 'Interlocking & Perforated', desc: 'Compressed interlocking & multi-hole thermal insulation bricks.', img: '/assets/images/products/bricks/brick-fly-ash-machine.webp' }
    ].filter(k => subMap.has(k.cat));

    const calcEligible = materials.filter(m => (m.unit || 'Piece').toLowerCase() === 'piece');

    mountEl.innerHTML = `
      <div class="bricks-showcase-shell" id="bricksShowcaseBrowse">
        <section class="tiles-hero-banner" aria-label="Bricks & Blocks Collection Banner">
          <div class="tiles-hero-slide active">
            <div class="tiles-hero-content">
              <span class="tiles-hero-kicker">Construction Materials</span>
              <h1 class="tiles-hero-title">Bricks &amp; <span>Blocks</span> Collection</h1>
              <p class="tiles-hero-sub">Quality Bricks &amp; Blocks for Strong, Durable &amp; Modern Construction</p>
              <div class="tiles-hero-benefits">
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2l3 7h7l-5.5 4.5 2 7L12 16l-6.5 4.5 2-7L2 9h7z"/></svg><span>High Strength</span></span>
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Durable &amp; Reliable</span></span>
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg><span>Multiple Types</span></span>
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 21h18M5 21V7l7-4 7 4v14"/></svg><span>Wide Applications</span></span>
              </div>
              <a href="#bricksGridHeading" class="tiles-hero-cta">Explore Bricks &amp; Blocks Range &rarr;</a>
            </div>
            <div class="tiles-hero-media">
              <img src="${HERO_IMG}" onerror="this.onerror=null;this.src='${FALLBACK_IMG}'" alt="Bricks and Blocks Collection at Sahu Traders Samastipur" fetchpriority="high" decoding="async" width="720" height="320">
            </div>
          </div>
        </section>

        <nav class="tiles-breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a> &rsaquo; <a href="/products.html">All Products</a> &rsaquo; <strong>Bricks &amp; Blocks</strong>
        </nav>

        <div class="bricks-mobile-cats">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <h3 style="margin:0;font-size:0.95rem;color:#061A2B;">Bricks &amp; Blocks Categories</h3>
            <button type="button" id="bricksViewAllCatsBtn" style="background:none;border:none;color:#FF7900;font-weight:750;font-size:0.8rem;cursor:pointer;">View All &rarr;</button>
          </div>
          <div class="bricks-cat-strip">
            ${catOrder.map(c => `
              <button type="button" class="bricks-cat-pill${c.key === state.cat ? ' active' : ''}" data-b-cat="${esc(c.key)}">
                <img src="/${esc(c.img.replace(/^\/+/, ''))}" alt="${esc(c.label)}" loading="lazy" width="76" height="52">
                <span>${esc(c.label)}</span>
                <small style="color:#64748B;font-size:0.68rem;">${c.count}</small>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="bricks-main-grid">
          <aside class="tiles-panel-card tiles-cat-sidebar bricks-cat-sidebar" aria-label="Bricks & Blocks Categories">
            <div class="tiles-panel-head">
              <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v6M15 10v5M9 15v5"/></svg> Bricks &amp; Blocks</h3>
            </div>
            <div class="tiles-cat-list">
              ${catOrder.map(c => `
                <button type="button" class="tiles-cat-item${c.key === state.cat ? ' active' : ''}" data-b-cat="${esc(c.key)}">
                  <img src="/${esc(c.img.replace(/^\/+/, ''))}" alt="${esc(c.label)}" loading="lazy" width="38" height="38">
                  <span class="cat-name">${esc(c.label)}</span>
                  <span class="cat-count">${c.count}</span>
                </button>
              `).join('')}
            </div>
          </aside>

          <section aria-labelledby="bricksGridHeading">
            <div class="tiles-catalog-head">
              <div class="tiles-catalog-title">
                <h2 id="bricksGridHeading">Bricks &amp; Blocks</h2>
                <span class="tiles-count-text" id="bricksGridCount">(${materials.length} Products)</span>
              </div>
              <div class="tiles-sort-wrap">
                <label for="bricksSortSelect" style="font-size:0.8rem;color:#475569;font-weight:650;">Sort By:</label>
                <select id="bricksSortSelect" class="tiles-filter-select" style="margin-left:4px;">
                  <option value="popular">Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
                <div class="tiles-view-toggle" role="group" aria-label="View Switcher">
                  <button type="button" class="tiles-view-btn active" data-bview="grid" aria-label="Grid View">&#9638;</button>
                  <button type="button" class="tiles-view-btn" data-bview="list" aria-label="List View">&#9776;</button>
                </div>
              </div>
            </div>

            <div class="tiles-filter-bar mobile-collapsed" id="bricksFilterBar">
              <input type="search" id="bricksSearchInput" class="tiles-search-inline" placeholder="Search red brick, AAC, fly ash, paver...">
              <button type="button" class="tiles-mobile-filter-trigger" id="bricksMobileFilterBtn">Filters &#9662;</button>
              <select id="bricksSubcat" class="tiles-filter-select" aria-label="Filter by Material Type">
                <option value="all">Material (All)</option>
                ${Array.from(subMap.keys()).map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}
              </select>
              <select id="bricksSize" class="tiles-filter-select" aria-label="Filter by Size">
                <option value="">Size (All)</option>
                ${sizes.map(sz => `<option value="${esc(sz)}">${esc(sz)}</option>`).join('')}
              </select>
              <select id="bricksStrength" class="tiles-filter-select" aria-label="Filter by Strength">
                <option value="">Strength (All)</option>
                ${strengths.map(st => `<option value="${esc(st)}">${esc(st)}</option>`).join('')}
              </select>
              <select id="bricksUnit" class="tiles-filter-select" aria-label="Filter by Pricing Unit">
                <option value="">Unit (All)</option>
                ${units.map(u => `<option value="${esc(u)}">${esc(u)}</option>`).join('')}
              </select>
              <select id="bricksPrice" class="tiles-filter-select" aria-label="Filter by Price">
                <option value="">Price (All)</option>
                <option value="0-15">Under ₹15 / Piece</option>
                <option value="15-50">₹15 – ₹50 / Piece</option>
                <option value="50-99999">₹50+ / Piece &amp; Bulk</option>
              </select>
              <button type="button" class="tiles-clear-btn" id="bricksClearBtn">Clear All</button>
            </div>

            <div class="tiles-products-grid" id="bricksRedesignedGrid"></div>

            <section style="margin-top:20px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;" aria-label="Know Your Bricks and Blocks">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
                <h3 style="margin:0;font-size:1rem;color:#061A2B;display:flex;align-items:center;gap:8px;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF7900" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg>
                  Know Your Bricks &amp; Blocks
                </h3>
                <button type="button" id="bricksKnowAllBtn" style="background:none;border:none;color:#FF7900;font-weight:750;font-size:0.8rem;cursor:pointer;">View All &rarr;</button>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;">
                ${knowCards.map(k => `
                  <button type="button" data-b-know="${esc(k.cat)}" style="text-align:left;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:10px;cursor:pointer;display:flex;flex-direction:column;gap:5px;">
                    <img src="${esc(k.img)}" alt="${esc(k.title)}" loading="lazy" width="140" height="78" style="width:100%;height:70px;object-fit:contain;background:#fff;border-radius:6px;">
                    <strong style="font-size:0.82rem;color:#061A2B;">${esc(k.title)}</strong>
                    <span style="font-size:0.72rem;color:#475569;line-height:1.35;">${esc(k.desc)}</span>
                  </button>
                `).join('')}
              </div>
            </section>

            <section style="margin-top:16px;" aria-label="Bricks and Blocks Promotion">
              <div class="cement-promo-card" style="min-height:155px;background:linear-gradient(125deg,#061A2B 0%,#0D2B45 62%,rgba(13,43,69,0.86) 100%),url('${HERO_IMG}') center/cover no-repeat;">
                <div style="position:relative;z-index:2;max-width:520px;display:flex;flex-direction:column;gap:8px;align-items:flex-start;">
                  <h3 style="margin:0;color:#fff;font-size:1.15rem;">Build <span style="color:#FF7900;">Stronger</span> with Quality Bricks &amp; Blocks</h3>
                  <p style="margin:0;color:#E2E8F0;font-size:0.82rem;">Red Clay, Fly Ash, AAC, Hollow, Concrete &amp; Paver Blocks for residential &amp; commercial masonry.</p>
                  <a href="#bricksGridHeading" class="tiles-hero-cta" style="padding:8px 16px;font-size:0.82rem;">Explore Now &rarr;</a>
                </div>
              </div>
            </section>
          </section>

          <aside style="display:flex;flex-direction:column;gap:14px;" aria-label="Wall Calculator and Bulk Enquiry">
            <div class="cement-calc-card" id="bricksCalcCard">
              <h3><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF7900" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/></svg> Wall Requirement Calculator</h3>
              <label class="cement-calc-field">Select Material
                <select id="bcMat">
                  ${calcEligible.map(m => `<option value="${esc(m.id)}">${esc(m.name)} (₹${m.price}/pc)</option>`).join('')}
                </select>
              </label>
              <div class="cement-calc-grid">
                <label class="cement-calc-field">Wall Length
                  <input type="number" id="bcLen" value="20" min="0.5" step="0.5">
                </label>
                <label class="cement-calc-field">Wall Height
                  <input type="number" id="bcHt" value="10" min="0.5" step="0.5">
                </label>
                <label class="cement-calc-field">Unit
                  <select id="bcUnit">
                    <option value="ft" selected>Feet (ft)</option>
                    <option value="m">Meters (m)</option>
                  </select>
                </label>
                <label class="cement-calc-field">Wall Thickness
                  <select id="bcThick">
                    <option value="115" selected>4.5 inch (115mm)</option>
                    <option value="230">9 inch (230mm)</option>
                    <option value="100">4 inch (100mm)</option>
                    <option value="150">6 inch (150mm)</option>
                    <option value="200">8 inch (200mm)</option>
                  </select>
                </label>
              </div>
              <details style="font-size:0.78rem;color:#334155;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:8px 10px;">
                <summary style="cursor:pointer;font-weight:700;color:#061A2B;">Advanced Options (Dimensions, Mortar &amp; Openings)</summary>
                <div class="cement-calc-grid" style="margin-top:8px;">
                  <label class="cement-calc-field">Block Length (mm)
                    <input type="number" id="bcDimL" value="228" min="50" max="1000">
                  </label>
                  <label class="cement-calc-field">Block Height (mm)
                    <input type="number" id="bcDimH" value="70" min="30" max="600">
                  </label>
                  <label class="cement-calc-field">Block Width (mm)
                    <input type="number" id="bcDimW" value="108" min="40" max="400">
                  </label>
                  <label class="cement-calc-field">Mortar Joint (mm)
                    <input type="number" id="bcMortar" value="10" min="0" max="25">
                  </label>
                  <label class="cement-calc-field">Openings (sq.ft)
                    <input type="number" id="bcOpen" value="0" min="0" step="1">
                  </label>
                  <label class="cement-calc-field">Wastage (%)
                    <input type="number" id="bcWaste" value="5" min="0" max="25">
                  </label>
                </div>
              </details>
              <div style="display:flex;gap:8px;">
                <button type="button" id="bcRunBtn" class="tiles-hero-cta" style="flex:1;justify-content:center;">Calculate Requirement &rarr;</button>
                <button type="button" id="bcResetBtn" class="tiles-clear-btn">Reset</button>
              </div>
              <div class="cement-calc-result" id="bcOut" aria-live="polite"></div>
              <p style="margin:0;font-size:0.7rem;color:#64748B;line-height:1.35;">Disclaimer: Actual quantities depend on wall construction, bonding patterns, mortar joints, openings, wastage, and site conditions. Confirm with a qualified engineer/mason.</p>
            </div>

            <div class="tiles-panel-card" id="bricksBulkCard">
              <div class="tiles-panel-head">
                <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> Need Bricks &amp; Blocks in Bulk?</h3>
              </div>
              <p style="margin:10px 12px 0;font-size:0.78rem;color:#475569;line-height:1.4;">Get a quotation for large quantities of bricks and blocks for your project.</p>
              <form id="bricksBulkForm" style="padding:12px;display:flex;flex-direction:column;gap:8px;">
                <select id="bbMat" class="tiles-filter-select" style="width:100%;">
                  ${materials.map(m => `<option value="${esc(m.name)}">${esc(m.name)}</option>`).join('')}
                </select>
                <input type="text" id="bbQty" placeholder="Required Qty (e.g. 5,000 Pieces)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;" required>
                <input type="text" id="bbLoc" placeholder="Construction Location (Bihar)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;" required>
                <textarea id="bbNotes" rows="2" placeholder="Additional requirements..." style="padding:6px 8px;border:1px solid #CBD5E1;border-radius:8px;font-size:0.8rem;"></textarea>
                <button type="submit" style="background:#16A34A;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:750;font-size:0.82rem;cursor:pointer;">Enquire on WhatsApp</button>
              </form>
            </div>
          </aside>
        </div>

        <section class="cement-benefits-strip" aria-label="Bricks and Blocks Customer Benefits">
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg></div><div><strong>Quality Products</strong><span>100% Genuine &amp; verified stock</span></div></div>
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/></svg></div><div><strong>Bulk Quantity Availability</strong><span>For small &amp; large projects</span></div></div>
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg></div><div><strong>Wide Product Range</strong><span>Red, Fly Ash, AAC &amp; Pavers</span></div></div>
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg></div><div><strong>Convenient WhatsApp Enquiry</strong><span>Expert guidance &amp; planning</span></div></div>
        </section>
      </div>
    `;

    const grid = mountEl.querySelector('#bricksRedesignedGrid');
    const countEl = mountEl.querySelector('#bricksGridCount');
    const subSel = mountEl.querySelector('#bricksSubcat');

    function applyFilters() {
      const q = state.search.toLowerCase();
      let list = materials.filter(item => {
        if (state.cat !== 'all' && (item.subcategory || 'Bricks & Blocks') !== state.cat) return false;
        if (q) {
          const hay = `${item.name} ${item.subcategory || ''} ${item.description || ''} ${(item.searchKeywords || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (state.size && parseDimsMm(item).label !== state.size) return false;
        if (state.strength && getStrength(item) !== state.strength) return false;
        if (state.unit && (item.unit || 'Piece') !== state.unit) return false;
        if (state.price) {
          const [minP, maxP] = state.price.split('-').map(Number);
          if ((item.price || 0) < minP || (item.price || 0) > maxP) return false;
        }
        return true;
      });

      if (state.sort === 'price-asc') list = list.slice().sort((a, b) => (a.price || 0) - (b.price || 0));
      else if (state.sort === 'price-desc') list = list.slice().sort((a, b) => (b.price || 0) - (a.price || 0));
      else if (state.sort === 'name-asc') list = list.slice().sort((a, b) => a.name.localeCompare(b.name));

      countEl.textContent = `(${list.length} Products)`;
      grid.classList.toggle('list-view', state.view === 'list');
      if (!list.length) {
        grid.innerHTML = `<div style="grid-column:1/-1;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:32px;text-align:center;color:#475569;">No bricks or blocks matched your filter. <button type="button" id="bricksEmptyReset" style="color:#FF7900;background:none;border:none;font-weight:750;cursor:pointer;">Reset Filters</button></div>`;
        grid.querySelector('#bricksEmptyReset')?.addEventListener('click', resetAll);
        return;
      }

      if (typeof window.renderProductCard === 'function') {
        grid.innerHTML = list.map(item => window.renderProductCard(item)).join('');
        if (typeof window.initProductCardControls === 'function') window.initProductCardControls(grid);
        if (typeof window.updateSavedButtonsUI === 'function') window.updateSavedButtonsUI();
      }
    }

    function setCategory(cat) {
      state.cat = cat;
      subSel.value = cat === 'all' ? 'all' : cat;
      mountEl.querySelectorAll('[data-b-cat]').forEach(b => b.classList.toggle('active', b.dataset.bCat === cat));
      applyFilters();
    }

    function resetAll() {
      state.cat = 'all';
      state.search = '';
      state.size = '';
      state.strength = '';
      state.unit = '';
      state.price = '';
      mountEl.querySelector('#bricksSearchInput').value = '';
      subSel.value = 'all';
      mountEl.querySelector('#bricksSize').value = '';
      mountEl.querySelector('#bricksStrength').value = '';
      mountEl.querySelector('#bricksUnit').value = '';
      mountEl.querySelector('#bricksPrice').value = '';
      setCategory('all');
    }

    mountEl.querySelectorAll('[data-b-cat]').forEach(btn => btn.addEventListener('click', () => setCategory(btn.dataset.bCat)));
    mountEl.querySelectorAll('[data-b-know]').forEach(btn => btn.addEventListener('click', () => {
      setCategory(btn.dataset.bKnow);
      mountEl.querySelector('#bricksGridHeading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    mountEl.querySelector('#bricksViewAllCatsBtn')?.addEventListener('click', () => setCategory('all'));
    mountEl.querySelector('#bricksKnowAllBtn')?.addEventListener('click', () => {
      setCategory('all');
      mountEl.querySelector('#bricksGridHeading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    mountEl.querySelector('#bricksSearchInput').addEventListener('input', e => { state.search = e.target.value.trim(); applyFilters(); });
    subSel.addEventListener('change', e => setCategory(e.target.value));
    mountEl.querySelector('#bricksSize').addEventListener('change', e => { state.size = e.target.value; applyFilters(); });
    mountEl.querySelector('#bricksStrength').addEventListener('change', e => { state.strength = e.target.value; applyFilters(); });
    mountEl.querySelector('#bricksUnit').addEventListener('change', e => { state.unit = e.target.value; applyFilters(); });
    mountEl.querySelector('#bricksPrice').addEventListener('change', e => { state.price = e.target.value; applyFilters(); });
    mountEl.querySelector('#bricksSortSelect').addEventListener('change', e => { state.sort = e.target.value; applyFilters(); });
    mountEl.querySelector('#bricksClearBtn').addEventListener('click', resetAll);
    mountEl.querySelector('#bricksMobileFilterBtn').addEventListener('click', () => {
      mountEl.querySelector('#bricksFilterBar').classList.toggle('mobile-collapsed');
    });
    mountEl.querySelectorAll('[data-bview]').forEach(btn => btn.addEventListener('click', () => {
      state.view = btn.dataset.bview;
      mountEl.querySelectorAll('[data-bview]').forEach(b => b.classList.toggle('active', b === btn));
      applyFilters();
    }));

    // Wall Requirement Calculator
    const bcMat = mountEl.querySelector('#bcMat');
    const bcDimL = mountEl.querySelector('#bcDimL');
    const bcDimH = mountEl.querySelector('#bcDimH');
    const bcDimW = mountEl.querySelector('#bcDimW');
    const bcThick = mountEl.querySelector('#bcThick');
    const bcOut = mountEl.querySelector('#bcOut');

    function syncSelectedDims() {
      const item = calcEligible.find(x => x.id === bcMat.value) || calcEligible[0];
      if (!item) return;
      const d = parseDimsMm(item);
      bcDimL.value = d.l;
      bcDimH.value = d.h;
      bcDimW.value = d.w;
      if (d.w >= 140 && d.w <= 160) bcThick.value = '150';
      else if (d.w >= 190) bcThick.value = '200';
      else if (d.w >= 95 && d.w <= 105) bcThick.value = '100';
      else bcThick.value = '115';
    }
    bcMat.addEventListener('change', syncSelectedDims);
    syncSelectedDims();

    function runCalculator() {
      const item = calcEligible.find(x => x.id === bcMat.value) || calcEligible[0];
      const len = Math.max(0.5, Number(mountEl.querySelector('#bcLen').value) || 0);
      const ht = Math.max(0.5, Number(mountEl.querySelector('#bcHt').value) || 0);
      const unit = mountEl.querySelector('#bcUnit').value;
      const thickMm = Math.max(40, Number(bcThick.value) || 115);
      const dimL = Math.max(50, Number(bcDimL.value) || 228);
      const dimH = Math.max(30, Number(bcDimH.value) || 70);
      const dimW = Math.max(40, Number(bcDimW.value) || 108);
      const mortar = Math.max(0, Number(mountEl.querySelector('#bcMortar').value) || 10);
      const openSqft = Math.max(0, Number(mountEl.querySelector('#bcOpen').value) || 0);
      const wastePct = Math.max(0, Math.min(25, Number(mountEl.querySelector('#bcWaste').value) || 0));

      const lenFt = unit === 'm' ? len * 3.28084 : len;
      const htFt = unit === 'm' ? ht * 3.28084 : ht;
      const grossSqft = lenFt * htFt;
      const netSqft = Math.max(0, grossSqft - openSqft);
      const netM2 = netSqft * 0.092903;

      const faceAreaM2 = ((dimL + mortar) / 1000) * ((dimH + mortar) / 1000);
      const wytheFactor = thickMm > dimW * 1.3 ? Math.max(1, Math.round(thickMm / dimW)) : 1;
      const baseQty = Math.ceil((netM2 / faceAreaM2) * wytheFactor);
      const wasteQty = Math.ceil(baseQty * (wastePct / 100));
      const totalQty = baseQty + wasteQty;
      const estCost = Math.round(totalQty * (item?.price || 0));

      const waMsg = `Hello Sahu Traders, I need ${totalQty} Pieces of ${item.name} for a ${lenFt.toFixed(1)}×${htFt.toFixed(1)} ft (${thickMm}mm) wall (Net ${netSqft.toFixed(1)} sq.ft, incl. ${wastePct}% wastage).`;

      bcOut.classList.add('show');
      bcOut.innerHTML = `
        <div><strong>Gross / Net Area:</strong> ${grossSqft.toFixed(1)} / ${netSqft.toFixed(1)} sq.ft</div>
        <div><strong>Base Qty + ${wastePct}% Wastage:</strong> ${baseQty.toLocaleString('en-IN')} + ${wasteQty.toLocaleString('en-IN')} pcs</div>
        <div style="font-size:0.9rem;color:#061A2B;margin-top:2px;"><strong>Total Estimated:</strong> ${totalQty.toLocaleString('en-IN')} Pieces</div>
        ${item?.price ? `<div><strong>Approx Material Cost:</strong> ₹${estCost.toLocaleString('en-IN')}</div>` : ''}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" id="bcAddCartBtn" style="background:#fff;color:#D95300;border:1.5px solid #FF7900;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.75rem;cursor:pointer;">Add ${totalQty} to Cart</button>
          <button type="button" id="bcBuyBtn" style="background:#FF7900;color:#fff;border:none;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.75rem;cursor:pointer;">Buy Required Qty</button>
          <a href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener noreferrer" style="background:#16A34A;color:#fff;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.75rem;text-decoration:none;">WhatsApp</a>
        </div>
      `;

      bcOut.querySelector('#bcAddCartBtn')?.addEventListener('click', () => {
        if (typeof CartManager !== 'undefined' && typeof CartManager.addItem === 'function') CartManager.addItem(item.id, totalQty);
      });
      bcOut.querySelector('#bcBuyBtn')?.addEventListener('click', () => {
        if (typeof CartManager !== 'undefined' && typeof CartManager.buyNow === 'function') CartManager.buyNow(item.id, totalQty);
      });
    }

    mountEl.querySelector('#bcRunBtn').addEventListener('click', runCalculator);
    mountEl.querySelector('#bcResetBtn').addEventListener('click', () => {
      mountEl.querySelector('#bcLen').value = 20;
      mountEl.querySelector('#bcHt').value = 10;
      mountEl.querySelector('#bcUnit').value = 'ft';
      mountEl.querySelector('#bcMortar').value = 10;
      mountEl.querySelector('#bcOpen').value = 0;
      mountEl.querySelector('#bcWaste').value = 5;
      syncSelectedDims();
      bcOut.classList.remove('show');
      bcOut.innerHTML = '';
    });

    // Bulk WhatsApp Form
    mountEl.querySelector('#bricksBulkForm').addEventListener('submit', e => {
      e.preventDefault();
      const mat = mountEl.querySelector('#bbMat').value;
      const qty = mountEl.querySelector('#bbQty').value.trim();
      const loc = mountEl.querySelector('#bbLoc').value.trim();
      const notes = mountEl.querySelector('#bbNotes').value.trim();
      const msg = `Hello Sahu Traders, Bulk Bricks & Blocks Enquiry:\nMaterial: ${mat}\nRequired Qty: ${qty}\nLocation: ${loc}${notes ? `\nNotes: ${notes}` : ''}`;
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    });

    applyFilters();
  }

  window.SahuBricksRedesign = { initBricksShowcase };
})();
