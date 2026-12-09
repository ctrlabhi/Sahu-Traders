(function () {
  'use strict';

  const HERO_IMG = '/assets/images/banners/plumbing-hero.webp';
  const FALLBACK_IMG = '/assets/images/products/plumbing/pipes/pvc-drainage-pipe.webp';
  const WA_NUMBER = '919430047804';
  const PAGE_SIZE = 24;

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function groupOf(item) {
    const sub = (item.subcategory || '').toLowerCase();
    if (sub.includes('pipe') || sub.includes('fitting')) return 'Pipes & Fittings';
    if (sub.includes('tap') || sub.includes('mixer')) return 'CP Fittings (Taps)';
    if (sub.includes('shower')) return 'Showers';
    if (sub.includes('tank')) return 'Water Tanks';
    if (sub.includes('basin') || sub === 'pedestal') return 'Wash Basins';
    if (sub.includes('toilet') || sub.includes('closet') || sub.includes('pan') || sub.includes('urinal') || ['fusto', 'avante', 'eden', 'zeus', 'pvc', 'concealed', 'zest', 'vida'].includes(sub)) return 'Toilets & Sanitaryware';
    if (sub.includes('kitchen')) return 'Kitchen Plumbing';
    if (sub.includes('drain')) return 'Drainage';
    if (sub.includes('accessor') || sub.includes('sealant')) return 'Accessories & Sealants';
    return item.subcategory || 'Other Plumbing';
  }

  function extractSize(item) {
    const m = (item.name || '').match(/(\d+mm|\d+-inch|\d+\s*Liter|\d+\s*Litre|\d+\s*ft|\d+x\d+mm)/i);
    return m ? m[1] : (item.specifications?.Size || item.specifications?.Dimensions || '');
  }

  function initPlumbingShowcase(mountEl, allProducts) {
    if (!mountEl) return;
    const materials = (allProducts || []).filter(p => p.category === 'Plumbing & Sanitary');
    if (!materials.length) return;

    const grpMap = new Map();
    materials.forEach(p => {
      const g = groupOf(p);
      if (!grpMap.has(g)) grpMap.set(g, { key: g, count: 0, img: p.image || FALLBACK_IMG });
      grpMap.get(g).count += 1;
    });

    const catOrder = [
      { key: 'all', label: 'All Plumbing Products', count: materials.length, img: FALLBACK_IMG },
      ...Array.from(grpMap.entries()).map(([k, v]) => ({ key: k, label: k, count: v.count, img: v.img }))
    ];

    const subcats = Array.from(new Set(materials.map(p => p.subcategory).filter(Boolean))).sort();
    const brands = Array.from(new Set(materials.map(p => p.brand || 'Standard Commercial')));
    const sizes = Array.from(new Set(materials.map(extractSize).filter(Boolean))).slice(0, 25);

    const pipeItems = materials.filter(p => /pipe/i.test(p.name || '') && (p.unit || 'Piece').toLowerCase() === 'piece');
    const tankItems = materials.filter(p => p.subcategory === 'Water Tanks');

    const state = {
      cat: 'all',
      subcat: '',
      brand: 'all',
      search: '',
      size: '',
      price: '',
      sort: 'popular',
      view: 'grid',
      limit: PAGE_SIZE,
      calcMode: 'length',
      compareIds: [materials[0]?.id, pipeItems[0]?.id || materials[1]?.id, tankItems[0]?.id || materials[2]?.id].filter(Boolean)
    };

    const knowCards = [
      { cat: 'Pipes & Fittings', title: 'PVC, UPVC & CPVC Pipes', desc: 'Drainage, cold/hot pressure distribution & SWR pipes with fittings.', img: '/assets/images/products/plumbing/pipes/pvc-drainage-pipe.webp' },
      { cat: 'CP Fittings (Taps)', title: 'CP Taps & Mixers', desc: 'Brass pillar cocks, bib cocks, angle valves & wall mixers.', img: '/assets/images/products/plumbing/taps/pillar-cock-tap.webp' },
      { cat: 'Water Tanks', title: 'Water Storage Tanks', desc: 'Multi-layer UV-stabilized overhead water storage tanks.', img: '/assets/images/products/plumbing/tanks/overhead-water-tank-1000l.webp' },
      { cat: 'Wash Basins', title: 'Wash Basins', desc: 'Table top, wall-mounted, pedestal & designer Simpolo basins.', img: '/assets/images/products/plumbing/basins/countertop-vessel-basin.webp' },
      { cat: 'Toilets & Sanitaryware', title: 'Toilets & Sanitaryware', desc: 'One-piece, wall-hung & European closets for modern bathrooms.', img: '/assets/images/products/plumbing/toilets/western-commode-one-piece.webp' }
    ].filter(k => grpMap.has(k.cat));

    mountEl.innerHTML = `
      <div class="bricks-showcase-shell" id="plumbShowcaseBrowse">
        <section class="tiles-hero-banner" aria-label="Plumbing Collection Banner">
          <div class="tiles-hero-slide active">
            <div class="tiles-hero-content">
              <span class="tiles-hero-kicker">Complete Plumbing Solutions</span>
              <h1 class="tiles-hero-title">Plumbing <span>Collection</span></h1>
              <p class="tiles-hero-sub">Pipes, Fittings, CP Fittings, Valves, Tanks &amp; Sanitaryware for Homes &amp; Construction</p>
              <div class="tiles-hero-benefits">
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"/></svg><span>Leak Proof</span></span>
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Durable &amp; Long Lasting</span></span>
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg><span>Multiple Categories</span></span>
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 21h18M5 21V7l7-4 7 4v14"/></svg><span>Home &amp; Project Use</span></span>
              </div>
              <a href="#plumbGridHeading" class="tiles-hero-cta">Explore Plumbing Range &rarr;</a>
            </div>
            <div class="tiles-hero-media">
              <img src="${HERO_IMG}" onerror="this.onerror=null;this.src='${FALLBACK_IMG}'" alt="Plumbing & Sanitary Collection at Sahu Traders Samastipur" fetchpriority="high" decoding="async" width="720" height="320">
            </div>
          </div>
        </section>

        <nav class="tiles-breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a> &rsaquo; <a href="/products.html">All Products</a> &rsaquo; <strong>Plumbing &amp; Sanitary</strong>
        </nav>

        <div class="bricks-mobile-cats">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <h3 style="margin:0;font-size:0.95rem;color:#061A2B;">Shop by Category</h3>
            <button type="button" id="plumbViewAllCatsBtn" style="background:none;border:none;color:#FF7900;font-weight:750;font-size:0.8rem;cursor:pointer;">View All &rarr;</button>
          </div>
          <div class="bricks-cat-strip">
            ${catOrder.map(c => `
              <button type="button" class="bricks-cat-pill${c.key === state.cat ? ' active' : ''}" data-p-cat="${esc(c.key)}">
                <img src="/${esc(c.img.replace(/^\/+/, ''))}" alt="${esc(c.label)}" loading="lazy" width="72" height="48">
                <span>${esc(c.label)}</span>
                <small style="color:#64748B;font-size:0.68rem;">${c.count}</small>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="bricks-main-grid">
          <aside class="tiles-panel-card tiles-cat-sidebar bricks-cat-sidebar" aria-label="Plumbing Categories">
            <div class="tiles-panel-head">
              <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"/></svg> Plumbing Categories</h3>
            </div>
            <div class="tiles-cat-list">
              ${catOrder.map(c => `
                <button type="button" class="tiles-cat-item${c.key === state.cat ? ' active' : ''}" data-p-cat="${esc(c.key)}">
                  <img src="/${esc(c.img.replace(/^\/+/, ''))}" alt="${esc(c.label)}" loading="lazy" width="38" height="38">
                  <span class="cat-name">${esc(c.label)}</span>
                  <span class="cat-count">${c.count}</span>
                </button>
              `).join('')}
            </div>
          </aside>

          <section aria-labelledby="plumbGridHeading">
            <div class="mc-brands-card" id="plumbBrandsCard">
              <div class="mc-brands-head">
                <strong class="mc-brands-title">Catalogue Brands</strong>
                <button type="button" class="mc-brands-toggle" id="plumbBrandsToggleBtn" aria-expanded="false" aria-label="Expand all brands">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
              </div>
              <div class="mc-brands-row">
                <button type="button" class="tiles-size-pill active" data-p-brand="all">All (${materials.length})</button>
                ${brands.map(b => {
                  const cnt = materials.filter(m => (m.brand || 'Standard Commercial') === b).length;
                  const logo = b === 'Simpolo' ? `<img src="/assets/images/brands/simpolo-logo.webp" alt="Simpolo" width="60" height="20">` : '';
                  return `<button type="button" class="tiles-size-pill" data-p-brand="${esc(b)}">${logo}<span>${esc(b)} (${cnt})</span></button>`;
                }).join('')}
              </div>
            </div>

            <div class="tiles-catalog-head">
              <div class="tiles-catalog-title">
                <h2 id="plumbGridHeading">Plumbing Products</h2>
                <span class="tiles-count-text" id="plumbGridCount">(${materials.length} Products)</span>
              </div>
              <div class="tiles-sort-wrap">
                <label for="plumbSortSelect" style="font-size:0.8rem;color:#475569;font-weight:650;">Sort By:</label>
                <select id="plumbSortSelect" class="tiles-filter-select" style="margin-left:4px;">
                  <option value="popular">Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
                <div class="tiles-view-toggle" role="group" aria-label="View Switcher">
                  <button type="button" class="tiles-view-btn active" data-pview="grid" aria-label="Grid View">&#9638;</button>
                  <button type="button" class="tiles-view-btn" data-pview="list" aria-label="List View">&#9776;</button>
                </div>
              </div>
            </div>

            <div class="tiles-filter-bar mobile-collapsed" id="plumbFilterBar">
              <input type="search" id="plumbSearchInput" class="tiles-search-inline" placeholder="Search plumbing...">
              <button type="button" class="tiles-mobile-filter-trigger" id="plumbMobileFilterBtn">Filters &#9662;</button>
              <select id="plumbGroupSel" class="tiles-filter-select" aria-label="Filter by Category">
                <option value="all">Category (All)</option>
                ${Array.from(grpMap.keys()).map(g => `<option value="${esc(g)}">${esc(g)}</option>`).join('')}
              </select>
              <select id="plumbSubcatSel" class="tiles-filter-select" aria-label="Filter by Subcategory">
                <option value="">Subcategory (All)</option>
                ${subcats.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}
              </select>
              <select id="plumbSizeSel" class="tiles-filter-select" aria-label="Filter by Size">
                <option value="">Size (All)</option>
                ${sizes.map(sz => `<option value="${esc(sz)}">${esc(sz)}</option>`).join('')}
              </select>
              <select id="plumbPriceSel" class="tiles-filter-select" aria-label="Filter by Price">
                <option value="">Price (All)</option>
                <option value="0-500">Under ₹500</option>
                <option value="500-2500">₹500 – ₹2,500</option>
                <option value="2500-10000">₹2,500 – ₹10,000</option>
                <option value="10000-999999">₹10,000+</option>
              </select>
              <button type="button" class="tiles-clear-btn" id="plumbClearBtn">Clear All</button>
            </div>

            <div class="tiles-products-grid" id="plumbRedesignedGrid"></div>
            <div id="plumbLoadMoreWrap" style="text-align:center;margin-top:16px;"></div>

            <section id="plumbPipeGuide" style="margin-top:20px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;" aria-label="Pipe Size and Fitting Guide">
              <h3 style="margin:0 0 10px;font-size:1rem;color:#061A2B;">Pipe Size &amp; Fitting Guide</h3>
              <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;font-size:0.78rem;text-align:left;">
                  <thead>
                    <tr style="background:#061A2B;color:#fff;">
                      <th style="padding:8px 10px;">Pipe Type</th>
                      <th style="padding:8px 10px;">Nominal Size Examples</th>
                      <th style="padding:8px 10px;">Connection Method</th>
                      <th style="padding:8px 10px;">Typical Application</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;"><td style="padding:7px 10px;font-weight:750;">PVC (Rigid)</td><td style="padding:7px 10px;">110mm (4-inch)</td><td style="padding:7px 10px;">Solvent Cement / Ring</td><td style="padding:7px 10px;">Drainage &amp; rainwater lines</td></tr>
                    <tr style="border-bottom:1px solid #E2E8F0;"><td style="padding:7px 10px;font-weight:750;">UPVC</td><td style="padding:7px 10px;">20mm (3/4-inch)</td><td style="padding:7px 10px;">UPVC Solvent Cement</td><td style="padding:7px 10px;">Cold water plumbing supply</td></tr>
                    <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;"><td style="padding:7px 10px;font-weight:750;">CPVC (SDR 11)</td><td style="padding:7px 10px;">25mm (1-inch)</td><td style="padding:7px 10px;">CPVC Solvent Cement</td><td style="padding:7px 10px;">Hot &amp; cold water distribution</td></tr>
                    <tr style="border-bottom:1px solid #E2E8F0;"><td style="padding:7px 10px;font-weight:750;">SWR</td><td style="padding:7px 10px;">75mm (3-inch)</td><td style="padding:7px 10px;">Integrated Ring Seal</td><td style="padding:7px 10px;">Soil, waste &amp; vent drainage</td></tr>
                    <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;"><td style="padding:7px 10px;font-weight:750;">GI / HDPE</td><td style="padding:7px 10px;">25mm (GI), 32mm (HDPE)</td><td style="padding:7px 10px;">Threaded / Compression</td><td style="padding:7px 10px;">Main water inflow &amp; borewell</td></tr>
                  </tbody>
                </table>
              </div>
              <p style="margin:8px 0 0;font-size:0.72rem;color:#64748B;">Note: Nominal pipe sizes differ from actual OD/ID across PVC, UPVC, CPVC, and GI standards. Always verify fitting compatibility before installation.</p>
            </section>

            <section id="plumbTankEst" style="margin-top:16px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;" aria-label="Water Tank Capacity Estimator">
              <h3 style="margin:0 0 10px;font-size:1rem;color:#061A2B;">Water Tank Capacity Estimator</h3>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:10px;">
                <label class="cement-calc-field">People<input type="number" id="ptPeople" value="5" min="1" max="500"></label>
                <label class="cement-calc-field">Litres / Person / Day<input type="number" id="ptLpd" value="135" min="20" max="500"></label>
                <label class="cement-calc-field">Storage Days<input type="number" id="ptDays" value="1" min="0.5" step="0.5" max="7"></label>
                <label class="cement-calc-field">Reserve (%)<input type="number" id="ptRes" value="20" min="0" max="100"></label>
              </div>
              <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                <button type="button" id="ptRunBtn" class="tiles-hero-cta" style="padding:8px 16px;font-size:0.82rem;">Estimate Tank Capacity &rarr;</button>
                <span id="ptOut" style="font-size:0.82rem;color:#061A2B;font-weight:650;"></span>
              </div>
            </section>

            <section id="plumbCompareBox" style="margin-top:16px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;" aria-label="Compare Plumbing Products">
              <h3 style="margin:0 0 10px;font-size:1rem;color:#061A2B;">Compare Plumbing Products (Up to 3)</h3>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:12px;">
                ${[0, 1, 2].map(slot => `
                  <select class="tiles-filter-select plumb-cmp-sel" data-pcmp-slot="${slot}" style="width:100%;" aria-label="Compare plumbing product ${slot + 1}">
                    ${materials.slice(0, 80).map(m => `<option value="${esc(m.id)}"${m.id === state.compareIds[slot] ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}
                  </select>
                `).join('')}
              </div>
              <div id="plumbCompareTableWrap" style="overflow-x:auto;"></div>
            </section>

            <section style="margin-top:16px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;" aria-label="Know Your Plumbing Products">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
                <h3 style="margin:0;font-size:1rem;color:#061A2B;">Know Your Plumbing Products</h3>
                <button type="button" id="plumbKnowAllBtn" style="background:none;border:none;color:#FF7900;font-weight:750;font-size:0.8rem;cursor:pointer;">View All &rarr;</button>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">
                ${knowCards.map(k => `
                  <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;">
                    <img src="${esc(k.img)}" alt="${esc(k.title)}" loading="lazy" width="140" height="78" style="width:100%;height:70px;object-fit:contain;background:#fff;border-radius:6px;">
                    <strong style="font-size:0.82rem;color:#061A2B;">${esc(k.title)}</strong>
                    <span style="font-size:0.72rem;color:#475569;line-height:1.35;flex:1;">${esc(k.desc)}</span>
                    <button type="button" data-p-know="${esc(k.cat)}" style="align-self:flex-start;background:none;border:none;color:#D95300;font-weight:750;font-size:0.76rem;padding:0;cursor:pointer;">Explore &rarr;</button>
                  </div>
                `).join('')}
              </div>
            </section>

            <section style="margin-top:16px;" aria-label="Complete Plumbing Solutions Promo">
              <div class="cement-promo-card" style="min-height:150px;background:linear-gradient(125deg,#061A2B 0%,#0D2B45 62%,rgba(13,43,69,0.86) 100%),url('${HERO_IMG}') center/cover no-repeat;">
                <div style="position:relative;z-index:2;max-width:520px;display:flex;flex-direction:column;gap:8px;align-items:flex-start;">
                  <h3 style="margin:0;color:#fff;font-size:1.15rem;">Complete <span style="color:#FF7900;">Plumbing &amp; Sanitary</span> Solutions</h3>
                  <p style="margin:0;color:#E2E8F0;font-size:0.82rem;">PVC, UPVC, CPVC Pipes, Brass Valves, Water Tanks &amp; Simpolo Sanitaryware for Homes &amp; Projects.</p>
                  <a href="#plumbGridHeading" class="tiles-hero-cta" style="padding:8px 16px;font-size:0.82rem;">Explore Now &rarr;</a>
                </div>
              </div>
            </section>
          </section>

          <aside style="display:flex;flex-direction:column;gap:14px;" aria-label="Pipeline Calculator and Bulk Enquiry">
            <div class="cement-calc-card" id="plumbCalcCard">
              <h3><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF7900" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/></svg> Pipeline Requirement Calculator</h3>
              <div style="display:flex;gap:6px;">
                <button type="button" class="tiles-size-pill active" data-pcmode="length" style="flex:1;">By Length</button>
                <button type="button" class="tiles-size-pill" data-pcmode="points" style="flex:1;">By Area/Points</button>
              </div>
              <label class="cement-calc-field">Select Pipe Product
                <select id="pcPipeSel">
                  ${pipeItems.map(m => `<option value="${esc(m.id)}">${esc(m.name)} (₹${m.price}/${esc(m.unit)})</option>`).join('')}
                </select>
              </label>

              <div id="pcModeLength" class="cement-calc-grid">
                <label class="cement-calc-field">Total Pipeline Length
                  <input type="number" id="pcTotalLen" value="50" min="1" step="1">
                </label>
                <label class="cement-calc-field">Unit
                  <select id="pcLenUnit">
                    <option value="m" selected>Meters (m)</option>
                    <option value="ft">Feet (ft)</option>
                  </select>
                </label>
                <label class="cement-calc-field">Single Pipe Length (ft)
                  <select id="pcStdLenFt">
                    <option value="10" selected>10 ft (~3.05 m)</option>
                    <option value="20">20 ft (~6.10 m)</option>
                  </select>
                </label>
                <label class="cement-calc-field">Wastage (%)
                  <input type="number" id="pcWaste" value="5" min="0" max="25">
                </label>
              </div>

              <div id="pcModePoints" class="cement-calc-grid" hidden>
                <label class="cement-calc-field">Bathrooms<input type="number" id="pcBath" value="2" min="0"></label>
                <label class="cement-calc-field">Kitchens<input type="number" id="pcKit" value="1" min="0"></label>
                <label class="cement-calc-field">Supply Points<input type="number" id="pcSup" value="6" min="0"></label>
                <label class="cement-calc-field">Drainage Points<input type="number" id="pcDrn" value="4" min="0"></label>
                <label class="cement-calc-field">Est. Length / Point (ft)<input type="number" id="pcLenPerPt" value="8" min="1"></label>
                <label class="cement-calc-field">Elbows / Tees / Valves<input type="text" id="pcFittings" value="6 Elbows, 3 Tees, 2 Valves" placeholder="e.g. 6 Elbows, 3 Tees"></label>
              </div>

              <div style="display:flex;gap:8px;">
                <button type="button" id="pcRunBtn" class="tiles-hero-cta" style="flex:1;justify-content:center;">Calculate Requirement &rarr;</button>
                <button type="button" id="pcResetBtn" class="tiles-clear-btn">Reset</button>
              </div>
              <div class="cement-calc-result" id="pcOut" aria-live="polite"></div>
              <p style="margin:0;font-size:0.7rem;color:#64748B;line-height:1.35;">Plumbing material calculations are approximate and depend on the actual pipeline layout, pipe dimensions, connection points, fittings and site conditions. Confirm final requirements with a qualified plumber or engineer.</p>
            </div>

            <div class="tiles-panel-card" id="plumbBulkCard">
              <div class="tiles-panel-head">
                <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> Need Plumbing Items in Bulk?</h3>
              </div>
              <p style="margin:10px 12px 0;font-size:0.78rem;color:#475569;line-height:1.4;">Get a quotation for pipes, fittings, tanks, taps &amp; sanitaryware for your project.</p>
              <form id="plumbBulkForm" style="padding:12px;display:flex;flex-direction:column;gap:8px;">
                <input type="text" id="pbName" placeholder="Your Name (Optional)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;">
                <input type="text" id="pbItem" placeholder="Items & Brand (e.g. CPVC Pipes, Simpolo)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;" required>
                <input type="text" id="pbQty" placeholder="Qty & Size (e.g. 40 Pipes 25mm)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;" required>
                <input type="text" id="pbLoc" placeholder="Construction Location (Bihar)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;" required>
                <textarea id="pbNotes" rows="2" placeholder="Additional requirements..." style="padding:6px 8px;border:1px solid #CBD5E1;border-radius:8px;font-size:0.8rem;"></textarea>
                <button type="submit" style="background:#16A34A;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:750;font-size:0.82rem;cursor:pointer;">Enquire on WhatsApp</button>
              </form>
            </div>
          </aside>
        </div>

        <section class="cement-benefits-strip" aria-label="Plumbing Customer Benefits">
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg></div><div><strong>100% Genuine Products</strong><span>Quality tested pipes &amp; sanitaryware</span></div></div>
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"/></svg></div><div><strong>Wide Plumbing Range</strong><span>Pipes, Fittings, Taps &amp; Tanks</span></div></div>
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/></svg></div><div><strong>Bulk Quantity Availability</strong><span>For home &amp; commercial sites</span></div></div>
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg></div><div><strong>Expert Product Guidance</strong><span>Pipeline planning &amp; WhatsApp</span></div></div>
        </section>
      </div>
    `;

    const grid = mountEl.querySelector('#plumbRedesignedGrid');
    const countEl = mountEl.querySelector('#plumbGridCount');
    const grpSel = mountEl.querySelector('#plumbGroupSel');
    const subSel = mountEl.querySelector('#plumbSubcatSel');
    const loadMoreWrap = mountEl.querySelector('#plumbLoadMoreWrap');

    function applyFilters() {
      const q = state.search.toLowerCase();
      let list = materials.filter(item => {
        if (state.cat !== 'all' && groupOf(item) !== state.cat) return false;
        if (state.subcat && item.subcategory !== state.subcat) return false;
        if (state.brand !== 'all' && (item.brand || 'Standard Commercial') !== state.brand) return false;
        if (q) {
          const hay = `${item.name} ${item.brand || ''} ${item.subcategory || ''} ${item.description || ''} ${(item.searchKeywords || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (state.size && extractSize(item) !== state.size) return false;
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
        grid.innerHTML = `<div style="grid-column:1/-1;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:32px;text-align:center;color:#475569;">No plumbing products matched your filter. <button type="button" id="plumbEmptyReset" style="color:#FF7900;background:none;border:none;font-weight:750;cursor:pointer;">Reset Filters</button></div>`;
        loadMoreWrap.innerHTML = '';
        grid.querySelector('#plumbEmptyReset')?.addEventListener('click', resetAll);
        return;
      }

      const slice = list.slice(0, state.limit);
      if (typeof window.renderProductCard === 'function') {
        grid.innerHTML = slice.map(item => window.renderProductCard(item)).join('');
        if (typeof window.initProductCardControls === 'function') window.initProductCardControls(grid);
        if (typeof window.updateSavedButtonsUI === 'function') window.updateSavedButtonsUI();
      }

      if (list.length > slice.length) {
        loadMoreWrap.innerHTML = `<button type="button" id="plumbLoadMoreBtn" style="background:#061A2B;color:#fff;border:none;border-radius:10px;padding:10px 22px;font-weight:750;font-size:0.84rem;cursor:pointer;">Load More (${slice.length} of ${list.length})</button>`;
        loadMoreWrap.querySelector('#plumbLoadMoreBtn').addEventListener('click', () => {
          state.limit += PAGE_SIZE;
          applyFilters();
        });
      } else {
        loadMoreWrap.innerHTML = `<span style="font-size:0.78rem;color:#64748B;">Showing all ${list.length} products</span>`;
      }
    }

    function setCategory(cat) {
      state.cat = cat;
      state.limit = PAGE_SIZE;
      grpSel.value = cat === 'all' ? 'all' : cat;
      mountEl.querySelectorAll('[data-p-cat]').forEach(b => b.classList.toggle('active', b.dataset.pCat === cat));
      applyFilters();
    }

    function resetAll() {
      state.cat = 'all';
      state.subcat = '';
      state.brand = 'all';
      state.search = '';
      state.size = '';
      state.price = '';
      state.limit = PAGE_SIZE;
      mountEl.querySelector('#plumbSearchInput').value = '';
      grpSel.value = 'all';
      subSel.value = '';
      mountEl.querySelector('#plumbSizeSel').value = '';
      mountEl.querySelector('#plumbPriceSel').value = '';
      mountEl.querySelectorAll('[data-p-brand]').forEach(b => b.classList.toggle('active', b.dataset.pBrand === 'all'));
      setCategory('all');
    }

    mountEl.querySelectorAll('[data-p-cat]').forEach(btn => btn.addEventListener('click', () => setCategory(btn.dataset.pCat)));
    mountEl.querySelectorAll('[data-p-know]').forEach(btn => btn.addEventListener('click', () => {
      setCategory(btn.dataset.pKnow);
      mountEl.querySelector('#plumbGridHeading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    mountEl.querySelectorAll('[data-p-brand]').forEach(btn => btn.addEventListener('click', () => {
      state.brand = btn.dataset.pBrand;
      state.limit = PAGE_SIZE;
      mountEl.querySelectorAll('[data-p-brand]').forEach(b => b.classList.toggle('active', b === btn));
      applyFilters();
    }));
    const brandsCard = mountEl.querySelector('#plumbBrandsCard');
    const brandsToggleBtn = mountEl.querySelector('#plumbBrandsToggleBtn');
    if (brandsCard && brandsToggleBtn) {
      brandsToggleBtn.addEventListener('click', () => {
        const expanded = brandsCard.classList.toggle('is-expanded');
        brandsToggleBtn.setAttribute('aria-expanded', String(expanded));
      });
    }
    mountEl.querySelector('#plumbViewAllCatsBtn')?.addEventListener('click', () => setCategory('all'));
    mountEl.querySelector('#plumbKnowAllBtn')?.addEventListener('click', () => {
      setCategory('all');
      mountEl.querySelector('#plumbGridHeading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    mountEl.querySelector('#plumbSearchInput').addEventListener('input', e => { state.search = e.target.value.trim(); state.limit = PAGE_SIZE; applyFilters(); });
    grpSel.addEventListener('change', e => setCategory(e.target.value));
    subSel.addEventListener('change', e => { state.subcat = e.target.value; state.limit = PAGE_SIZE; applyFilters(); });
    mountEl.querySelector('#plumbSizeSel').addEventListener('change', e => { state.size = e.target.value; state.limit = PAGE_SIZE; applyFilters(); });
    mountEl.querySelector('#plumbPriceSel').addEventListener('change', e => { state.price = e.target.value; state.limit = PAGE_SIZE; applyFilters(); });
    mountEl.querySelector('#plumbSortSelect').addEventListener('change', e => { state.sort = e.target.value; applyFilters(); });
    mountEl.querySelector('#plumbClearBtn').addEventListener('click', resetAll);
    mountEl.querySelector('#plumbMobileFilterBtn').addEventListener('click', () => {
      mountEl.querySelector('#plumbFilterBar').classList.toggle('mobile-collapsed');
    });
    mountEl.querySelectorAll('[data-pview]').forEach(btn => btn.addEventListener('click', () => {
      state.view = btn.dataset.pview;
      mountEl.querySelectorAll('[data-pview]').forEach(b => b.classList.toggle('active', b === btn));
      applyFilters();
    }));

    // Water Tank Capacity Estimator
    mountEl.querySelector('#ptRunBtn').addEventListener('click', () => {
      const people = Math.max(1, Number(mountEl.querySelector('#ptPeople').value) || 5);
      const lpd = Math.max(20, Number(mountEl.querySelector('#ptLpd').value) || 135);
      const days = Math.max(0.5, Number(mountEl.querySelector('#ptDays').value) || 1);
      const res = Math.max(0, Number(mountEl.querySelector('#ptRes').value) || 0);
      const litres = Math.ceil(people * lpd * days * (1 + res / 100));
      const matchTank = tankItems
        .map(t => ({ t, cap: Number((t.name.match(/(\d+)\s*Liter/i) || [])[1] || 0) }))
        .sort((a, b) => a.cap - b.cap)
        .find(x => x.cap >= litres) || tankItems[tankItems.length - 1];
      mountEl.querySelector('#ptOut').innerHTML = `Estimated Storage: <strong>${litres.toLocaleString('en-IN')} Litres</strong>` +
        (matchTank ? ` &rarr; Suggested: <a href="/product-details.html?id=${esc(matchTank.t?.id || matchTank.id)}" style="color:#D95300;">${esc((matchTank.t || matchTank).name)}</a>` : '');
    });

    // Compare Table
    function renderCompare() {
      const chosen = state.compareIds.map(id => materials.find(m => m.id === id)).filter(Boolean);
      const wrap = mountEl.querySelector('#plumbCompareTableWrap');
      wrap.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:0.78rem;text-align:left;">
          <thead>
            <tr style="background:#061A2B;color:#fff;">
              <th style="padding:7px 9px;">Specification</th>
              ${chosen.map(m => `<th style="padding:7px 9px;"><a href="/product-details.html?id=${esc(m.id)}" style="color:#FF7900;text-decoration:none;">${esc(m.name.slice(0, 32))}${m.name.length > 32 ? '…' : ''}</a></th>`).join('')}
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #E2E8F0;"><td style="padding:6px 9px;font-weight:700;">Brand</td>${chosen.map(m => `<td style="padding:6px 9px;">${esc(m.brand || 'Contact for Details')}</td>`).join('')}</tr>
            <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;"><td style="padding:6px 9px;font-weight:700;">Category</td>${chosen.map(m => `<td style="padding:6px 9px;">${esc(m.subcategory || 'Contact for Details')}</td>`).join('')}</tr>
            <tr style="border-bottom:1px solid #E2E8F0;"><td style="padding:6px 9px;font-weight:700;">Size / Capacity</td>${chosen.map(m => `<td style="padding:6px 9px;">${esc(extractSize(m) || 'Contact for Details')}</td>`).join('')}</tr>
            <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;"><td style="padding:6px 9px;font-weight:700;">Material / Finish</td>${chosen.map(m => `<td style="padding:6px 9px;">${esc(m.specifications?.Material || m.specifications?.Finish || 'Contact for Details')}</td>`).join('')}</tr>
            <tr style="border-bottom:1px solid #E2E8F0;"><td style="padding:6px 9px;font-weight:700;">Indicative Price</td>${chosen.map(m => `<td style="padding:6px 9px;font-weight:750;color:#061A2B;">${m.price ? `₹${Number(m.price).toLocaleString('en-IN')} / ${esc(m.unit || 'Piece')}` : 'Contact for Details'}</td>`).join('')}</tr>
          </tbody>
        </table>
      `;
    }
    mountEl.querySelectorAll('.plumb-cmp-sel').forEach(sel => sel.addEventListener('change', () => {
      state.compareIds[Number(sel.dataset.pcmpSlot)] = sel.value;
      renderCompare();
    }));
    renderCompare();

    // 2-Mode Pipeline Requirement Calculator
    const pcPipeSel = mountEl.querySelector('#pcPipeSel');
    const pcOut = mountEl.querySelector('#pcOut');
    const lenBox = mountEl.querySelector('#pcModeLength');
    const ptsBox = mountEl.querySelector('#pcModePoints');

    mountEl.querySelectorAll('[data-pcmode]').forEach(btn => btn.addEventListener('click', () => {
      state.calcMode = btn.dataset.pcmode;
      mountEl.querySelectorAll('[data-pcmode]').forEach(b => b.classList.toggle('active', b === btn));
      lenBox.hidden = state.calcMode !== 'length';
      ptsBox.hidden = state.calcMode !== 'points';
    }));

    function runPipeCalc() {
      const item = pipeItems.find(m => m.id === pcPipeSel.value) || pipeItems[0];
      const stdFt = Math.max(1, Number(mountEl.querySelector('#pcStdLenFt').value) || 10);
      const wastePct = Math.max(0, Math.min(25, Number(mountEl.querySelector('#pcWaste').value) || 0));
      let totalFt = 0;
      let extraHtml = '';

      if (state.calcMode === 'length') {
        const rawLen = Math.max(1, Number(mountEl.querySelector('#pcTotalLen').value) || 0);
        const unit = mountEl.querySelector('#pcLenUnit').value;
        totalFt = unit === 'm' ? rawLen * 3.28084 : rawLen;
      } else {
        const bath = Math.max(0, Number(mountEl.querySelector('#pcBath').value) || 0);
        const kit = Math.max(0, Number(mountEl.querySelector('#pcKit').value) || 0);
        const sup = Math.max(0, Number(mountEl.querySelector('#pcSup').value) || 0);
        const drn = Math.max(0, Number(mountEl.querySelector('#pcDrn').value) || 0);
        const lenPerPt = Math.max(1, Number(mountEl.querySelector('#pcLenPerPt').value) || 8);
        const fittingsTxt = mountEl.querySelector('#pcFittings').value.trim();
        totalFt = (sup + drn) * lenPerPt + (bath * 12) + (kit * 10);
        extraHtml = `<div><strong>Points:</strong> ${bath} Bath, ${kit} Kitchen, ${sup + drn} Points</div>` +
          (fittingsTxt ? `<div><strong>Fittings Note:</strong> ${esc(fittingsTxt)}</div>` : '');
      }

      const withWasteFt = totalFt * (1 + wastePct / 100);
      const pipesNeeded = Math.ceil(withWasteFt / stdFt);
      const estCost = Math.round(pipesNeeded * (item?.price || 0));
      const waMsg = `Hello Sahu Traders, I need ${pipesNeeded} Pieces (${stdFt}ft each) of ${item.name} for approx ${withWasteFt.toFixed(0)} ft pipeline.`;

      pcOut.classList.add('show');
      pcOut.innerHTML = `
        ${extraHtml}
        <div><strong>Pipeline Length (+${wastePct}% wastage):</strong> ${withWasteFt.toFixed(1)} ft (${(withWasteFt * 0.3048).toFixed(1)} m)</div>
        <div style="font-size:0.9rem;color:#061A2B;margin-top:2px;"><strong>Estimated Pipes:</strong> ${pipesNeeded} Pieces (${stdFt} ft/pipe)</div>
        ${item?.price ? `<div><strong>Approx Material Cost:</strong> ₹${estCost.toLocaleString('en-IN')}</div>` : ''}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" id="pcAddCartBtn" style="background:#fff;color:#D95300;border:1.5px solid #FF7900;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.75rem;cursor:pointer;">Add ${pipesNeeded} to Cart</button>
          <button type="button" id="pcBuyBtn" style="background:#FF7900;color:#fff;border:none;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.75rem;cursor:pointer;">Buy Required Qty</button>
          <a href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener noreferrer" style="background:#16A34A;color:#fff;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.75rem;text-decoration:none;">WhatsApp</a>
        </div>
      `;

      pcOut.querySelector('#pcAddCartBtn')?.addEventListener('click', () => {
        if (typeof CartManager !== 'undefined' && typeof CartManager.addItem === 'function') CartManager.addItem(item.id, pipesNeeded);
      });
      pcOut.querySelector('#pcBuyBtn')?.addEventListener('click', () => {
        if (typeof CartManager !== 'undefined' && typeof CartManager.buyNow === 'function') CartManager.buyNow(item.id, pipesNeeded);
      });
    }

    mountEl.querySelector('#pcRunBtn').addEventListener('click', runPipeCalc);
    mountEl.querySelector('#pcResetBtn').addEventListener('click', () => {
      mountEl.querySelector('#pcTotalLen').value = 50;
      mountEl.querySelector('#pcLenUnit').value = 'm';
      mountEl.querySelector('#pcStdLenFt').value = '10';
      mountEl.querySelector('#pcWaste').value = 5;
      pcOut.classList.remove('show');
      pcOut.innerHTML = '';
    });

    // Bulk WhatsApp Form
    mountEl.querySelector('#plumbBulkForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = mountEl.querySelector('#pbName').value.trim();
      const itemTxt = mountEl.querySelector('#pbItem').value.trim();
      const qty = mountEl.querySelector('#pbQty').value.trim();
      const loc = mountEl.querySelector('#pbLoc').value.trim();
      const notes = mountEl.querySelector('#pbNotes').value.trim();
      const msg = `Hello Sahu Traders, Bulk Plumbing Enquiry:${name ? `\nName: ${name}` : ''}\nItems: ${itemTxt}\nRequired Qty: ${qty}\nLocation: ${loc}${notes ? `\nNotes: ${notes}` : ''}`;
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    });

    applyFilters();
  }

  window.SahuPlumbingRedesign = { initPlumbingShowcase };
})();
