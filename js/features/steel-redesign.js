(function () {
  'use strict';

  const HERO_IMG = '/assets/images/banners/steel-hero.webp';
  const FALLBACK_IMG = '/assets/images/products/steel/steel-tmt-rebar-ribbed.webp';
  const WA_NUMBER = '919430047804';

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function extractSize(item) {
    const m = (item.name || '').match(/(\d+x\d+(?:x\d+)?mm|\d+\s*mm|\d+\s*Gauge)/i);
    return m ? m[1].replace(/\s+/g, '') : '';
  }

  function extractDiameterMm(item) {
    if (item.subcategory !== 'TMT Rebar' && !/Round Bar/i.test(item.name || '')) return 0;
    const m = (item.name || '').match(/(\d+)\s*mm/i);
    return m ? Number(m[1]) : 0;
  }

  function extractGrade(item) {
    const m = (item.name || '').match(/\b(Fe\s*\d+D?)\b/i);
    return m ? m[1].replace(/\s+/g, ' ') : '';
  }

  function initSteelShowcase(mountEl, allProducts) {
    if (!mountEl) return;
    const materials = (allProducts || []).filter(p => p.category === 'Steel & TMT Bar');
    if (!materials.length) return;

    const subMap = new Map();
    materials.forEach(p => {
      const sub = p.subcategory || 'Steel & TMT';
      if (!subMap.has(sub)) subMap.set(sub, { key: sub, count: 0, img: p.image || FALLBACK_IMG });
      subMap.get(sub).count += 1;
    });

    const catOrder = [
      { key: 'all', label: 'All Steel & TMT', count: materials.length, img: materials[0].image || FALLBACK_IMG },
      ...Array.from(subMap.entries()).map(([k, v]) => ({ key: k, label: k, count: v.count, img: v.img }))
    ];

    const sizes = Array.from(new Set(materials.map(extractSize).filter(Boolean)));
    const grades = Array.from(new Set(materials.map(extractGrade).filter(Boolean)));
    const units = Array.from(new Set(materials.map(p => p.unit || 'Kg')));

    const state = {
      cat: 'all',
      search: '',
      size: '',
      grade: '',
      unit: '',
      price: '',
      sort: 'popular',
      view: 'grid',
      calcMode: 'weight',
      compareIds: materials.slice(0, 3).map(m => m.id)
    };

    const tmtDiams = [6, 8, 10, 12, 16, 20, 25, 32];
    const knowCards = [
      { cat: 'TMT Rebar', title: 'TMT Bars (Saria)', desc: 'Fe 415, Fe 500, Fe 500D & Fe 550D ribbed reinforcement bars (6mm–32mm).', img: '/assets/images/products/steel/steel-tmt-rebar-ribbed.webp' },
      { cat: 'Structural Steel', title: 'MS Angles, Channels & Flats', desc: 'Mild steel flat bars, square/round bars, equal angles & C-channels.', img: '/assets/images/products/steel/steel-ms-flat-angle.webp' },
      { cat: 'MS Pipe', title: 'MS Square & Hollow Pipes', desc: 'ERW hollow square section MS steel pipes for frames, gates & sheds.', img: '/assets/images/products/steel/steel-ms-flat-angle.webp' },
      { cat: 'Binding Wire', title: 'Binding Wire & Wire Mesh', desc: '18-gauge GI annealed binding wire & welded BRC slab wire mesh.', img: '/assets/images/products/steel/steel-binding-wire-coil.webp' }
    ].filter(k => subMap.has(k.cat));

    const calcEligible = materials.filter(m => (m.unit || 'Kg').toLowerCase() === 'kg');

    mountEl.innerHTML = `
      <div class="bricks-showcase-shell" id="steelShowcaseBrowse">
        <section class="tiles-hero-banner" aria-label="Steel & TMT Collection Banner">
          <div class="tiles-hero-slide active">
            <div class="tiles-hero-content">
              <span class="tiles-hero-kicker">Construction Steel Solutions</span>
              <h1 class="tiles-hero-title">Steel &amp; <span>TMT</span> Collection</h1>
              <p class="tiles-hero-sub">TMT Bars, MS Angles, Channels, Pipes, Rods &amp; Structural Steel for Stronger Construction</p>
              <div class="tiles-hero-benefits">
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2l3 7h7l-5.5 4.5 2 7L12 16l-6.5 4.5 2-7L2 9h7z"/></svg><span>High Strength</span></span>
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Durable &amp; Reliable</span></span>
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg><span>Multiple Sizes</span></span>
                <span class="tiles-hero-benefit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 21h18M5 21V7l7-4 7 4v14"/></svg><span>Construction Solutions</span></span>
              </div>
              <a href="#steelGridHeading" class="tiles-hero-cta">Explore Steel &amp; TMT Range &rarr;</a>
            </div>
            <div class="tiles-hero-media">
              <img src="${HERO_IMG}" onerror="this.onerror=null;this.src='${FALLBACK_IMG}'" alt="Steel and TMT Collection at Sahu Traders Samastipur" fetchpriority="high" decoding="async" width="720" height="320">
            </div>
          </div>
        </section>

        <nav class="tiles-breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a> &rsaquo; <a href="/products.html">All Products</a> &rsaquo; <strong>Steel &amp; TMT</strong>
        </nav>

        <div class="bricks-mobile-cats">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <h3 style="margin:0;font-size:0.95rem;color:#061A2B;">Steel &amp; TMT Categories</h3>
            <button type="button" id="steelViewAllCatsBtn" style="background:none;border:none;color:#FF7900;font-weight:750;font-size:0.8rem;cursor:pointer;">View All &rarr;</button>
          </div>
          <div class="bricks-cat-strip">
            ${catOrder.map(c => `
              <button type="button" class="bricks-cat-pill${c.key === state.cat ? ' active' : ''}" data-s-cat="${esc(c.key)}">
                <img src="/${esc(c.img.replace(/^\/+/, ''))}" alt="${esc(c.label)}" loading="lazy" width="72" height="48">
                <span>${esc(c.label)}</span>
                <small style="color:#64748B;font-size:0.68rem;">${c.count}</small>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="bricks-main-grid">
          <aside class="tiles-panel-card tiles-cat-sidebar bricks-cat-sidebar" aria-label="Steel & TMT Categories">
            <div class="tiles-panel-head">
              <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg> Steel &amp; TMT</h3>
            </div>
            <div class="tiles-cat-list">
              ${catOrder.map(c => `
                <button type="button" class="tiles-cat-item${c.key === state.cat ? ' active' : ''}" data-s-cat="${esc(c.key)}">
                  <img src="/${esc(c.img.replace(/^\/+/, ''))}" alt="${esc(c.label)}" loading="lazy" width="38" height="38">
                  <span class="cat-name">${esc(c.label)}</span>
                  <span class="cat-count">${c.count}</span>
                </button>
              `).join('')}
            </div>
          </aside>

          <section aria-labelledby="steelGridHeading">
            <div class="tiles-catalog-head">
              <div class="tiles-catalog-title">
                <h2 id="steelGridHeading">Steel &amp; TMT</h2>
                <span class="tiles-count-text" id="steelGridCount">(${materials.length} Products)</span>
              </div>
              <div class="tiles-sort-wrap">
                <label for="steelSortSelect" style="font-size:0.8rem;color:#475569;font-weight:650;">Sort By:</label>
                <select id="steelSortSelect" class="tiles-filter-select" style="margin-left:4px;">
                  <option value="popular">Popular</option>
                  <option value="price-asc">Price: Low to High (Per Unit)</option>
                  <option value="price-desc">Price: High to Low (Per Unit)</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
                <div class="tiles-view-toggle" role="group" aria-label="View Switcher">
                  <button type="button" class="tiles-view-btn active" data-sview="grid" aria-label="Grid View">&#9638;</button>
                  <button type="button" class="tiles-view-btn" data-sview="list" aria-label="List View">&#9776;</button>
                </div>
              </div>
            </div>

            <div class="tiles-filter-bar mobile-collapsed" id="steelFilterBar">
              <input type="search" id="steelSearchInput" class="tiles-search-inline" placeholder="Search TMT, 8mm, 12mm, Fe 500D, angle, pipe...">
              <button type="button" class="tiles-mobile-filter-trigger" id="steelMobileFilterBtn">Filters &#9662;</button>
              <select id="steelSubcat" class="tiles-filter-select" aria-label="Filter by Material Type">
                <option value="all">Material (All)</option>
                ${Array.from(subMap.keys()).map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}
              </select>
              <select id="steelSize" class="tiles-filter-select" aria-label="Filter by Size">
                <option value="">Size (All)</option>
                ${sizes.map(sz => `<option value="${esc(sz)}">${esc(sz)}</option>`).join('')}
              </select>
              <select id="steelGrade" class="tiles-filter-select" aria-label="Filter by Steel Grade">
                <option value="">Grade (All)</option>
                ${grades.map(g => `<option value="${esc(g)}">${esc(g)}</option>`).join('')}
              </select>
              <select id="steelUnit" class="tiles-filter-select" aria-label="Filter by Pricing Unit">
                <option value="">Unit (All)</option>
                ${units.map(u => `<option value="${esc(u)}">${esc(u)}</option>`).join('')}
              </select>
              <select id="steelPrice" class="tiles-filter-select" aria-label="Filter by Price">
                <option value="">Price (All)</option>
                <option value="0-66">Under ₹66 / Kg</option>
                <option value="66-75">₹66 – ₹75 / Kg</option>
                <option value="75-999999">₹75+ / Kg &amp; Bulk</option>
              </select>
              <button type="button" class="tiles-clear-btn" id="steelClearBtn">Clear All</button>
            </div>

            <div class="tiles-products-grid" id="steelRedesignedGrid"></div>

            <section id="steelWeightChart" style="margin-top:20px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;" aria-label="TMT Bar Weight Chart">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                <h3 style="margin:0;font-size:1rem;color:#061A2B;">TMT Bar Weight Chart <span style="font-size:0.74rem;font-weight:600;color:#64748B;">(Theoretical Approximation: D&sup2;/162)</span></h3>
                <span style="font-size:0.74rem;color:#D95300;font-weight:700;">Standard Bar Length: 12 m</span>
              </div>
              <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;font-size:0.8rem;text-align:left;">
                  <thead>
                    <tr style="background:#061A2B;color:#FFFFFF;">
                      <th style="padding:8px 10px;">Diameter (mm)</th>
                      <th style="padding:8px 10px;">Approx. Weight / m (kg)</th>
                      <th style="padding:8px 10px;">Approx. Weight / 12m Bar (kg)</th>
                      <th style="padding:8px 10px;">Approx. Bars / Ton (1000 kg)</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${tmtDiams.map((d, idx) => {
                      const wpm = (d * d) / 162;
                      const wpb = wpm * 12;
                      const bpt = Math.round(1000 / wpb);
                      return `<tr style="background:${idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF'};border-bottom:1px solid #E2E8F0;">
                        <td style="padding:7px 10px;font-weight:750;color:#061A2B;">${d} mm</td>
                        <td style="padding:7px 10px;">${wpm.toFixed(3)} kg/m</td>
                        <td style="padding:7px 10px;">${wpb.toFixed(2)} kg</td>
                        <td style="padding:7px 10px;">~${bpt} bars</td>
                      </tr>`;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="steelCompareBox" style="margin-top:16px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;" aria-label="Compare Steel Products">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                <h3 style="margin:0;font-size:1rem;color:#061A2B;">Compare Steel Products (Up to 3)</h3>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:12px;">
                ${[0, 1, 2].map(slot => `
                  <select class="tiles-filter-select steel-cmp-sel" data-cmp-slot="${slot}" style="width:100%;" aria-label="Compare product ${slot + 1}">
                    ${materials.map(m => `<option value="${esc(m.id)}"${m.id === state.compareIds[slot] ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}
                  </select>
                `).join('')}
              </div>
              <div id="steelCompareTableWrap" style="overflow-x:auto;"></div>
            </section>

            <section style="margin-top:16px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;" aria-label="Know Your Steel Products">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
                <h3 style="margin:0;font-size:1rem;color:#061A2B;">Know Your Steel Products</h3>
                <button type="button" id="steelKnowAllBtn" style="background:none;border:none;color:#FF7900;font-weight:750;font-size:0.8rem;cursor:pointer;">View All &rarr;</button>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
                ${knowCards.map(k => `
                  <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;">
                    <img src="${esc(k.img)}" alt="${esc(k.title)}" loading="lazy" width="140" height="78" style="width:100%;height:70px;object-fit:contain;background:#fff;border-radius:6px;">
                    <strong style="font-size:0.82rem;color:#061A2B;">${esc(k.title)}</strong>
                    <span style="font-size:0.72rem;color:#475569;line-height:1.35;flex:1;">${esc(k.desc)}</span>
                    <button type="button" data-s-know="${esc(k.cat)}" style="align-self:flex-start;background:none;border:none;color:#D95300;font-weight:750;font-size:0.76rem;padding:0;cursor:pointer;">Explore Products &rarr;</button>
                  </div>
                `).join('')}
              </div>
            </section>

            <section style="margin-top:16px;" aria-label="Complete Steel Solutions">
              <div class="cement-promo-card" style="min-height:150px;background:linear-gradient(125deg,#061A2B 0%,#0D2B45 62%,rgba(13,43,69,0.86) 100%),url('${HERO_IMG}') center/cover no-repeat;">
                <div style="position:relative;z-index:2;max-width:520px;display:flex;flex-direction:column;gap:8px;align-items:flex-start;">
                  <h3 style="margin:0;color:#fff;font-size:1.15rem;">Complete <span style="color:#FF7900;">Steel Solutions</span> for Construction</h3>
                  <p style="margin:0;color:#E2E8F0;font-size:0.82rem;">Primary TMT Rebars (Fe 415/500/500D/550D), Structural Angles, Channels, MS Pipes &amp; Binding Wire.</p>
                  <a href="#steelGridHeading" class="tiles-hero-cta" style="padding:8px 16px;font-size:0.82rem;">Explore Now &rarr;</a>
                </div>
              </div>
            </section>
          </section>

          <aside style="display:flex;flex-direction:column;gap:14px;" aria-label="Steel Requirement Calculator and Bulk Enquiry">
            <div class="cement-calc-card" id="steelCalcCard">
              <h3><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF7900" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/></svg> Steel Requirement Calculator</h3>
              <div style="display:flex;gap:6px;">
                <button type="button" class="tiles-size-pill active" data-scmode="weight" style="flex:1;">By Weight</button>
                <button type="button" class="tiles-size-pill" data-scmode="length" style="flex:1;">By Length</button>
              </div>
              <label class="cement-calc-field">Select Steel Product
                <select id="scMat">
                  ${calcEligible.map(m => `<option value="${esc(m.id)}">${esc(m.name)} (₹${m.price}/Kg)</option>`).join('')}
                </select>
              </label>

              <div id="scModeWeight" class="cement-calc-grid">
                <label class="cement-calc-field">Quantity
                  <input type="number" id="scWtQty" value="1000" min="1" step="1">
                </label>
                <label class="cement-calc-field">Unit
                  <select id="scWtUnit">
                    <option value="kg" selected>Kilogram (Kg)</option>
                    <option value="ton">Metric Ton</option>
                  </select>
                </label>
              </div>

              <div id="scModeLength" class="cement-calc-grid" hidden>
                <label class="cement-calc-field">Diameter (mm) / Section kg/m
                  <input type="number" id="scDiam" value="12" min="1" step="0.1">
                </label>
                <label class="cement-calc-field">Length per Bar
                  <input type="number" id="scBarLen" value="12" min="0.5" step="0.5">
                </label>
                <label class="cement-calc-field">Length Unit
                  <select id="scLenUnit">
                    <option value="m" selected>Meters (m)</option>
                    <option value="ft">Feet (ft)</option>
                  </select>
                </label>
                <label class="cement-calc-field">Number of Bars
                  <input type="number" id="scBars" value="25" min="1" step="1">
                </label>
                <label class="cement-calc-field" style="grid-column:1/-1;">Wastage (%)
                  <input type="number" id="scWaste" value="3" min="0" max="20">
                </label>
              </div>

              <div style="display:flex;gap:8px;">
                <button type="button" id="scRunBtn" class="tiles-hero-cta" style="flex:1;justify-content:center;">Calculate Requirement &rarr;</button>
                <button type="button" id="scResetBtn" class="tiles-clear-btn">Reset</button>
              </div>
              <div class="cement-calc-result" id="scOut" aria-live="polite"></div>
              <p style="margin:0;font-size:0.7rem;color:#64748B;line-height:1.35;">Steel weight and cost calculations are approximate. Actual weight may vary according to manufacturer tolerances, product dimensions, grade and section properties. Confirm final quantities with the supplier or a qualified engineer.</p>
            </div>

            <div class="tiles-panel-card" id="steelBulkCard">
              <div class="tiles-panel-head">
                <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> Need Steel &amp; TMT in Bulk?</h3>
              </div>
              <p style="margin:10px 12px 0;font-size:0.78rem;color:#475569;line-height:1.4;">Get best quotation for large quantity of TMT bars, pipes, angles &amp; steel products.</p>
              <form id="steelBulkForm" style="padding:12px;display:flex;flex-direction:column;gap:8px;">
                <input type="text" id="sbName" placeholder="Your Name (Optional)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;">
                <select id="sbMat" class="tiles-filter-select" style="width:100%;">
                  ${materials.map(m => `<option value="${esc(m.name)}">${esc(m.name)}</option>`).join('')}
                </select>
                <input type="text" id="sbQty" placeholder="Qty & Unit (e.g. 5 Ton / 500 Kg)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;" required>
                <input type="text" id="sbLoc" placeholder="Construction Location (Bihar)" class="tiles-search-inline" style="width:100%;flex:none;height:36px;" required>
                <textarea id="sbNotes" rows="2" placeholder="Additional requirements..." style="padding:6px 8px;border:1px solid #CBD5E1;border-radius:8px;font-size:0.8rem;"></textarea>
                <button type="submit" style="background:#16A34A;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:750;font-size:0.82rem;cursor:pointer;">Enquire on WhatsApp</button>
              </form>
            </div>
          </aside>
        </div>

        <section class="cement-benefits-strip" aria-label="Steel Customer Benefits">
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg></div><div><strong>100% Genuine Products</strong><span>IS 1786 primary billet steel</span></div></div>
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg></div><div><strong>Wide Range of Steel</strong><span>TMT, Angles, Channels &amp; Pipes</span></div></div>
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/></svg></div><div><strong>Bulk Quantity Availability</strong><span>For residential &amp; commercial sites</span></div></div>
          <div class="cement-benefit-card"><div class="cement-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg></div><div><strong>Expert Product Guidance</strong><span>Weight planning &amp; WhatsApp support</span></div></div>
        </section>
      </div>
    `;

    const grid = mountEl.querySelector('#steelRedesignedGrid');
    const countEl = mountEl.querySelector('#steelGridCount');
    const subSel = mountEl.querySelector('#steelSubcat');

    function applyFilters() {
      const q = state.search.toLowerCase();
      let list = materials.filter(item => {
        if (state.cat !== 'all' && (item.subcategory || 'Steel & TMT') !== state.cat) return false;
        if (q) {
          const hay = `${item.name} ${item.subcategory || ''} ${item.description || ''} ${(item.searchKeywords || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (state.size && extractSize(item) !== state.size) return false;
        if (state.grade && extractGrade(item) !== state.grade) return false;
        if (state.unit && (item.unit || 'Kg') !== state.unit) return false;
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
        grid.innerHTML = `<div style="grid-column:1/-1;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:32px;text-align:center;color:#475569;">No steel products matched your filter. <button type="button" id="steelEmptyReset" style="color:#FF7900;background:none;border:none;font-weight:750;cursor:pointer;">Reset Filters</button></div>`;
        grid.querySelector('#steelEmptyReset')?.addEventListener('click', resetAll);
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
      mountEl.querySelectorAll('[data-s-cat]').forEach(b => b.classList.toggle('active', b.dataset.sCat === cat));
      applyFilters();
    }

    function resetAll() {
      state.cat = 'all';
      state.search = '';
      state.size = '';
      state.grade = '';
      state.unit = '';
      state.price = '';
      mountEl.querySelector('#steelSearchInput').value = '';
      subSel.value = 'all';
      mountEl.querySelector('#steelSize').value = '';
      mountEl.querySelector('#steelGrade').value = '';
      mountEl.querySelector('#steelUnit').value = '';
      mountEl.querySelector('#steelPrice').value = '';
      setCategory('all');
    }

    mountEl.querySelectorAll('[data-s-cat]').forEach(btn => btn.addEventListener('click', () => setCategory(btn.dataset.sCat)));
    mountEl.querySelectorAll('[data-s-know]').forEach(btn => btn.addEventListener('click', () => {
      setCategory(btn.dataset.sKnow);
      mountEl.querySelector('#steelGridHeading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    mountEl.querySelector('#steelViewAllCatsBtn')?.addEventListener('click', () => setCategory('all'));
    mountEl.querySelector('#steelKnowAllBtn')?.addEventListener('click', () => {
      setCategory('all');
      mountEl.querySelector('#steelGridHeading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    mountEl.querySelector('#steelSearchInput').addEventListener('input', e => { state.search = e.target.value.trim(); applyFilters(); });
    subSel.addEventListener('change', e => setCategory(e.target.value));
    mountEl.querySelector('#steelSize').addEventListener('change', e => { state.size = e.target.value; applyFilters(); });
    mountEl.querySelector('#steelGrade').addEventListener('change', e => { state.grade = e.target.value; applyFilters(); });
    mountEl.querySelector('#steelUnit').addEventListener('change', e => { state.unit = e.target.value; applyFilters(); });
    mountEl.querySelector('#steelPrice').addEventListener('change', e => { state.price = e.target.value; applyFilters(); });
    mountEl.querySelector('#steelSortSelect').addEventListener('change', e => { state.sort = e.target.value; applyFilters(); });
    mountEl.querySelector('#steelClearBtn').addEventListener('click', resetAll);
    mountEl.querySelector('#steelMobileFilterBtn').addEventListener('click', () => {
      mountEl.querySelector('#steelFilterBar').classList.toggle('mobile-collapsed');
    });
    mountEl.querySelectorAll('[data-sview]').forEach(btn => btn.addEventListener('click', () => {
      state.view = btn.dataset.sview;
      mountEl.querySelectorAll('[data-sview]').forEach(b => b.classList.toggle('active', b === btn));
      applyFilters();
    }));

    // Compare Table
    function renderCompare() {
      const chosen = state.compareIds.map(id => materials.find(m => m.id === id)).filter(Boolean);
      const wrap = mountEl.querySelector('#steelCompareTableWrap');
      wrap.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:0.78rem;text-align:left;">
          <thead>
            <tr style="background:#061A2B;color:#fff;">
              <th style="padding:7px 9px;">Specification</th>
              ${chosen.map(m => `<th style="padding:7px 9px;"><a href="/product-details.html?id=${esc(m.id)}" style="color:#FF7900;text-decoration:none;">${esc(m.name.slice(0, 34))}${m.name.length > 34 ? '…' : ''}</a></th>`).join('')}
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #E2E8F0;"><td style="padding:6px 9px;font-weight:700;">Material Type</td>${chosen.map(m => `<td style="padding:6px 9px;">${esc(m.subcategory || 'Contact for Details')}</td>`).join('')}</tr>
            <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;"><td style="padding:6px 9px;font-weight:700;">Grade</td>${chosen.map(m => `<td style="padding:6px 9px;">${esc(extractGrade(m) || 'Contact for Details')}</td>`).join('')}</tr>
            <tr style="border-bottom:1px solid #E2E8F0;"><td style="padding:6px 9px;font-weight:700;">Size / Dimensions</td>${chosen.map(m => `<td style="padding:6px 9px;">${esc(extractSize(m) || 'Contact for Details')}</td>`).join('')}</tr>
            <tr style="background:#F8FAFC;border-bottom:1px solid #E2E8F0;"><td style="padding:6px 9px;font-weight:700;">Standard</td>${chosen.map(m => `<td style="padding:6px 9px;">${esc(m.specifications?.Standard || 'Contact for Details')}</td>`).join('')}</tr>
            <tr style="border-bottom:1px solid #E2E8F0;"><td style="padding:6px 9px;font-weight:700;">Indicative Price</td>${chosen.map(m => `<td style="padding:6px 9px;font-weight:750;color:#061A2B;">${m.price ? `₹${Number(m.price).toLocaleString('en-IN')} / ${esc(m.unit || 'Kg')}` : 'Contact for Details'}</td>`).join('')}</tr>
          </tbody>
        </table>
      `;
    }
    mountEl.querySelectorAll('.steel-cmp-sel').forEach(sel => sel.addEventListener('change', () => {
      state.compareIds[Number(sel.dataset.cmpSlot)] = sel.value;
      renderCompare();
    }));
    renderCompare();

    // 2-Mode Steel Requirement Calculator
    const scMat = mountEl.querySelector('#scMat');
    const scDiam = mountEl.querySelector('#scDiam');
    const scOut = mountEl.querySelector('#scOut');
    const wtBox = mountEl.querySelector('#scModeWeight');
    const lenBox = mountEl.querySelector('#scModeLength');

    function syncMatDefaults() {
      const item = calcEligible.find(m => m.id === scMat.value) || calcEligible[0];
      if (!item) return;
      const d = extractDiameterMm(item);
      if (d > 0) scDiam.value = d;
    }
    scMat.addEventListener('change', syncMatDefaults);
    syncMatDefaults();

    mountEl.querySelectorAll('[data-scmode]').forEach(btn => btn.addEventListener('click', () => {
      state.calcMode = btn.dataset.scmode;
      mountEl.querySelectorAll('[data-scmode]').forEach(b => b.classList.toggle('active', b === btn));
      wtBox.hidden = state.calcMode !== 'weight';
      lenBox.hidden = state.calcMode !== 'length';
    }));

    function runSteelCalc() {
      const item = calcEligible.find(m => m.id === scMat.value) || calcEligible[0];
      let totalKg = 0;
      let detailHtml = '';

      if (state.calcMode === 'weight') {
        const qty = Math.max(1, Number(mountEl.querySelector('#scWtQty').value) || 0);
        const unit = mountEl.querySelector('#scWtUnit').value;
        totalKg = unit === 'ton' ? Math.round(qty * 1000) : Math.round(qty);
        const tons = totalKg / 1000;
        const d = extractDiameterMm(item);
        const approxBars = d > 0 ? Math.round(totalKg / (((d * d) / 162) * 12)) : null;
        detailHtml = `
          <div><strong>Weight:</strong> ${totalKg.toLocaleString('en-IN')} Kg (${tons.toFixed(3)} Tons)</div>
          ${approxBars ? `<div><strong>Approx. 12m Bars:</strong> ~${approxBars.toLocaleString('en-IN')} bars (theoretical)</div>` : ''}
        `;
      } else {
        const d = Math.max(1, Number(scDiam.value) || 12);
        const barLen = Math.max(0.5, Number(mountEl.querySelector('#scBarLen').value) || 12);
        const lenUnit = mountEl.querySelector('#scLenUnit').value;
        const bars = Math.max(1, Number(mountEl.querySelector('#scBars').value) || 1);
        const wastePct = Math.max(0, Math.min(20, Number(mountEl.querySelector('#scWaste').value) || 0));
        const lenM = lenUnit === 'ft' ? barLen * 0.3048 : barLen;
        const isRoundBar = extractDiameterMm(item) > 0;
        const wpm = isRoundBar ? (d * d) / 162 : d; // for non-round sections, user enters section kg/m
        const wpb = wpm * lenM;
        const totalLenM = lenM * bars;
        const baseKg = wpb * bars;
        const wasteKg = baseKg * (wastePct / 100);
        totalKg = Math.ceil(baseKg + wasteKg);
        detailHtml = `
          <div><strong>Weight/m:</strong> ${wpm.toFixed(3)} kg/m &bull; <strong>Per Bar:</strong> ${wpb.toFixed(2)} kg</div>
          <div><strong>Total Length:</strong> ${totalLenM.toFixed(1)} m (${bars} bars)</div>
          <div><strong>Estimated Weight (+${wastePct}% wastage):</strong> ${totalKg.toLocaleString('en-IN')} Kg (${(totalKg / 1000).toFixed(3)} Tons)</div>
        `;
      }

      const estCost = Math.round(totalKg * (item?.price || 0));
      const waMsg = `Hello Sahu Traders, I need ${totalKg} Kg (${(totalKg / 1000).toFixed(2)} Tons) of ${item.name}.`;

      scOut.classList.add('show');
      scOut.innerHTML = `
        ${detailHtml}
        ${item?.price ? `<div><strong>Approx Material Cost:</strong> ₹${estCost.toLocaleString('en-IN')}</div>` : ''}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" id="scAddCartBtn" style="background:#fff;color:#D95300;border:1.5px solid #FF7900;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.75rem;cursor:pointer;">Add ${totalKg} Kg to Cart</button>
          <button type="button" id="scBuyBtn" style="background:#FF7900;color:#fff;border:none;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.75rem;cursor:pointer;">Buy Required Qty</button>
          <a href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener noreferrer" style="background:#16A34A;color:#fff;border-radius:7px;padding:6px 10px;font-weight:750;font-size:0.75rem;text-decoration:none;">WhatsApp</a>
        </div>
      `;

      scOut.querySelector('#scAddCartBtn')?.addEventListener('click', () => {
        if (typeof CartManager !== 'undefined' && typeof CartManager.addItem === 'function') CartManager.addItem(item.id, totalKg);
      });
      scOut.querySelector('#scBuyBtn')?.addEventListener('click', () => {
        if (typeof CartManager !== 'undefined' && typeof CartManager.buyNow === 'function') CartManager.buyNow(item.id, totalKg);
      });
    }

    mountEl.querySelector('#scRunBtn').addEventListener('click', runSteelCalc);
    mountEl.querySelector('#scResetBtn').addEventListener('click', () => {
      mountEl.querySelector('#scWtQty').value = 1000;
      mountEl.querySelector('#scWtUnit').value = 'kg';
      mountEl.querySelector('#scBarLen').value = 12;
      mountEl.querySelector('#scLenUnit').value = 'm';
      mountEl.querySelector('#scBars').value = 25;
      mountEl.querySelector('#scWaste').value = 3;
      syncMatDefaults();
      scOut.classList.remove('show');
      scOut.innerHTML = '';
    });

    // Bulk WhatsApp Form
    mountEl.querySelector('#steelBulkForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = mountEl.querySelector('#sbName').value.trim();
      const mat = mountEl.querySelector('#sbMat').value;
      const qty = mountEl.querySelector('#sbQty').value.trim();
      const loc = mountEl.querySelector('#sbLoc').value.trim();
      const notes = mountEl.querySelector('#sbNotes').value.trim();
      const msg = `Hello Sahu Traders, Bulk Steel & TMT Enquiry:${name ? `\nName: ${name}` : ''}\nMaterial: ${mat}\nRequired Qty: ${qty}\nLocation: ${loc}${notes ? `\nNotes: ${notes}` : ''}`;
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    });

    applyFilters();
  }

  window.SahuSteelRedesign = { initSteelShowcase };
})();
