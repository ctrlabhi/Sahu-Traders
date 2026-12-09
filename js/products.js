/**
 * SAHU TRADERS - DYNAMIC PRODUCT CATALOG SCRIPT (EXPANDED 260+ ITEMS)
 * Centralized data source: data/products.json
 * Features:
 * - Dynamic subcategory filter pills per material category
 * - Progressive batch loading (24 items/batch) with "Load More Materials"
 * - Sorting: Featured, Price Low-High, Price High-Low, Name A-Z
 * - Instant responsive search & query param sync
 * - Interactive quantity steppers with live subtotal estimation
 * - Seamless integration with Enquiry Cart (CartManager)
 */

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('productsGrid');
  const filterBtns = document.querySelectorAll('.category-filter-btn');
  const statusEl = document.getElementById('catalogStatus');
  const searchInput = document.getElementById('catalogSearchInput');
  const dynamicSubfilters = document.getElementById('dynamicSubfilters');
  const subfilterTitle = document.getElementById('subfilterTitle');
  const subfilterHint = document.getElementById('subfilterHint');
  const subfilterPillsContainer = document.getElementById('subfilterPillsContainer');
  const sortSelect = document.getElementById('catalogSortSelect');
  const loadMoreContainer = document.getElementById('loadMoreContainer');
  const btnLoadMore = document.getElementById('btnLoadMore');
  const loadMoreCounter = document.getElementById('loadMoreCounter');
  const showroomPreviews = document.getElementById('showroom-previews');
  const showroomCollections = [...document.querySelectorAll('#showroom-previews [data-showroom-category]')];
  const viewTabs = document.getElementById('catalogViewTabs');
  const productsTab = document.getElementById('catalogProductsTab');
  const photosTab = document.getElementById('catalogPhotosTab');
  const productsPanel = document.getElementById('catalogProductsPanel');
  const isSimpoloProduct = item => item.brand?.toLowerCase() === 'simpolo';

  const ITEMS_PER_PAGE = 24;
  let visibleLimit = ITEMS_PER_PAGE;

  let products = [];
  try {
    products = (await loadGlobalCatalog()).filter(item => !item.catalogueHidden);
  } catch (err) {
    const mode = document.documentElement.dataset.catalogMode;
    const mountMap = {
      tiles: 'tilesShowcaseMount',
      cement: 'cementShowcaseMount',
      sand: 'sandShowcaseMount',
      aggregate: 'sandShowcaseMount',
      bricks: 'bricksShowcaseMount',
      steel: 'steelShowcaseMount',
      plumbing: 'plumbShowcaseMount'
    };
    const activeMount = mode ? document.getElementById(mountMap[mode]) : null;
    if (activeMount) {
      activeMount.hidden = false;
      activeMount.innerHTML = `
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:32px 20px;text-align:center;max-width:520px;margin:24px auto;">
          <h2 style="margin:0 0 8px;color:#061a2b;font-size:1.15rem;">Unable to load catalogue products</h2>
          <p style="margin:0 0 16px;color:#64748b;font-size:0.9rem;">Please check your internet connection and try again.</p>
          <button type="button" onclick="location.reload()" style="background:#ff7900;color:#fff;border:none;border-radius:8px;padding:10px 20px;font-weight:700;cursor:pointer;">Retry</button>
        </div>`;
    } else if (statusEl) {
      statusEl.textContent = 'Unable to load catalogue materials. Please refresh to retry.';
    }
    return;
  }
  window.SahuSmartSearch?.loadAliases();
  const shortlist = new URLSearchParams(location.search).get('shortlist');
  const shortlistIds = (shortlist || '').split(',').map(s => s.trim()).filter(Boolean);
  const didYouMeanBar = document.getElementById('didYouMeanBar');
  const activeFilterChips = document.getElementById('activeFilterChips');
  const discoverSection = document.getElementById('discoverSection');
  const discoverGrid = document.getElementById('discoverGrid');
  const btnExploreMore = document.getElementById('btnExploreMoreDesigns');
  const seenDiscoverIds = new Set();

  document.getElementById('btnOpenFinder')?.addEventListener('click', () => window.SahuSmartExp?.openProductFinder(products));
  document.getElementById('btnOpenShortlist')?.addEventListener('click', () => window.SahuSmartExp?.openShortlistModal(products));
  window.SahuSmartExp?.renderRecentlyViewedSection('recentlyViewedSection', products);

  function renderDiscovery() {
    if (!discoverSection || !discoverGrid) return;
    const pool = products.filter(p => !seenDiscoverIds.has(p.id));
    if (pool.length < 4) seenDiscoverIds.clear();
    const source = products.filter(p => !seenDiscoverIds.has(p.id));
    const picks = [];
    for (let i = 0; i < 4 && source.length > 0; i++) {
      const idx = Math.floor(Math.random() * source.length);
      const item = source.splice(idx, 1)[0];
      seenDiscoverIds.add(item.id);
      picks.push(item);
    }
    if (!picks.length) return;
    discoverSection.hidden = false;
    discoverGrid.innerHTML = picks.map(renderProductCard).join('');
    initProductCardControls(discoverGrid);
    window.SahuSmartExp?.syncSavedButtons();
  }
  btnExploreMore?.addEventListener('click', renderDiscovery);
  renderDiscovery();
  const cementFilters = document.getElementById('cementFilters');
  const simpoloFilters = document.getElementById('simpoloFilters');
  const simpoloShowcaseBanner = document.getElementById('simpoloShowcaseBanner');
  const cementFacets = {
    brand: { label: 'Brand', values: item => item.brandStatus === 'confirmed' ? [item.brand] : [] },
    grade: { label: 'Grade', values: item => item.cement?.grade ? [item.cement.grade] : [], format: value => `${value} Grade` },
    weight: { label: 'Bag weight', values: item => (item.cement?.packWeights || []).map(String), format: value => `${value} kg` },
    pricing: {
      label: 'Pricing',
      values: item => {
        if (!item.cement) return [];
        return item.price == null ? ['on-request'] : ['estimated', `price:${item.price}`];
      },
      format: value => {
        if (value === 'estimated') return 'Any indicative price';
        if (value.startsWith('price:')) return `₹${Number(value.slice(6)).toLocaleString('en-IN')} per bag`;
        return 'Contact for price';
      }
    }
  };
  const simpoloFacets = {
    collection: { label: 'Collection', values: item => item.collection ? [item.collection] : [] },
    size: { label: 'Size', values: item => Array.isArray(item.sizes) ? item.sizes : [] },
    finish: { label: 'Finish', values: item => Array.isArray(item.finishes) ? item.finishes : [] },
    color: { label: 'Color', values: item => Array.isArray(item.colors) ? item.colors : [] },
    application: { label: 'Application', values: item => Array.isArray(item.applications) ? item.applications : [] },
    pricing: {
      label: 'Pricing',
      values: item => item.price == null ? ['contact'] : ['indicative'],
      format: value => value === 'indicative' ? 'Indicative Price' : 'Contact for Price'
    }
  };
  const cementTypes = [
    ['all', 'All Cement'], ['OPC Cement', 'OPC'], ['PPC Cement', 'PPC'], ['PSC Cement', 'PSC'],
    ['Composite Cement', 'PCC'], ['premium', 'Premium'], ['White Cement', 'White Cement'],
    ['Specialty Cement', 'Specialized']
  ];

  function readCementFacets(params) {
    return Object.fromEntries(Object.entries(cementFacets).filter(([key]) => key !== 'brand')
      .map(([key, facet]) => {
        const requested = params.get(key);
        const known = requested && products.some(item => item.cement && facet.values(item).includes(requested));
        return [key, known ? requested : ''];
      }));
  }

  function readSimpoloFacets(params) {
    return Object.fromEntries(Object.entries(simpoloFacets)
      .map(([key, facet]) => {
        const requested = params.get(`sp_${key}`);
        const known = requested && products.some(item => isSimpoloProduct(item) && facet.values(item).includes(requested));
        return [key, known ? requested : ''];
      }));
  }

  function readBrand(params) {
    const requested = params.get('brand')?.trim().toLowerCase();
    return products.find(item => item.brandStatus === 'confirmed' && item.brand?.toLowerCase() === requested)?.brand || '';
  }

  function matchesBrand(item) {
    return !activeBrand || (item.brandStatus === 'confirmed' && item.brand === activeBrand);
  }

  // Update category count badges dynamically
  updateCategoryBadges();

  // Parse URL query parameters
  const urlParams = new URLSearchParams(window.location.search);
  let activeCategory = urlParams.get('category') || 'all';
  let activeSubfilter = urlParams.get('sub') || 'all';
  let activeSimpoloType = urlParams.get('stype') || 'all';
  let activeBrand = readBrand(urlParams);
  let activeCementFacets = readCementFacets(urlParams);
  let activeSimpoloFacets = readSimpoloFacets(urlParams);
  let currentSort = urlParams.get('sort') || 'featured';
  sortSelect.value = currentSort;
  currentSort = sortSelect.value || 'featured';
  sortSelect.value = currentSort;
  const searchQuery = urlParams.get('search') || '';
  let selectedView = productsTab;

  function selectView(tab) {
    const showPhotos = tab === photosTab;
    selectedView = tab;
    productsPanel.hidden = showPhotos;
    showroomPreviews.hidden = !showPhotos;
    productsTab.setAttribute('aria-selected', String(!showPhotos));
    photosTab.setAttribute('aria-selected', String(showPhotos));
    productsTab.tabIndex = showPhotos ? -1 : 0;
    photosTab.tabIndex = showPhotos ? 0 : -1;
  }

  viewTabs.addEventListener('click', event => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) selectView(tab);
  });

  viewTabs.addEventListener('keydown', event => {
    const tab = {
      ArrowLeft: selectedView === productsTab ? photosTab : productsTab,
      ArrowRight: selectedView === productsTab ? photosTab : productsTab,
      Home: productsTab,
      End: photosTab
    }[event.key];
    if (!tab) return;
    event.preventDefault();
    selectView(tab);
    tab.focus();
  });

  if (searchQuery && searchInput) {
    searchInput.value = searchQuery;
  }

  function updateCategoryBadges() {
    const counts = { all: products.length, simpolo: 0 };
    products.forEach(p => {
      const c = p.categorySlug || p.category;
      counts[c] = (counts[c] || 0) + 1;
      if (isSimpoloProduct(p)) {
        counts.simpolo++;
      }
    });

    const setBadge = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val || 0;
    };

    setBadge('countAll', counts.all);
    setBadge('countSimpolo', counts.simpolo);
    setBadge('countTiles', counts.tiles);
    setBadge('countCement', counts.cement);
    setBadge('countSand', counts.sand);
    setBadge('countAggregate', counts.aggregate);
    setBadge('countBricks', counts.bricks);
    setBadge('countSteel', counts.steel);
    setBadge('countPlumbing', counts.plumbing);
    setBadge('countElectrical', counts.electrical);
  }

  function updateActiveCategoryNav() {
    filterBtns.forEach(btn => {
      if (btn.dataset.category === activeCategory) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    renderSubcategoryPills();
  }

  function renderSubcategoryPills() {
    if (!dynamicSubfilters || !subfilterPillsContainer) return;
    if (activeCategory === 'cement' || activeCategory === 'simpolo') return;

    if (activeCategory === 'all') {
      dynamicSubfilters.classList.remove('active');
      return;
    }

    // Get all products in the active category
    let catProducts = products.filter(p => p.categorySlug === activeCategory);
    let label = 'Category Subfilters';
    const catBtn = Array.from(filterBtns).find(b => b.dataset.category === activeCategory);
    if (catBtn) {
      label = `${catBtn.querySelector('span')?.textContent || activeCategory} Subcategories`;
    }

    // Group counts by subcategory
    const subMap = {};
    catProducts = catProducts.filter(matchesBrand);
    catProducts.forEach(p => {
      const sub = p.subcategory || 'General';
      subMap[sub] = (subMap[sub] || 0) + 1;
    });

    const subList = Object.keys(subMap).sort();
    if (subList.length <= 1) {
      dynamicSubfilters.classList.remove('active');
      return;
    }

    subfilterTitle.textContent = label;
    subfilterHint.textContent = `${subList.length} subcategories available`;

    let pillsHtml = `
      <button type="button" class="subfilter-pill ${activeSubfilter === 'all' ? 'active' : ''}" data-sub="all">
        All Materials <span class="pill-count">${catProducts.length}</span>
      </button>
    `;

    subList.forEach(sub => {
      const isActive = activeSubfilter === sub;
      pillsHtml += `
        <button type="button" class="subfilter-pill ${isActive ? 'active' : ''}" data-sub="${escapeHtml(sub)}">
          ${escapeHtml(sub)} <span class="pill-count">${subMap[sub]}</span>
        </button>
      `;
    });

    subfilterPillsContainer.innerHTML = pillsHtml;
    dynamicSubfilters.classList.add('active');

    // Attach pill events
    subfilterPillsContainer.querySelectorAll('.subfilter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        subfilterPillsContainer.querySelectorAll('.subfilter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeSubfilter = pill.dataset.sub;
        visibleLimit = ITEMS_PER_PAGE;
        syncUrlWithState();
        renderProducts();
      });
    });
  }

  function matchesCementType(item, type = activeSubfilter) {
    if (type === 'all') return true;
    if (type === 'premium') return Boolean(item.cement?.premium);
    return item.subcategory === type || Boolean(item.cement?.typeFilters?.includes(type));
  }

  function cementFacetValue(key) {
    return key === 'brand' ? activeBrand : activeCementFacets[key];
  }

  function matchesCementFacets(item, except) {
    return Object.entries(cementFacets).every(([key, facet]) => {
      const value = cementFacetValue(key);
      return key === except || !value || facet.values(item).includes(value);
    });
  }

  function renderCementFilters() {
    cementFilters.hidden = activeCategory !== 'cement';
    dynamicSubfilters.classList.toggle('cement-subfilters-active', !cementFilters.hidden);
    if (cementFilters.hidden) return;
    const group = products.filter(item => item.categorySlug === 'cement' && matchesSearch(item));
    const matches = group.filter(item => matchesCementFacets(item));
    const previousFocus = document.activeElement;
    const focusedType = subfilterPillsContainer.contains(previousFocus) && previousFocus.dataset.sub;
    const focusedFacet = cementFilters.contains(previousFocus) && previousFocus.dataset.cementFacet;
    const choices = new Map(cementTypes);
    group.forEach(item => {
      if (!item.cement && item.subcategory) choices.set(item.subcategory, item.subcategory);
    });
    subfilterTitle.textContent = 'Cement type';
    subfilterHint.textContent = '';
    subfilterPillsContainer.innerHTML = [...choices].map(([value, label]) => {
      const count = matches.filter(item => matchesCementType(item, value)).length;
      const selected = value === activeSubfilter;
      if (!count && !selected && value !== 'all') return '';
      return `<button type="button" class="subfilter-pill${selected ? ' active' : ''}"
        data-sub="${escapeHtml(value)}" aria-pressed="${selected}">${escapeHtml(label)}
        <span class="pill-count">${count}</span></button>`;
    }).join('');
    const advancedWasOpen = cementFilters.querySelector('details')?.open;
    const activeAdvancedCount = Object.values(activeCementFacets).filter(Boolean).length;
    const [brandField, ...advancedFields] = Object.entries(cementFacets).map(([key, facet]) => {
      const selected = cementFacetValue(key);
      const counts = new Map();
      for (const item of group) {
        if (!matchesCementType(item) || !matchesCementFacets(item, key)) continue;
        for (const value of facet.values(item)) counts.set(value, (counts.get(value) || 0) + 1);
      }
      if (selected && !counts.has(selected)) counts.set(selected, 0);
      if (!counts.size) return '';
      const options = [...counts].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
      return `<label class="cement-filter-field">${facet.label}
        <select data-cement-facet="${key}"><option value="">Any ${facet.label.toLowerCase()}</option>
        ${options.map(([value, count]) => `<option value="${escapeHtml(value)}"${value === selected ? ' selected' : ''}>
          ${escapeHtml(facet.format ? facet.format(value) : value)} (${count})</option>`).join('')}
        </select></label>`;
    });
    const advancedMarkup = advancedFields.join('');
    cementFilters.innerHTML = `${brandField}${advancedMarkup ? `
      <details class="cement-advanced-filters"${advancedWasOpen || activeAdvancedCount ? ' open' : ''}>
        <summary>More filters${activeAdvancedCount ? ` (${activeAdvancedCount})` : ''}</summary>
        <div class="cement-advanced-fields">${advancedMarkup}</div>
      </details>` : ''}`;
    dynamicSubfilters.classList.add('active');
    if (focusedType) subfilterPillsContainer.querySelector(`[data-sub="${CSS.escape(focusedType)}"]`)?.focus();
    if (focusedFacet) cementFilters.querySelector(`[data-cement-facet="${CSS.escape(focusedFacet)}"]`)?.focus();
  }

  function applyCementFilters() {
    visibleLimit = ITEMS_PER_PAGE;
    syncUrlWithState();
    renderProducts();
  }

  function matchesSimpoloType(item, type = activeSimpoloType) {
    if (type === 'all') return true;
    return (item.simpoloType || 'tiles') === type;
  }

  function matchesSimpoloFacets(item, except) {
    return Object.entries(simpoloFacets).every(([key, facet]) => {
      const value = activeSimpoloFacets[key];
      return key === except || !value || facet.values(item).includes(value);
    });
  }

  function renderSimpoloFilters() {
    if (!simpoloFilters || !simpoloShowcaseBanner) return;
    const isSimpolo = activeCategory === 'simpolo';
    simpoloFilters.hidden = !isSimpolo;
    simpoloShowcaseBanner.hidden = !isSimpolo;
    dynamicSubfilters.classList.toggle('simpolo-subfilters-active', isSimpolo);
    if (!isSimpolo) return;

    const group = products.filter(item => isSimpoloProduct(item) && matchesSearch(item));
    const matches = group.filter(item => matchesSimpoloFacets(item));
    const tilesTotal = group.filter(item => (item.simpoloType || 'tiles') === 'tiles').length;
    const bathTotal = group.filter(item => item.simpoloType === 'bathware').length;
    const hasActiveSimpolo = activeSimpoloType !== 'all' || Object.values(activeSimpoloFacets).some(Boolean);

    simpoloShowcaseBanner.innerHTML = `
      <div class="simpolo-banner-inner">
        <div class="simpolo-banner-brand">
          <img src="/assets/images/brands/simpolo-logo.webp" alt="Simpolo Ceramics" class="simpolo-official-logo" width="120" height="76">
          <div>
            <h2 class="simpolo-banner-title">Simpolo Tiles &amp; Bathware</h2>
            <p class="simpolo-banner-sub">${tilesTotal.toLocaleString('en-IN')} Tiles &middot; ${bathTotal.toLocaleString('en-IN')} Bathware models verified from official Simpolo specifications.</p>
          </div>
        </div>
        ${hasActiveSimpolo ? `<button type="button" class="btn-simpolo-reset" id="btnSimpoloReset">Reset Filters</button>` : ''}
      </div>
    `;

    const typeChoices = [
      ['all', 'All Simpolo'],
      ['tiles', 'Simpolo Tiles'],
      ['bathware', 'Simpolo Bathware']
    ];
    subfilterTitle.textContent = 'Simpolo Product Range';
    subfilterHint.textContent = 'Filter by Tiles or Bathware, collection, size, finish, color & application.';
    subfilterPillsContainer.innerHTML = typeChoices.map(([value, label]) => {
      const count = matches.filter(item => matchesSimpoloType(item, value)).length;
      const selected = value === activeSimpoloType;
      return `<button type="button" class="subfilter-pill${selected ? ' active' : ''}" data-stype="${value}" aria-pressed="${selected}">${escapeHtml(label)} <span class="pill-count">${count}</span></button>`;
    }).join('');

    simpoloFilters.innerHTML = Object.entries(simpoloFacets).map(([key, facet]) => {
      const selected = activeSimpoloFacets[key] || '';
      const counts = new Map();
      for (const item of group) {
        if (!matchesSimpoloType(item) || !matchesSimpoloFacets(item, key)) continue;
        for (const value of facet.values(item)) counts.set(value, (counts.get(value) || 0) + 1);
      }
      if (selected && !counts.has(selected)) counts.set(selected, 0);
      if (!counts.size) return '';
      const options = [...counts].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
      return `<label class="cement-filter-field">${facet.label}
        <select data-simpolo-facet="${key}"><option value="">Any ${facet.label.toLowerCase()}</option>
        ${options.map(([value, count]) => `<option value="${escapeHtml(value)}"${value === selected ? ' selected' : ''}>${escapeHtml(facet.format ? facet.format(value) : value)} (${count})</option>`).join('')}
        </select></label>`;
    }).join('');
    dynamicSubfilters.classList.add('active');
  }

  function applySimpoloFilters() {
    visibleLimit = ITEMS_PER_PAGE;
    syncUrlWithState();
    renderProducts();
  }

  subfilterPillsContainer.addEventListener('click', event => {
    const stypePill = event.target.closest('[data-stype]');
    if (activeCategory === 'simpolo' && stypePill) {
      activeSimpoloType = stypePill.dataset.stype;
      applySimpoloFilters();
      return;
    }
    const pill = event.target.closest('[data-sub]');
    if (activeCategory !== 'cement' || !pill) return;
    activeSubfilter = pill.dataset.sub;
    applyCementFilters();
  });

  cementFilters.addEventListener('change', event => {
    const { cementFacet } = event.target.dataset;
    if (!cementFacet) return;
    if (cementFacet === 'brand') activeBrand = event.target.value;
    else activeCementFacets[cementFacet] = event.target.value;
    applyCementFilters();
  });

  if (simpoloFilters) {
    simpoloFilters.addEventListener('change', event => {
      const { simpoloFacet } = event.target.dataset;
      if (!simpoloFacet) return;
      activeSimpoloFacets[simpoloFacet] = event.target.value;
      applySimpoloFilters();
    });
  }

  if (simpoloShowcaseBanner) {
    simpoloShowcaseBanner.addEventListener('click', event => {
      if (!event.target.closest('#btnSimpoloReset')) return;
      activeSimpoloType = 'all';
      activeSimpoloFacets = readSimpoloFacets(new URLSearchParams());
      applySimpoloFilters();
    });
  }

  // URL Synchronization and History State Management
  function syncUrlWithState() {
    const params = new URLSearchParams();
    if (shortlistIds.length) params.set('shortlist', shortlist);
    if (activeCategory && activeCategory !== 'all') {
      params.set('category', activeCategory);
    }
    if (activeSubfilter && activeSubfilter !== 'all') {
      params.set('sub', activeSubfilter);
    }
    if (activeBrand) {
      params.set('brand', activeBrand);
    }
    if (activeCategory === 'cement') {
      for (const [key, value] of Object.entries(activeCementFacets)) {
        if (value) params.set(key, value);
      }
    }
    if (activeCategory === 'simpolo') {
      if (activeSimpoloType && activeSimpoloType !== 'all') params.set('stype', activeSimpoloType);
      for (const [key, value] of Object.entries(activeSimpoloFacets)) {
        if (value) params.set(`sp_${key}`, value);
      }
    }
    const currentSearch = searchInput ? searchInput.value.trim() : '';
    if (currentSearch) {
      params.set('search', currentSearch);
    }
    if (currentSort && currentSort !== 'featured') {
      params.set('sort', currentSort);
    }
    const newQuery = params.toString();
    const newUrl = '/products' + (newQuery ? `?${newQuery}` : '') + location.hash;
    if (newUrl !== location.pathname + location.search + location.hash) {
      history.pushState(null, '', newUrl);
    }

    updatePrimaryNavigation(activeCategory);
    updatePageHeaderTitle();
  }

  function updatePageHeaderTitle() {
    const categoryButton = [...filterBtns].find(button => button.dataset.category === activeCategory);
    updatePageCanonical(categoryButton && activeCategory !== 'all'
      ? `/products?category=${encodeURIComponent(activeCategory)}`
      : '/products');
    const sectionTitleEl = document.querySelector('.section-title');
    if (sectionTitleEl) {
      if (activeCategory === 'simpolo') {
        sectionTitleEl.textContent = 'Simpolo Tiles & Bathware Collection';
        document.title = 'Simpolo Tiles & Bathware Collection | Sahu Traders';
      } else if (activeCategory === 'cement') {
        sectionTitleEl.textContent = 'Cement Catalogue';
        document.title = 'Cement Catalogue | Sahu Traders';
      } else if (activeCategory !== 'all') {
        const catName = categoryButton?.querySelector('span')?.textContent || activeCategory;
        sectionTitleEl.textContent = `${catName} Catalogue & Rates`;
        document.title = `${catName} | Sahu Traders - Kothia, Samastipur`;
      } else {
        sectionTitleEl.textContent = 'Product Catalogue & Materials';
        document.title = 'Product Catalogue & Materials | Sahu Traders';
      }
    }
  }

  // Popstate listener for browser Back/Forward navigation
  window.addEventListener('popstate', () => {
    const p = new URLSearchParams(window.location.search);
    activeCategory = p.get('category') || 'all';
    activeSubfilter = p.get('sub') || 'all';
    activeSimpoloType = p.get('stype') || 'all';
    activeBrand = readBrand(p);
    activeCementFacets = readCementFacets(p);
    activeSimpoloFacets = readSimpoloFacets(p);
    currentSort = p.get('sort') || 'featured';
    if (sortSelect) sortSelect.value = currentSort;
    const sq = p.get('search') || '';
    if (searchInput) searchInput.value = sq;
    visibleLimit = ITEMS_PER_PAGE;
    updateActiveCategoryNav();
    updatePrimaryNavigation(activeCategory);
    updatePageHeaderTitle();
    renderProducts();
  });

  // Mobile Filter Drawer Controller
  const filterSidebar = document.getElementById('catalogFilterSidebar');
  const filterBackdrop = document.getElementById('filterBackdrop');
  const btnOpenFilterDrawer = document.getElementById('btnFilterDrawerToggle');
  const btnCloseFilterDrawer = document.getElementById('btnCloseFilterDrawer');
  const btnFilterApply = document.getElementById('btnFilterApply');
  const btnFilterReset = document.getElementById('btnFilterReset');

  const closeFilterDrawer = connectDrawer({
    panel: filterSidebar, opener: btnOpenFilterDrawer, closer: btnCloseFilterDrawer,
    backdrop: filterBackdrop, breakpoint: '(width < 768px)',
    openClass: 'filter-drawer-open', bodyClass: 'filter-drawer-open'
  });
  btnFilterApply.addEventListener('click', () => closeFilterDrawer());

  if (btnFilterReset) {
    btnFilterReset.addEventListener('click', () => {
      activeCategory = 'all';
      activeSubfilter = 'all';
      activeSimpoloType = 'all';
      activeBrand = '';
      activeCementFacets = readCementFacets(new URLSearchParams());
      activeSimpoloFacets = readSimpoloFacets(new URLSearchParams());
      if (searchInput) searchInput.value = '';
      currentSort = 'featured';
      if (sortSelect) sortSelect.value = 'featured';
      visibleLimit = ITEMS_PER_PAGE;
      syncUrlWithState();
      updateActiveCategoryNav();
      renderProducts();
      closeFilterDrawer();
    });
  }

  // Category sidebar clicks
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      activeSubfilter = 'all';
      activeSimpoloType = 'all';
      activeBrand = '';
      activeCementFacets = readCementFacets(new URLSearchParams());
      activeSimpoloFacets = readSimpoloFacets(new URLSearchParams());
      visibleLimit = ITEMS_PER_PAGE;
      syncUrlWithState();
      updateActiveCategoryNav();
      renderProducts();
      closeFilterDrawer();
    });
  });

  // Sort changes
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      visibleLimit = ITEMS_PER_PAGE;
      syncUrlWithState();
      renderProducts();
    });
  }

  // Load More button click
  if (btnLoadMore) {
    btnLoadMore.addEventListener('click', () => {
      visibleLimit += ITEMS_PER_PAGE;
      renderProducts({ append: true });
    });
  }

  // Search input live filter
  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        visibleLimit = ITEMS_PER_PAGE;
        syncUrlWithState();
        renderProducts();
      }, 250);
    });
  }

  initProductCardControls(grid);

  // Initial render with URL and navigation sync
  updateActiveCategoryNav();
  updatePrimaryNavigation(activeCategory);
  updatePageHeaderTitle();
  renderProducts();

  function matchesSearch(item) {
    const query = searchInput?.value.trim();
    if (!query) return true;
    if (window.SahuSmartSearch) {
      const info = window.SahuSmartSearch.expandTokens(query);
      return window.SahuSmartSearch.scoreProduct(item, info) > 0;
    }
    const q = query.toLowerCase();
    return `${item.name} ${item.category} ${item.brand || ''} ${item.collection || ''} ${item.modelCode || ''}`.toLowerCase().includes(q);
  }

  function renderActiveFilterChips() {
    if (!activeFilterChips) return;
    const chips = [];
    if (activeCategory && activeCategory !== 'all') chips.push({ label: `Category: ${activeCategory}`, clear: () => { activeCategory = 'all'; activeSubfilter = 'all'; } });
    if (activeBrand) chips.push({ label: `Brand: ${activeBrand}`, clear: () => { activeBrand = ''; } });
    if (activeCategory === 'simpolo' && activeSimpoloType !== 'all') chips.push({ label: `Type: ${activeSimpoloType}`, clear: () => { activeSimpoloType = 'all'; } });
    if (activeCategory === 'simpolo') {
      Object.entries(activeSimpoloFacets).forEach(([k, v]) => {
        if (v) chips.push({ label: `${k}: ${v}`, clear: () => { activeSimpoloFacets[k] = ''; } });
      });
    }
    if (searchInput?.value.trim()) {
      chips.push({ label: `Search: "${searchInput.value.trim()}"`, clear: () => { searchInput.value = ''; } });
    }
    if (!chips.length) {
      activeFilterChips.hidden = true;
      activeFilterChips.innerHTML = '';
      return;
    }
    activeFilterChips.hidden = false;
    activeFilterChips.innerHTML = chips.map((c, idx) => `<span class="active-chip">${escapeHtml(c.label)} <button type="button" data-rm-chip="${idx}" aria-label="Remove filter">✕</button></span>`).join('') +
      `<button type="button" class="smart-link-btn" id="btnClearAllChips">Clear All</button>`;
    activeFilterChips.querySelectorAll('[data-rm-chip]').forEach(btn => {
      btn.addEventListener('click', () => {
        chips[Number(btn.dataset.rmChip)].clear();
        visibleLimit = ITEMS_PER_PAGE;
        syncUrlWithState();
        updateActiveCategoryNav();
        renderProducts();
      });
    });
    activeFilterChips.querySelector('#btnClearAllChips')?.addEventListener('click', () => btnFilterReset?.click());
  }

  function getFilteredAndSortedProducts() {
    let filtered = shortlistIds.length
      ? products.filter(p => shortlistIds.includes(p.id))
      : (activeBrand ? products.filter(matchesBrand) : products);

    if (activeCategory === 'simpolo') {
      filtered = filtered.filter(isSimpoloProduct);
    } else if (activeCategory && activeCategory !== 'all') {
      filtered = filtered.filter(item => item.categorySlug === activeCategory);
    }

    if (activeCategory === 'cement') {
      filtered = filtered.filter(item => matchesCementType(item) && matchesCementFacets(item));
    } else if (activeCategory === 'simpolo') {
      filtered = filtered.filter(item => matchesSimpoloType(item) && matchesSimpoloFacets(item));
    } else if (activeSubfilter && activeSubfilter !== 'all') {
      filtered = filtered.filter(item => item.subcategory === activeSubfilter);
    }

    const query = searchInput?.value.trim();
    if (query) {
      if (window.SahuSmartSearch) {
        filtered = window.SahuSmartSearch.searchProducts(filtered, query);
        window.SahuSmartSearch.addRecentSearch(query);
      } else {
        filtered = filtered.filter(matchesSearch);
      }
    }

    // Sort products
    const sorted = [...filtered];
    if (currentSort === 'price-asc') {
      sorted.sort((a, b) => {
        if (a.price == null || b.price == null) {
          return Number(a.price == null) - Number(b.price == null);
        }
        return a.price - b.price;
      });
    } else if (currentSort === 'price-desc') {
      sorted.sort((a, b) => {
        if (a.price == null || b.price == null) {
          return Number(a.price == null) - Number(b.price == null);
        }
        return b.price - a.price;
      });
    } else if (currentSort === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (currentSort === 'name-desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    } else if (currentSort !== 'relevance' && activeCategory === 'cement') {
      sorted.sort((a, b) => Number(b.cement?.photo === 'manufacturer') - Number(a.cement?.photo === 'manufacturer'));
    }

    return sorted;
  }

  function renderProducts({ append = false } = {}) {
    const tilesMount = document.getElementById('tilesShowcaseMount');
    const cementMount = document.getElementById('cementShowcaseMount');
    const sandMount = document.getElementById('sandShowcaseMount');
    const bricksMount = document.getElementById('bricksShowcaseMount');
    const steelMount = document.getElementById('steelShowcaseMount');
    const plumbMount = document.getElementById('plumbShowcaseMount');
    const catalogLayout = document.querySelector('.catalog-layout');
    const catalogHead = document.querySelector('.catalog-section .section-header');
    if (tilesMount && catalogLayout) {
      const isTilesView = activeCategory === 'tiles' && !shortlistIds.length;
      const isCementView = activeCategory === 'cement' && !shortlistIds.length;
      const isSandAggView = (activeCategory === 'sand' || activeCategory === 'aggregate') && !shortlistIds.length;
      const isBricksView = activeCategory === 'bricks' && !shortlistIds.length;
      const isSteelView = activeCategory === 'steel' && !shortlistIds.length;
      const isPlumbView = activeCategory === 'plumbing' && !shortlistIds.length;
      if (isTilesView) document.documentElement.dataset.catalogMode = 'tiles';
      else if (isCementView) document.documentElement.dataset.catalogMode = 'cement';
      else if (isSandAggView) document.documentElement.dataset.catalogMode = activeCategory;
      else if (isBricksView) document.documentElement.dataset.catalogMode = 'bricks';
      else if (isSteelView) document.documentElement.dataset.catalogMode = 'steel';
      else if (isPlumbView) document.documentElement.dataset.catalogMode = 'plumbing';
      else delete document.documentElement.dataset.catalogMode;
      tilesMount.hidden = !isTilesView;
      if (cementMount) cementMount.hidden = !isCementView;
      if (sandMount) sandMount.hidden = !isSandAggView;
      if (bricksMount) bricksMount.hidden = !isBricksView;
      if (steelMount) steelMount.hidden = !isSteelView;
      if (plumbMount) plumbMount.hidden = !isPlumbView;
      catalogLayout.hidden = isTilesView || isCementView || isSandAggView || isBricksView || isSteelView || isPlumbView;
      if (catalogHead) catalogHead.hidden = isTilesView || isCementView || isSandAggView || isBricksView || isSteelView || isPlumbView;
      if (isTilesView && window.SahuTilesRedesign) {
        if (!tilesMount.dataset.initialized) {
          tilesMount.dataset.initialized = '1';
          window.SahuTilesRedesign.initTilesShowcase(tilesMount, products);
        }
        return;
      }
      if (isCementView && cementMount && window.SahuCementRedesign) {
        if (!cementMount.dataset.initialized) {
          cementMount.dataset.initialized = '1';
          window.SahuCementRedesign.initCementShowcase(cementMount, products);
        }
        return;
      }
      if (isSandAggView && sandMount && window.SahuSandAggRedesign) {
        if (sandMount.dataset.lastTab !== activeCategory) {
          sandMount.dataset.lastTab = activeCategory;
          window.SahuSandAggRedesign.initSandAggregateShowcase(sandMount, products, activeCategory);
        }
        return;
      }
      if (isBricksView && bricksMount && window.SahuBricksRedesign) {
        if (!bricksMount.dataset.initialized) {
          bricksMount.dataset.initialized = '1';
          window.SahuBricksRedesign.initBricksShowcase(bricksMount, products);
        }
        return;
      }
      if (isSteelView && steelMount && window.SahuSteelRedesign) {
        if (!steelMount.dataset.initialized) {
          steelMount.dataset.initialized = '1';
          window.SahuSteelRedesign.initSteelShowcase(steelMount, products);
        }
        return;
      }
      if (isPlumbView && plumbMount && window.SahuPlumbingRedesign) {
        if (!plumbMount.dataset.initialized) {
          plumbMount.dataset.initialized = '1';
          window.SahuPlumbingRedesign.initPlumbingShowcase(plumbMount, products);
        }
        return;
      }
    }
    renderCementFilters();
    renderSimpoloFilters();
    renderActiveFilterChips();
    const filtered = getFilteredAndSortedProducts();
    const totalCount = filtered.length;
    const currentSearch = searchInput ? searchInput.value.trim() : '';

    if (didYouMeanBar) {
      const suggestion = currentSearch && totalCount === 0 && window.SahuSmartSearch
        ? window.SahuSmartSearch.suggestCorrection(currentSearch)
        : null;
      if (suggestion && suggestion.toLowerCase() !== currentSearch.toLowerCase()) {
        didYouMeanBar.hidden = false;
        didYouMeanBar.innerHTML = `Did you mean <button type="button" class="did-you-mean-btn" id="btnDidYouMean">${escapeHtml(suggestion)}</button>?`;
        didYouMeanBar.querySelector('#btnDidYouMean').addEventListener('click', () => {
          searchInput.value = suggestion;
          visibleLimit = ITEMS_PER_PAGE;
          syncUrlWithState();
          renderProducts();
        });
      } else {
        didYouMeanBar.hidden = true;
        didYouMeanBar.innerHTML = '';
      }
    }
    if (showroomPreviews) {
      const category = activeCategory === 'simpolo' ? 'tiles' : activeCategory;
      showroomCollections.forEach(section => {
        const matchesCategory = !activeBrand && !currentSearch && section.dataset.showroomCategory === category;
        const photos = [...section.querySelectorAll('[data-showroom-subfilters]')];
        for (const photo of photos) {
          const matchesBrand = activeCategory !== 'simpolo' || photo.hasAttribute('data-showroom-simpolo');
          const matchesSubcategory = activeSubfilter === 'all' || photo.dataset.showroomSubfilters.split('|').includes(activeSubfilter);
          photo.hidden = !(matchesCategory && matchesBrand && matchesSubcategory);
        }
        section.hidden = photos.every(photo => photo.hidden);
      });
      viewTabs.hidden = showroomCollections.every(section => section.hidden);
      selectView(viewTabs.hidden ? productsTab : selectedView);
    }

    // Update status text
    if (statusEl) {
      if (activeCategory === 'cement' && !currentSearch) {
        const label = activeBrand || (activeSubfilter === 'all' ? '' : new Map(cementTypes).get(activeSubfilter) || activeSubfilter);
        statusEl.textContent = `${totalCount} ${totalCount === 1 ? 'product' : 'products'}${label ? ` · ${label}` : ''}`;
      } else if (activeBrand) {
        statusEl.textContent = `Showing ${activeBrand}${currentSearch ? ` results for “${currentSearch}”` : ''} (${totalCount} ${totalCount === 1 ? 'item' : 'items'})`;
      } else if (currentSearch) {
        statusEl.innerHTML = `Showing results for "<strong>${escapeHtml(currentSearch)}</strong>" (${totalCount} materials found)`;
      } else if (activeCategory === 'simpolo') {
        const spLabel = activeSimpoloType === 'bathware'
          ? 'Simpolo Bathware Collection'
          : activeSimpoloType === 'tiles'
            ? 'Simpolo Tiles Collection'
            : 'Simpolo Tiles & Bathware Collection';
        statusEl.innerHTML = `Showing <strong>${spLabel}</strong> (${totalCount} models)`;
      } else if (activeCategory && activeCategory !== 'all') {
        const catBtn = Array.from(filterBtns).find(b => b.dataset.category === activeCategory);
        const name = catBtn ? catBtn.querySelector('span')?.textContent : activeCategory;
        statusEl.innerHTML = `Showing materials in <strong>${escapeHtml(name)}</strong> ${activeSubfilter !== 'all' ? `• ${escapeHtml(activeSubfilter)}` : ''} (${totalCount} items)`;
      } else {
        statusEl.innerHTML = `Showing all construction materials &amp; tiles (${totalCount} items)`;
      }
    }

    // Empty state
    if (totalCount === 0) {
      const waQuery = currentSearch
        ? `Hello Sahu Traders, I searched for "${currentSearch}" on your website and could not find an exact match. Please help with availability.`
        : 'Hello Sahu Traders, I am looking for building materials matching my project requirements.';
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: #FFF; border-radius: 12px; border: 1px solid #E2E8F0;">
          <svg style="width: 48px; height: 48px; stroke: #FF7800; margin-bottom: 12px;" viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <h3 style="color: #03122E; margin-bottom: 6px;">We couldn't find an exact match.</h3>
          <p style="color: #64748B; font-size: 0.9rem; margin-bottom: 18px;">Try adjusting your search or filters, browse all categories, or request this product directly from Sahu Traders.</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="smart-btn-navy" id="emptyClearBtn">Clear Filters</button>
            <a href="/products" class="smart-btn-outline">Browse All Products</a>
            <a href="https://wa.me/919430047804?text=${encodeURIComponent(waQuery)}" target="_blank" rel="noopener noreferrer" class="smart-btn-wa">Request This Product on WhatsApp</a>
          </div>
        </div>
      `;
      grid.querySelector('#emptyClearBtn')?.addEventListener('click', () => btnFilterReset?.click());
      if (loadMoreContainer) loadMoreContainer.style.display = 'none';
      return;
    }

    // Slice to visible limit
    const start = append ? grid.childElementCount : 0;
    const cards = filtered.slice(start, visibleLimit).map(renderProductCard).join('');
    if (append) {
      grid.insertAdjacentHTML('beforeend', cards);
      if (document.activeElement === btnLoadMore) {
        grid.children[start]?.querySelector('.product-item-thumb a')?.focus();
      }
    } else {
      grid.innerHTML = cards;
    }
    window.SahuSmartExp?.syncSavedButtons();

    // Update Load More visibility
    if (loadMoreContainer) {
      if (totalCount > visibleLimit) {
        loadMoreContainer.style.display = 'flex';
        loadMoreCounter.textContent = `Showing ${Math.min(visibleLimit, totalCount)} of ${totalCount} materials`;
      } else {
        loadMoreContainer.style.display = 'none';
      }
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
});
