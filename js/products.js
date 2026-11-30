/**
 * SAHU TRADERS - DYNAMIC PRODUCT CATALOG SCRIPT
 * Centralized data source: data/products.json
 */

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('productsGrid');
  const filterBtns = document.querySelectorAll('.category-filter-btn');
  const statusEl = document.getElementById('catalogStatus');
  const searchInput = document.getElementById('catalogSearchInput');
  const simpoloBar = document.getElementById('simpoloSubfilters');
  const simpoloPills = document.querySelectorAll('.subfilter-pill');

  let products = [];
  try {
    const res = await fetch('data/products.json');
    products = await res.json();
  } catch (e) {
    console.warn('Falling back to local catalog data', e);
    products = typeof CATALOG_ITEMS !== 'undefined' ? CATALOG_ITEMS : [];
  }

  // Update total count badge
  const countAllEl = document.getElementById('countAll');
  if (countAllEl) countAllEl.textContent = products.length;

  // Parse URL query parameters
  const urlParams = new URLSearchParams(window.location.search);
  let activeCategory = urlParams.get('category') || 'all';
  let activeSubfilter = urlParams.get('sub') || 'all';
  const searchQuery = urlParams.get('search') || '';

  if (searchQuery && searchInput) {
    searchInput.value = searchQuery;
  }

  function updateActiveFilterButtons() {
    filterBtns.forEach(btn => {
      if (btn.dataset.category === activeCategory) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    if (activeCategory === 'simpolo' || activeCategory === 'tiles') {
      simpoloBar.classList.add('active');
    } else {
      simpoloBar.classList.remove('active');
    }
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      activeSubfilter = 'all';
      simpoloPills.forEach(p => p.classList.toggle('active', p.dataset.sub === 'all'));
      updateActiveFilterButtons();
      renderProducts();
    });
  });

  simpoloPills.forEach(pill => {
    pill.addEventListener('click', () => {
      simpoloPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeSubfilter = pill.dataset.sub;
      renderProducts();
    });
  });

  updateActiveFilterButtons();
  renderProducts();

  function renderProducts() {
    let filtered = products;

    if (activeCategory === 'simpolo') {
      filtered = filtered.filter(item => (item.brand && item.brand.toLowerCase() === 'simpolo') || item.categorySlug === 'tiles');
    } else if (activeCategory && activeCategory !== 'all') {
      filtered = filtered.filter(item => item.categorySlug === activeCategory);
    }

    if (activeSubfilter && activeSubfilter !== 'all') {
      filtered = filtered.filter(item => item.subcategory === activeSubfilter || (item.specifications && Object.values(item.specifications).some(v => v.includes(activeSubfilter))));
    }

    const currentSearch = searchInput ? searchInput.value.trim().toLowerCase() : '';
    if (currentSearch) {
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(currentSearch) ||
        item.category.toLowerCase().includes(currentSearch) ||
        (item.searchKeywords && item.searchKeywords.some(k => k.toLowerCase().includes(currentSearch))) ||
        (item.brand && item.brand.toLowerCase().includes(currentSearch))
      );
    }

    // Status text
    if (statusEl) {
      if (currentSearch) {
        statusEl.innerHTML = `Showing results for "<strong>${escapeHtml(currentSearch)}</strong>" (${filtered.length} items found)`;
      } else if (activeCategory === 'simpolo') {
        statusEl.innerHTML = `Showing <strong>Simpolo Tiles Collection</strong> ${activeSubfilter !== 'all' ? `• ${activeSubfilter}` : ''} (${filtered.length} designs)`;
      } else if (activeCategory && activeCategory !== 'all') {
        const catBtn = Array.from(filterBtns).find(b => b.dataset.category === activeCategory);
        const name = catBtn ? catBtn.querySelector('span')?.textContent : activeCategory;
        statusEl.innerHTML = `Showing materials in <strong>${escapeHtml(name)}</strong> (${filtered.length} items)`;
      } else {
        statusEl.innerHTML = `Showing all construction materials &amp; tiles (${filtered.length} items)`;
      }
    }

    if (!filtered.length) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 50px 20px; background: #FFF; border-radius: 12px; border: 1px solid #E2E8F0;">
          <svg style="width: 48px; height: 48px; stroke: #FF7800; margin-bottom: 12px;" viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <h3 style="color: #03122E; margin-bottom: 6px;">No Materials Found</h3>
          <p style="color: #64748B; font-size: 0.9rem; margin-bottom: 16px;">We could not find any materials matching your criteria. Contact Sahu Traders directly for custom site supply across Bihar.</p>
          <a href="https://wa.me/919430047804?text=Hello%20Sahu%20Traders,%20I%20am%20looking%20for%20building%20materials%20not%20listed%20on%20website." target="_blank" rel="noopener noreferrer" class="hero-cta-btn" style="display: inline-flex;">Ask on WhatsApp</a>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(item => {
      const minQty = item.minimumQuantity || 1;
      const hasPrice = item.price !== null && item.price !== undefined;
      const priceStr = hasPrice ? `Rs. ${item.price}` : 'Contact for Price';
      const initialSubtotal = hasPrice ? item.price * minQty : null;

      return `
        <div class="product-item-card" data-id="${item.id}">
          <div class="product-item-thumb">
            <a href="product-details.html?id=${item.id}" aria-label="View details for ${escapeHtml(item.name)}">
              <img src="${item.images && item.images[0] ? item.images[0] : (item.image || 'assets/images/categories/cat-tiles.webp')}" alt="${escapeHtml(item.name)}" loading="lazy">
            </a>
            <span class="product-badge">${escapeHtml(item.brand || 'Verified')}</span>
          </div>
          <div class="product-item-details">
            <span class="product-cat-label">${escapeHtml(item.category)}</span>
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
                Add to Cart
              </button>
              <a href="product-details.html?id=${item.id}" class="btn-whatsapp-quote" style="background: var(--color-primary-navy);">
                Details &rarr;
              </a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Reattach Steppers and Live Card Subtotal calculations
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

    // Add to Enquiry Cart listener
    grid.querySelectorAll('.btn-add-cart').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const input = document.getElementById(`qty-${id}`);
        const qty = input ? parseInt(input.value || 1, 10) : 1;
        CartManager.addItem(id, qty);
      });
    });
  }
});
