(function (root) {
  'use strict';

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function normUrl(u) {
    if (!u) return '/assets/images/categories/cat-tiles.webp';
    return (u.startsWith('/') || u.startsWith('http') || u.startsWith('data:')) ? u : '/' + u;
  }

  function buildHeroHtml() {
    const slides = [
      {
        kicker: 'PREMIUM COLLECTION',
        title: 'Tiles <span>Collection</span>',
        sub: 'Floor | Wall | Vitrified | Ceramic | Designer Tiles',
        img: '/assets/images/shop/optimized/luxury-bathroom-display-768.webp',
        alt: 'Sahu Traders Luxury Tile Showroom Display'
      },
      {
        kicker: 'AUTHORIZED SHOWROOM',
        title: 'Simpolo <span>Tiles</span>',
        sub: 'Large Format Slabs | Carving | Matt | High-Gloss',
        img: '/assets/images/shop/optimized/simpolo-tiles-showroom-768.webp',
        alt: 'Simpolo Tiles Display at Sahu Traders Kothia'
      },
      {
        kicker: 'WALL & EXTERIOR DESIGNS',
        title: 'Designer <span>Wall Tiles</span>',
        sub: 'Kitchen | Bathroom | Elevation | Outdoor & Parking',
        img: '/assets/images/shop/optimized/designer-wall-tiles-display-768.webp',
        alt: 'Designer Wall Tiles Collection at Sahu Traders'
      }
    ];

    return `
      <section class="tiles-hero-banner" aria-label="Tiles Collection Highlight">
        ${slides.map((s, idx) => `
          <div class="tiles-hero-slide${idx === 0 ? ' active' : ''}" data-slide="${idx}">
            <div class="tiles-hero-content">
              <p class="tiles-hero-kicker">${s.kicker}</p>
              <h2 class="tiles-hero-title">${s.title}</h2>
              <p class="tiles-hero-sub">${s.sub}</p>
              <div class="tiles-hero-benefits">
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9"/></svg><span>Premium Designs</span></div>
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"/></svg><span>Water Resistant</span></div>
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Scratch Resistant</span></div>
                <div class="tiles-hero-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/></svg><span>Long Lasting</span></div>
              </div>
              <a href="#tilesShowcaseBrowse" class="tiles-hero-cta">Explore Tile Range &rarr;</a>
            </div>
            <div class="tiles-hero-media">
              <img src="${s.img}" alt="${esc(s.alt)}" width="768" height="480" ${idx === 0 ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy" decoding="async"'}>
            </div>
          </div>
        `).join('')}
        <div class="tiles-hero-dots" role="tablist" aria-label="Tiles hero slides">
          ${slides.map((_, idx) => `<button type="button" class="tiles-hero-dot${idx === 0 ? ' active' : ''}" data-dot="${idx}" aria-label="Slide ${idx + 1}"></button>`).join('')}
        </div>
      </section>
    `;
  }

  function wireHeroSlider(container) {
    const banner = container.querySelector('.tiles-hero-banner');
    if (!banner) return;
    const slides = [...banner.querySelectorAll('.tiles-hero-slide')];
    const dots = [...banner.querySelectorAll('.tiles-hero-dot')];
    let cur = 0;
    const go = idx => {
      cur = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === cur));
      dots.forEach((d, i) => d.classList.toggle('active', i === cur));
    };
    dots.forEach(d => d.addEventListener('click', () => go(Number(d.dataset.dot))));
    let iv = setInterval(() => { if (!document.hidden) go(cur + 1); }, 5000);
    banner.addEventListener('mouseenter', () => clearInterval(iv));
    banner.addEventListener('mouseleave', () => { clearInterval(iv); iv = setInterval(() => { if (!document.hidden) go(cur + 1); }, 5000); });
  }

  function buildExploreBandsHtml(tiles) {
    const sizeSet = new Set();
    const finishSet = new Set();
    const appSet = new Set();

    tiles.forEach(t => {
      (t.sizes || []).forEach(sz => sizeSet.add(sz.replace(/\s*[xX]\s*/g, 'x')));
      (t.finishes || []).forEach(f => finishSet.add(f.charAt(0).toUpperCase() + f.slice(1).toLowerCase()));
      (t.applications || []).forEach(a => appSet.add(a));
    });

    const preferredSizes = ['600x600', '600x1200', '798x1598', '400x400', '198x198', '1200x1800', '1200x2400'].filter(s => sizeSet.has(s)).slice(0, 6);
    const finishMeta = [
      { key: 'Matt', img: '/assets/images/products/tiles/tile-grey-granite-finish.webp' },
      { key: 'Polished', img: '/assets/images/shop/optimized/white-and-gold-marble-look-tiles.webp' }
    ].filter(f => finishSet.has(f.key));

    const spaceMeta = [
      { key: 'Livingroom', label: 'Living Room', img: '/assets/images/shop/optimized/showroom-interior.webp' },
      { key: 'Bathroom', label: 'Bathroom', img: '/assets/images/shop/optimized/luxury-bathroom-display-768.webp' },
      { key: 'Kitchen', label: 'Kitchen', img: '/assets/images/shop/optimized/kitchen-tiles-display-768.webp' },
      { key: 'Outdoor', label: 'Outdoor', img: '/assets/images/shop/optimized/bookmatched-marble-look-panels.webp' }
    ].filter(sp => appSet.has(sp.key));

    return `
      <section class="tiles-explore-bands" aria-label="Explore Tiles by Size, Finish and Space">
        <div class="tiles-explore-card">
          <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6H3M21 12H3M21 18H3"/></svg> Explore by Tile Size</h3>
          <div class="tiles-size-pills">
            ${preferredSizes.map(sz => `<button type="button" class="tiles-size-pill" data-explore-size="${esc(sz)}">${esc(sz.replace('x', ' × '))} mm</button>`).join('')}
          </div>
        </div>
        <div class="tiles-explore-card">
          <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h18"/></svg> Explore by Finish</h3>
          <div class="tiles-visual-pills">
            ${finishMeta.map(f => `<button type="button" class="tiles-visual-pill" data-explore-finish="${esc(f.key)}"><img src="${f.img}" alt="${esc(f.key)}" loading="lazy"><span>${esc(f.key)}</span></button>`).join('')}
          </div>
        </div>
        <div class="tiles-explore-card">
          <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg> Explore by Space</h3>
          <div class="tiles-visual-pills">
            ${spaceMeta.map(sp => `<button type="button" class="tiles-visual-pill" data-explore-space="${esc(sp.key)}"><img src="${sp.img}" alt="${esc(sp.label)}" loading="lazy"><span>${esc(sp.label)}</span></button>`).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function initTilesShowcase(mountEl, allProducts) {
    if (!mountEl) return;
    const tiles = allProducts.filter(p => !p.catalogueHidden && (p.category === 'Tiles & Wall Tiles' || p.simpoloType === 'tiles'));

    // Build genuine subcategories
    const subCounts = new Map();
    const subThumb = new Map();
    tiles.forEach(t => {
      const sub = t.subcategory || 'Wall & Floor Tiles';
      subCounts.set(sub, (subCounts.get(sub) || 0) + 1);
      if (!subThumb.has(sub) && t.image) subThumb.set(sub, normUrl(t.thumbnail || t.image));
    });

    const catEntries = [
      { key: 'all', label: 'All Tiles', count: tiles.length, thumb: '/assets/images/categories/cat-tiles.webp' },
      ...[...subCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([label, count]) => ({ key: label, label, count, thumb: subThumb.get(label) || '/assets/images/categories/cat-tiles.webp' }))
    ];

    const state = {
      sub: 'all',
      brand: 'all',
      size: '',
      finish: '',
      color: '',
      space: '',
      price: '',
      sort: 'featured',
      query: '',
      view: 'grid',
      limit: 20
    };

    // Extract filter options from genuine tile records
    const brands = [...new Set(tiles.map(t => t.brand).filter(Boolean))].sort();
    const sizes = [...new Set(tiles.flatMap(t => (t.sizes || []).map(s => s.replace(/\s*[xX]\s*/g, 'x'))))].sort();
    const finishes = [...new Set(tiles.flatMap(t => (t.finishes || []).map(f => f.charAt(0).toUpperCase() + f.slice(1).toLowerCase())))].sort();
    const colors = [...new Set(tiles.flatMap(t => t.colors || []))].sort();
    const spaces = [...new Set(tiles.flatMap(t => t.applications || []))].sort();

    mountEl.innerHTML = `
      ${buildHeroHtml()}
      <nav class="tiles-breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a> &rsaquo; <a href="/products.html">All Products</a> &rsaquo; <span>Tiles Collection</span>
      </nav>
      <div class="tiles-showcase-shell" id="tilesShowcaseBrowse">
        <aside class="tiles-panel-card tiles-cat-sidebar" aria-label="Tiles Categories">
          <div class="tiles-panel-head">
            <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg> Tiles Categories</h2>
          </div>
          <div class="tiles-cat-list" id="tilesCatList">
            ${catEntries.map(c => `
              <button type="button" class="tiles-cat-item${c.key === 'all' ? ' active' : ''}" data-tile-sub="${esc(c.key)}">
                <img src="${esc(c.thumb)}" alt="" width="40" height="40" loading="lazy">
                <span class="tiles-cat-label">${esc(c.label)}</span>
                <span class="tiles-cat-count">${c.count}</span>
              </button>
            `).join('')}
          </div>
        </aside>

        <section aria-label="Tiles Product Grid">
          <div class="tiles-main-header">
            <div class="tiles-main-title-wrap">
              <h1>Tiles Collection</h1>
              <span class="tiles-count-text" id="tilesGridCount">(${tiles.length} Products)</span>
            </div>
            <div class="tiles-toolbar-controls">
              <label style="font-size:0.82rem;font-weight:700;color:#475569;">Sort By:
                <select id="tilesSortSelect" class="tiles-filter-select" style="margin-left:4px;">
                  <option value="featured">Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </label>
              <div class="tiles-view-toggle" role="group" aria-label="Layout toggle">
                <button type="button" class="tiles-view-btn active" data-tview="grid" aria-label="Grid view" title="Grid View">
                  <svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg>
                </button>
                <button type="button" class="tiles-view-btn" data-tview="list" aria-label="List view" title="List View">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>
                </button>
              </div>
            </div>
          </div>

          <div class="tiles-filter-bar mobile-collapsed" id="tilesFilterBar">
            <input type="search" id="tilesSearchInput" class="tiles-search-inline" placeholder="Search tiles by name, code or size...">
            <button type="button" class="tiles-mobile-filter-trigger" id="tilesMobileFilterBtn">Filters &#9662;</button>
            <select id="fBrand" class="tiles-filter-select" aria-label="Filter by Brand">
              <option value="all">Brand (All)</option>
              ${brands.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}
            </select>
            <select id="fSize" class="tiles-filter-select" aria-label="Filter by Size">
              <option value="">Size (All)</option>
              ${sizes.slice(0, 20).map(s => `<option value="${esc(s)}">${esc(s)} mm</option>`).join('')}
            </select>
            <select id="fFinish" class="tiles-filter-select" aria-label="Filter by Finish">
              <option value="">Finish (All)</option>
              ${finishes.map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('')}
            </select>
            <select id="fColor" class="tiles-filter-select" aria-label="Filter by Colour">
              <option value="">Colour (All)</option>
              ${colors.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
            </select>
            <select id="fSpace" class="tiles-filter-select" aria-label="Filter by Application">
              <option value="">Application (All)</option>
              ${spaces.map(sp => `<option value="${esc(sp)}">${esc(sp)}</option>`).join('')}
            </select>
            <select id="fPrice" class="tiles-filter-select" aria-label="Filter by Price">
              <option value="">Price (All)</option>
              <option value="0-75">Under ₹75</option>
              <option value="75-120">₹75 – ₹120</option>
              <option value="120-99999">₹120 &amp; Above</option>
            </select>
            <button type="button" class="tiles-clear-btn" id="tilesClearBtn">Clear All</button>
          </div>

          <div class="tiles-products-grid" id="tilesRedesignedGrid"></div>
          <div style="text-align:center;margin-top:20px;" id="tilesLoadMoreWrap">
            <button type="button" id="tilesLoadMoreBtn" class="tiles-hero-cta" style="margin:0 auto;">Load More Tiles</button>
          </div>
        </section>

        <aside class="tiles-panel-card tiles-brands-aside" aria-label="Top Tile Brands">
          <div class="tiles-panel-head">
            <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/></svg> Top Tile Brands</h3>
          </div>
          <div class="tiles-brands-list">
            <button type="button" class="tiles-brand-tile" data-quick-brand="Simpolo">
              <img src="/assets/images/brands/featured-simpolo.webp" alt="Simpolo Tiles & Bathware" width="120" height="44" loading="lazy">
              <span>${tiles.filter(t => t.brand === 'Simpolo').length} Models</span>
            </button>
            <button type="button" class="tiles-brand-tile" data-quick-brand="all">
              <strong style="color:#061A2B;font-size:0.86rem;">View All Brands</strong>
              <span>${tiles.length} Tiles Total</span>
            </button>
          </div>
        </aside>
      </div>
      ${buildExploreBandsHtml(tiles)}
    `;

    wireHeroSlider(mountEl);

    const gridEl = mountEl.querySelector('#tilesRedesignedGrid');
    const countEl = mountEl.querySelector('#tilesGridCount');
    const loadWrap = mountEl.querySelector('#tilesLoadMoreWrap');
    const loadBtn = mountEl.querySelector('#tilesLoadMoreBtn');
    if (typeof initProductCardControls === 'function') initProductCardControls(gridEl);

    function applyAndRender() {
      const q = state.query.trim().toLowerCase();
      let list = tiles.filter(item => {
        if (state.sub !== 'all' && (item.subcategory || 'Wall & Floor Tiles') !== state.sub) return false;
        if (state.brand !== 'all' && item.brand !== state.brand) return false;
        if (state.size && !(item.sizes || []).some(s => s.replace(/\s*[xX]\s*/g, 'x') === state.size)) return false;
        if (state.finish && !(item.finishes || []).some(f => f.toLowerCase() === state.finish.toLowerCase())) return false;
        if (state.color && !(item.colors || []).includes(state.color)) return false;
        if (state.space && !(item.applications || []).includes(state.space)) return false;
        if (state.price) {
          const [minP, maxP] = state.price.split('-').map(Number);
          if (item.price == null || item.price < minP || item.price > maxP) return false;
        }
        if (q) {
          const hay = `${item.name} ${item.modelCode || ''} ${item.collection || ''} ${item.brand || ''} ${(item.sizes || []).join(' ')}`.toLowerCase();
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
        : `<div style="grid-column:1/-1;background:#fff;padding:32px;border-radius:12px;text-align:center;color:#475569;"><strong>No tiles match the selected filters.</strong><br><button type="button" class="tiles-clear-btn" onclick="document.getElementById('tilesClearBtn')?.click()">Reset Filters</button></div>`;
      window.SahuSmartExp?.syncSavedButtons();

      const hasMore = slice.length < list.length;
      loadWrap.style.display = hasMore ? 'block' : 'none';
      if (hasMore) loadBtn.textContent = `Load More Tiles (${slice.length} of ${list.length})`;
    }

    mountEl.querySelectorAll('[data-tile-sub]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.sub = btn.dataset.tileSub;
        state.limit = 20;
        mountEl.querySelectorAll('[data-tile-sub]').forEach(b => b.classList.toggle('active', b === btn));
        applyAndRender();
      });
    });

    mountEl.querySelectorAll('[data-quick-brand]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.brand = btn.dataset.quickBrand;
        mountEl.querySelector('#fBrand').value = state.brand;
        state.limit = 20;
        mountEl.querySelectorAll('[data-quick-brand]').forEach(b => b.classList.toggle('active', b === btn));
        applyAndRender();
      });
    });

    const filterBar = mountEl.querySelector('#tilesFilterBar');
    mountEl.querySelector('#tilesMobileFilterBtn').addEventListener('click', () => {
      filterBar.classList.toggle('mobile-collapsed');
    });

    [['#fBrand', 'brand'], ['#fSize', 'size'], ['#fFinish', 'finish'], ['#fColor', 'color'], ['#fSpace', 'space'], ['#fPrice', 'price']].forEach(([sel, key]) => {
      mountEl.querySelector(sel).addEventListener('change', e => {
        state[key] = e.target.value;
        state.limit = 20;
        applyAndRender();
      });
    });

    mountEl.querySelector('#tilesSortSelect').addEventListener('change', e => {
      state.sort = e.target.value;
      applyAndRender();
    });

    mountEl.querySelector('#tilesSearchInput').addEventListener('input', e => {
      state.query = e.target.value;
      state.limit = 20;
      applyAndRender();
    });

    mountEl.querySelectorAll('[data-tview]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.tview;
        mountEl.querySelectorAll('[data-tview]').forEach(b => b.classList.toggle('active', b === btn));
        applyAndRender();
      });
    });

    mountEl.querySelector('#tilesClearBtn').addEventListener('click', () => {
      Object.assign(state, { sub: 'all', brand: 'all', size: '', finish: '', color: '', space: '', price: '', sort: 'featured', query: '', limit: 20 });
      mountEl.querySelector('#fBrand').value = 'all';
      ['#fSize', '#fFinish', '#fColor', '#fSpace', '#fPrice'].forEach(s => { mountEl.querySelector(s).value = ''; });
      mountEl.querySelector('#tilesSortSelect').value = 'featured';
      mountEl.querySelector('#tilesSearchInput').value = '';
      mountEl.querySelectorAll('[data-tile-sub]').forEach(b => b.classList.toggle('active', b.dataset.tileSub === 'all'));
      applyAndRender();
    });

    loadBtn.addEventListener('click', () => {
      state.limit += 20;
      applyAndRender();
    });

    mountEl.querySelectorAll('[data-explore-size]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.sub = 'all';
        state.size = btn.dataset.exploreSize;
        state.limit = 20;
        mountEl.querySelector('#fSize').value = state.size;
        mountEl.querySelectorAll('[data-tile-sub]').forEach(b => b.classList.toggle('active', b.dataset.tileSub === 'all'));
        applyAndRender();
        mountEl.querySelector('#tilesShowcaseBrowse')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    mountEl.querySelectorAll('[data-explore-finish]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.sub = 'all';
        state.finish = btn.dataset.exploreFinish;
        state.limit = 20;
        mountEl.querySelector('#fFinish').value = state.finish;
        mountEl.querySelectorAll('[data-tile-sub]').forEach(b => b.classList.toggle('active', b.dataset.tileSub === 'all'));
        applyAndRender();
        mountEl.querySelector('#tilesShowcaseBrowse')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    mountEl.querySelectorAll('[data-explore-space]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.sub = 'all';
        state.space = btn.dataset.exploreSpace;
        state.limit = 20;
        mountEl.querySelector('#fSpace').value = state.space;
        mountEl.querySelectorAll('[data-tile-sub]').forEach(b => b.classList.toggle('active', b.dataset.tileSub === 'all'));
        applyAndRender();
        mountEl.querySelector('#tilesShowcaseBrowse')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    applyAndRender();
  }

  root.SahuTilesRedesign = { initTilesShowcase };
})(typeof globalThis !== 'undefined' ? globalThis : this);
