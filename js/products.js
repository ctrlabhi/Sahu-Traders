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

  let products = [];
  try {
    const res = await fetch('data/products.json');
    products = await res.json();
  } catch (e) {
    console.warn('Falling back to local catalog data', e);
    products = typeof CATALOG_ITEMS !== 'undefined' ? CATALOG_ITEMS : [];
  }

  // Update category count badges dynamically
  updateCategoryBadges();

  // Parse URL query parameters
  const urlParams = new URLSearchParams(window.location.search);
  let activeCategory = urlParams.get('category') || 'all';
  let activeSubfilter = urlParams.get('sub') || 'all';
  let currentSort = 'featured';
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

  function openFilterDrawer() {
    if (filterSidebar) filterSidebar.classList.add('filter-drawer-open');
    if (filterBackdrop) filterBackdrop.classList.add('active');
    document.body.classList.add('filter-drawer-open');
  }

  function closeFilterDrawer() {
    if (filterSidebar) filterSidebar.classList.remove('filter-drawer-open');
    if (filterBackdrop) filterBackdrop.classList.remove('active');
    document.body.classList.remove('filter-drawer-open');
  }

  if (btnOpenFilterDrawer) btnOpenFilterDrawer.addEventListener('click', openFilterDrawer);
  if (btnCloseFilterDrawer) btnCloseFilterDrawer.addEventListener('click', closeFilterDrawer);
  if (filterBackdrop) filterBackdrop.addEventListener('click', closeFilterDrawer);
  if (btnFilterApply) btnFilterApply.addEventListener('click', closeFilterDrawer);

  if (btnFilterReset) {
    btnFilterReset.addEventListener('click', () => {
      activeCategory = 'all';
      activeSubfilter = 'all';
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

  // Helper to extract legitimate product feature badge (removes misleading 'Sahu Traders Verified')
  function getProductFeatureBadge(item) {
    if (item.brand && item.brand.toLowerCase() === 'simpolo') {
      return 'Simpolo';
    }
    if (item.brand && !item.brand.toLowerCase().includes('sahu') && !item.brand.toLowerCase().includes('verified')) {
      return item.brand;
    }
    if (item.specifications) {
      if (item.specifications['Grade']) return item.specifications['Grade'];
      if (item.specifications['Material']) return item.specifications['Material'];
      if (item.specifications['Finish']) return item.specifications['Finish'];
      if (item.specifications['Type']) return item.specifications['Type'];
      if (item.specifications['Size']) return item.specifications['Size'];
    }
    if (item.subcategory) return item.subcategory;
    return item.category;
  }

  // Initial render with URL and navigation sync
  updateActiveCategoryNav();
  updateTopNavActiveState();
  updatePageHeaderTitle();
  renderProducts();

  function getFilteredAndSortedProducts() {
    let filtered = products;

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
        const matchesCategory = !currentSearch && section.dataset.showroomCategory === category;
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
      if (currentSearch) {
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

    grid.innerHTML = itemsToShow.map(item => {
      const minQty = item.minimumQuantity || 1;
      const hasPrice = item.price !== null && item.price !== undefined;
      const priceStr = hasPrice ? `Rs. ${item.price.toLocaleString('en-IN')}` : 'Contact for Price';
      const initialSubtotal = hasPrice ? item.price * minQty : null;
      const thumb = (item.images && item.images[0]) || item.image || 'assets/images/categories/cat-tiles.webp';

      return `
        <div class="product-item-card" data-id="${item.id}">
          <div class="product-item-thumb">
            <a href="product-details.html?id=${item.id}" aria-label="View details for ${escapeHtml(item.name)}">
              <img src="${thumb}" alt="${escapeHtml(item.name)}" loading="lazy">
            </a>
            <span class="product-badge">${escapeHtml(getProductFeatureBadge(item))}</span>
          </div>
          <div class="product-item-details">
            <span class="product-cat-label">${escapeHtml(item.subcategory || item.category)}</span>
            <h3 class="product-item-title">
              <a href="product-details.html?id=${item.id}">${escapeHtml(item.name)}</a>
            </h3>

            <div class="product-price-row">
              <span class="product-price-label" style="margin-bottom:0;">${priceStr}</span>
              ${hasPrice ? `<span style="font-size: 0.75rem; color: #64748B;">/ ${escapeHtml(item.unit)}</span>` : ''}
              ${hasPrice ? `<span class="indicative-badge">Indicative</span>` : ''}
            </div>

            ${hasPrice ? `
              <div class="card-subtotal-text" id="subtotal-${item.id}">
                Est. Subtotal: Rs. ${initialSubtotal.toLocaleString('en-IN')}
              </div>
            ` : `<div style="height: 18px;"></div>`}
            
            <div class="product-qty-row">
              <span style="font-size: 0.78rem; font-weight: 600; color: #475569;">Qty:</span>
              <div class="qty-control">
                <button type="button" class="qty-btn minus" data-id="${item.id}">-</button>
                <input type="number" class="qty-input" id="qty-${item.id}" value="${minQty}" min="1" max="99999" data-unit-price="${hasPrice ? item.price : 0}">
                <button type="button" class="qty-btn plus" data-id="${item.id}">+</button>
              </div>
              <span style="font-size: 0.75rem; color: #64748B;">${escapeHtml(item.unit)}</span>
            </div>

            <div class="product-actions-row">
              <button type="button" class="btn-add-cart" data-id="${item.id}">
                Add to Enquiry
              </button>
              <a href="product-details.html?id=${item.id}" class="btn-whatsapp-quote" style="background: var(--color-primary-navy);">
                Details &rarr;
              </a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Update Load More visibility
    if (loadMoreContainer) {
      if (totalCount > visibleLimit) {
        loadMoreContainer.style.display = 'flex';
        loadMoreCounter.textContent = `Showing ${Math.min(visibleLimit, totalCount)} of ${totalCount} materials`;
      } else {
        loadMoreContainer.style.display = 'none';
      }
    }

    // Attach Stepper & Subtotal listeners
    grid.querySelectorAll('.qty-btn.plus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const input = document.getElementById(`qty-${id}`);
        if (input) {
          input.value = parseInt(input.value || 1, 10) + 1;
          updateCardSubtotal(id, input);
        }
      });
    });

    grid.querySelectorAll('.qty-btn.minus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const input = document.getElementById(`qty-${id}`);
        if (input) {
          input.value = Math.max(1, parseInt(input.value || 1, 10) - 1);
          updateCardSubtotal(id, input);
        }
      });
    });

    grid.querySelectorAll('.qty-input').forEach(input => {
      input.addEventListener('input', () => {
        const id = input.id.replace('qty-', '');
        updateCardSubtotal(id, input);
      });
    });

    function updateCardSubtotal(id, input) {
      const unitPrice = parseFloat(input.dataset.unitPrice || 0);
      const subtotalEl = document.getElementById(`subtotal-${id}`);
      if (unitPrice && subtotalEl) {
        const qty = Math.max(1, parseInt(input.value || 1, 10));
        const sub = unitPrice * qty;
        subtotalEl.textContent = `Est. Subtotal: Rs. ${sub.toLocaleString('en-IN')}`;
      }
    }

    // Save the material to the enquiry cart
    grid.querySelectorAll('.btn-add-cart').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const input = document.getElementById(`qty-${id}`);
        const qty = input ? parseInt(input.value || 1, 10) : 1;
        if (typeof CartManager !== 'undefined' && CartManager.addItem) {
          CartManager.addItem(id, qty);
        } else {
          // Fallback direct cart update
          const cart = JSON.parse(localStorage.getItem('sahu_cart') || '[]');
          const existing = cart.find(i => i.id === id);
          if (existing) {
            existing.quantity = (existing.quantity || 1) + qty;
          } else {
            cart.push({ id, quantity: qty });
          }
          localStorage.setItem('sahu_cart', JSON.stringify(cart));
          if (typeof updateCartCountBadge === 'function') updateCartCountBadge();
        }
      });
    });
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
