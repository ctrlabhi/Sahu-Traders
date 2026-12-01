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
  const isSimpoloTile = item => item.categorySlug === 'tiles' && item.brand?.toLowerCase() === 'simpolo';

  const ITEMS_PER_PAGE = 24;
  let visibleLimit = ITEMS_PER_PAGE;

  const products = await loadGlobalCatalog();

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
  let activeBrand = readBrand(urlParams);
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
      if (isSimpoloTile(p)) {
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

    if (activeCategory === 'all') {
      dynamicSubfilters.classList.remove('active');
      return;
    }

    // Get all products in the active category
    let catProducts = products;
    let label = 'Category Subfilters';
    if (activeCategory === 'simpolo') {
      catProducts = products.filter(isSimpoloTile);
      label = 'Featured Brand: Simpolo Ceramics';
    } else {
      catProducts = products.filter(p => p.categorySlug === activeCategory);
      const catBtn = Array.from(filterBtns).find(b => b.dataset.category === activeCategory);
      if (catBtn) {
        label = `${catBtn.querySelector('span')?.textContent || activeCategory} Subcategories`;
      }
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

  // URL Synchronization and History State Management
  function syncUrlWithState() {
    const params = new URLSearchParams();
    if (activeCategory && activeCategory !== 'all') {
      params.set('category', activeCategory);
    }
    if (activeSubfilter && activeSubfilter !== 'all') {
      params.set('sub', activeSubfilter);
    }
    if (activeBrand) {
      params.set('brand', activeBrand);
    }
    const currentSearch = searchInput ? searchInput.value.trim() : '';
    if (currentSearch) {
      params.set('search', currentSearch);
    }
    if (currentSort && currentSort !== 'featured') {
      params.set('sort', currentSort);
    }
    const newQuery = params.toString();
    const newUrl = window.location.pathname + (newQuery ? `?${newQuery}` : '');
    try {
      window.history.pushState({ category: activeCategory, sub: activeSubfilter, search: currentSearch, sort: currentSort }, '', newUrl);
    } catch (e) {}

    updateTopNavActiveState();
    updatePageHeaderTitle();
  }

  function updateTopNavActiveState() {
    document.querySelectorAll('.main-nav .nav-item').forEach(item => {
      item.classList.remove('active');
      const link = item.querySelector('.nav-link');
      if (link) {
        link.classList.remove('home-active');
        const href = link.getAttribute('href') || '';
        if (activeCategory !== 'all' && href.includes(`category=${activeCategory}`)) {
          item.classList.add('active');
          link.classList.add('home-active');
        } else if (activeCategory === 'all' && href === 'products.html') {
          item.classList.add('active');
          link.classList.add('home-active');
        }
      }
    });
    document.querySelectorAll('.mobile-nav-categories a').forEach(link => {
      const category = new URL(link.href).searchParams.get('category') || 'all';
      if (category === activeCategory) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function updatePageHeaderTitle() {
    const sectionTitleEl = document.querySelector('.section-title');
    if (sectionTitleEl) {
      if (activeCategory === 'simpolo') {
        sectionTitleEl.textContent = 'Simpolo Ceramics & Designer Tiles';
        document.title = 'Simpolo Tiles Collection | Sahu Traders';
      } else if (activeCategory !== 'all') {
        const catBtn = Array.from(filterBtns).find(b => b.dataset.category === activeCategory);
        const catName = catBtn ? catBtn.querySelector('span')?.textContent : activeCategory;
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
    activeBrand = readBrand(p);
    currentSort = p.get('sort') || 'featured';
    if (sortSelect) sortSelect.value = currentSort;
    const sq = p.get('search') || '';
    if (searchInput) searchInput.value = sq;
    visibleLimit = ITEMS_PER_PAGE;
    updateActiveCategoryNav();
    updateTopNavActiveState();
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
    backdrop: filterBackdrop, breakpoint: '(max-width: 900px)',
    openClass: 'filter-drawer-open', bodyClass: 'filter-drawer-open'
  });
  btnFilterApply.addEventListener('click', () => closeFilterDrawer());

  if (btnFilterReset) {
    btnFilterReset.addEventListener('click', () => {
      activeCategory = 'all';
      activeSubfilter = 'all';
      activeBrand = '';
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
      activeBrand = '';
      visibleLimit = ITEMS_PER_PAGE;
      syncUrlWithState();
      updateActiveCategoryNav();
      renderProducts();
      if (window.innerWidth <= 900) {
        closeFilterDrawer();
      }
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
      renderProducts(false); // don't reset scroll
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
  updateTopNavActiveState();
  updatePageHeaderTitle();
  renderProducts();

  function getFilteredAndSortedProducts() {
    let filtered = activeBrand ? products.filter(matchesBrand) : products;

    if (activeCategory === 'simpolo') {
      filtered = filtered.filter(isSimpoloTile);
    } else if (activeCategory && activeCategory !== 'all') {
      filtered = filtered.filter(item => item.categorySlug === activeCategory);
    }

    if (activeSubfilter && activeSubfilter !== 'all') {
      filtered = filtered.filter(item => item.subcategory === activeSubfilter);
    }

    const currentSearch = searchInput ? searchInput.value.trim().toLowerCase() : '';
    if (currentSearch) {
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(currentSearch) ||
        item.category.toLowerCase().includes(currentSearch) ||
        (item.searchKeywords && item.searchKeywords.some(k => k.toLowerCase().includes(currentSearch))) ||
        (item.brand && item.brand.toLowerCase().includes(currentSearch)) ||
        (item.subcategory && item.subcategory.toLowerCase().includes(currentSearch))
      );
    }

    // Sort products
    const sorted = [...filtered];
    if (currentSort === 'price-asc') {
      sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (currentSort === 'price-desc') {
      sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (currentSort === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }

    return sorted;
  }

  function renderProducts(shouldScrollToTop = true) {
    const filtered = getFilteredAndSortedProducts();
    const totalCount = filtered.length;
    const currentSearch = searchInput ? searchInput.value.trim() : '';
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
      if (activeBrand) {
        statusEl.textContent = `Showing ${activeBrand}${currentSearch ? ` results for “${currentSearch}”` : ''} (${totalCount} ${totalCount === 1 ? 'item' : 'items'})`;
      } else if (currentSearch) {
        statusEl.innerHTML = `Showing results for "<strong>${escapeHtml(currentSearch)}</strong>" (${totalCount} materials found)`;
      } else if (activeCategory === 'simpolo') {
        statusEl.innerHTML = `Showing <strong>Simpolo Tiles Collection</strong> ${activeSubfilter !== 'all' ? `• ${escapeHtml(activeSubfilter)}` : ''} (${totalCount} designs)`;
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
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 50px 20px; background: #FFF; border-radius: 12px; border: 1px solid #E2E8F0;">
          <svg style="width: 48px; height: 48px; stroke: #FF7800; margin-bottom: 12px;" viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <h3 style="color: #03122E; margin-bottom: 6px;">No Materials Found</h3>
          <p style="color: #64748B; font-size: 0.9rem; margin-bottom: 16px;">We could not find any materials matching your criteria. Contact Sahu Traders directly for site supply across Bihar.</p>
          <a href="https://wa.me/919430047804?text=Hello%20Sahu%20Traders,%20I%20am%20looking%20for%20building%20materials%20not%20listed%20on%20website." target="_blank" rel="noopener noreferrer" class="hero-cta-btn" style="display: inline-flex;">Ask on WhatsApp</a>
        </div>
      `;
      if (loadMoreContainer) loadMoreContainer.style.display = 'none';
      return;
    }

    // Slice to visible limit
    const itemsToShow = filtered.slice(0, visibleLimit);

    grid.innerHTML = itemsToShow.map(renderProductCard).join('');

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
