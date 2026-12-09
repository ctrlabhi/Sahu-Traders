/**
 * SAHU TRADERS - MAIN GLOBAL JAVASCRIPT ENGINE
 * Handles: Slider, Dynamic Search, Mobile Menu, Enquiry Cart State, WhatsApp Integration
 */

// Cache of Centralized Products loaded from data/products.json
let GLOBAL_CATALOG = [];
let catalogRequest;

function loadGlobalCatalog() {
  catalogRequest ??= fetch('/data/products.json')
    .then(response => {
      if (!response.ok) throw new Error(`Catalogue HTTP ${response.status}`);
      return response.json();
    })
    .catch(error => {
      console.warn('Could not load the material catalogue', error);
      return typeof CATALOG_ITEMS !== 'undefined' ? CATALOG_ITEMS : [];
    })
    .then(products => { GLOBAL_CATALOG = products; return products; });
  return catalogRequest;
}

function productImageNote(image, product) {
  if (image?.endsWith('/photo-unavailable.svg')) return 'Model photo unavailable';
  if (product?.imageProvenance) return product.imageProvenance;
  if (product?.cement?.photo === 'manufacturer') return 'Manufacturer packaging';
  return image?.includes('/products/tiles/tile-') ? 'Illustrative tile sample' : 'Representative image';
}

document.addEventListener('error', event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || image.hasAttribute('data-cement-photo')) return;
  const failed = new URL(image.currentSrc || image.src, location.href);
  const fallback = '/assets/images/products/photo-unavailable.svg';
  if (failed.origin !== location.origin || !failed.pathname.startsWith('/assets/images/products/') || failed.pathname === fallback) return;
  image.removeAttribute('srcset');
  image.src = fallback;
  const note = image.closest('.product-item-card')?.querySelector('.product-image-note')
    || (image.id === 'mainGalleryImg' ? document.getElementById('galleryImageNote') : null);
  if (note) note.textContent = productImageNote(fallback);
}, true);

const DECIMAL_UNITS = new Set(['ton', 'kg', 'sq. ft.', 'cft', 'meter']);

function isDecimalUnit(unit) {
  return DECIMAL_UNITS.has(String(unit || '').trim().toLowerCase());
}

function normalizeQuantity(value, fallback = 1, unit = '') {
  const num = Number(typeof value === 'string' ? value.trim() : value);
  if (!Number.isFinite(num) || num <= 0) {
    return fallback;
  }
  const clamped = Math.min(99999, num);
  if (isDecimalUnit(unit)) {
    return Math.max(0.01, Math.round(clamped * 100) / 100);
  }
  return Math.max(1, Math.round(clamped));
}

function matchesCartLine(item, productId, variant = '') {
  return item.id === productId && (item.variant || '') === variant;
}

// Enquiry Cart Management via localStorage
const CartManager = {
  getCart() {
    try {
      const stored = localStorage.getItem('sahu_cart');
      const cart = stored ? JSON.parse(stored) : [];
      return Array.isArray(cart) ? cart : [];
    } catch (e) {
      console.error('Error reading cart from localStorage', e);
      return [];
    }
  },

  saveCart(cart) {
    try {
      localStorage.setItem('sahu_cart', JSON.stringify(cart));
      this.updateBadge();
    } catch (e) {
      console.error('Error saving cart', e);
    }
  },

  addItem(productId, quantity = 1, variant = null) {
    const item = (GLOBAL_CATALOG && GLOBAL_CATALOG.length) ? GLOBAL_CATALOG.find(p => p.id === productId) : null;
    let cart = this.getCart();
    const variantLabel = variant && (variant.size || variant.finish)
      ? [variant.size && `Size: ${variant.size}`, variant.finish && `Finish: ${variant.finish}`].filter(Boolean).join(' · ')
      : '';
    const existingIndex = cart.findIndex(item => matchesCartLine(item, productId, variantLabel));
    const unit = item?.unit || cart[existingIndex]?.unit || 'Unit';
    const addQty = normalizeQuantity(quantity, 1, unit);

    if (existingIndex > -1) {
      cart[existingIndex].quantity = normalizeQuantity(cart[existingIndex].quantity + addQty, addQty, unit);
    } else if (item) {
      cart.push({
        id: item.id,
        name: variantLabel ? `${item.name} (${variantLabel})` : item.name,
        variant: variantLabel || undefined,
        category: item.category,
        brand: item.brand || 'Standard Commercial',
        price: item.price !== undefined ? item.price : null,
        unit: item.unit || 'Unit',
        image: (item.images && item.images[0]) ? item.images[0] : (item.image || 'assets/images/categories/cat-tiles.webp'),
        quantity: addQty
      });
    } else {
      cart.push({
        id: productId,
        name: variantLabel ? `${productId} (${variantLabel})` : productId,
        variant: variantLabel || undefined,
        category: 'Materials',
        unit: 'Unit',
        price: null,
        image: 'assets/images/categories/cat-tiles.webp',
        quantity: addQty
      });
    }

    this.saveCart(cart);
    showToast('Product added to your cart.', true);
  },

  buyNow(productId, quantity = 1, variant = null) {
    const item = (GLOBAL_CATALOG && GLOBAL_CATALOG.length) ? GLOBAL_CATALOG.find(p => p.id === productId) : null;
    const unit = item?.unit || 'Unit';
    const qty = normalizeQuantity(quantity, 1, unit);
    const variantLabel = variant && (variant.size || variant.finish)
      ? [variant.size && `Size: ${variant.size}`, variant.finish && `Finish: ${variant.finish}`].filter(Boolean).join(' · ')
      : '';
    const buyNowItem = item ? {
      id: item.id,
      name: variantLabel ? `${item.name} (${variantLabel})` : item.name,
      variant: variantLabel || undefined,
      category: item.category,
      brand: item.brand || 'Standard Commercial',
      price: item.price !== undefined ? item.price : null,
      unit: item.unit || 'Unit',
      image: (item.images && item.images[0]) ? item.images[0] : (item.image || 'assets/images/categories/cat-tiles.webp'),
      quantity: qty
    } : {
      id: productId,
      name: variantLabel ? `${productId} (${variantLabel})` : productId,
      variant: variantLabel || undefined,
      category: 'Materials',
      unit: 'Unit',
      price: null,
      image: 'assets/images/categories/cat-tiles.webp',
      quantity: qty
    };

    try {
      sessionStorage.setItem('sahu_buy_now', JSON.stringify([buyNowItem]));
    } catch (e) {
      console.error('Error saving Buy Now item', e);
    }
    window.location.href = '/checkout.html?mode=buynow';
  },

  findItem(productId, variant) {
    return this.getCart().find(item => matchesCartLine(item, productId, variant));
  },

  removeItem(productId, variant) {
    const cart = this.getCart().filter(item => !matchesCartLine(item, productId, variant));
    this.saveCart(cart);
  },

  updateQuantity(productId, quantity, variant) {
    const cart = this.getCart();
    const target = cart.find(item => matchesCartLine(item, productId, variant));
    if (target) {
      target.quantity = normalizeQuantity(quantity, target.quantity, target.unit);
      this.saveCart(cart);
    }
  },

  clearCart() {
    localStorage.removeItem('sahu_cart');
    this.updateBadge();
  },

  getCount() {
    const cart = this.getCart();
    return cart.length;
  },

  getTotalUnits() {
    const cart = this.getCart();
    return Math.round(cart.reduce((total, item) => total + (Number(item.quantity) || 0), 0) * 100) / 100;
  },

  updateBadge: updateCartBadge
};

// Generated product pages also call this after saving an item.
function updateCartBadge() {
  const lineCount = CartManager.getCount();
  const itemLabel = lineCount === 1 ? 'item' : 'items';
  document.querySelectorAll('.action-cart').forEach(link => {
    const badge = link.querySelector('.cart-badge');
    if (badge) badge.textContent = lineCount > 99 ? '99+' : lineCount;
    link.href = '/cart.html';
    link.setAttribute('aria-label', `View Shopping Cart, ${lineCount} ${itemLabel}`);
    link.toggleAttribute('data-has-items', lineCount > 0);
  });
  document.querySelectorAll('.action-enquiry').forEach(link => {
    link.href = '/enquiry.html';
    link.setAttribute('aria-label', `Send an enquiry for ${lineCount} ${itemLabel}`);
    link.toggleAttribute('data-has-items', lineCount > 0);
  });
}

// Toast Notification
function showToast(message, showViewCart = false) {
  let toast = document.querySelector('.toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-notice';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF7800" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
    <span>${escapeHtml(message)}</span>
    ${showViewCart ? '<a href="/cart.html" class="toast-cart-link">View Cart</a>' : ''}
  `;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3800);
}

function initHeroSlider() {
  const slider = document.querySelector('.hero-slider-section');
  if (!slider) return;
  const slides = [...slider.querySelectorAll('.hero-slide')];
  const dots = [...slider.querySelectorAll('.slider-dot')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  let current = 0;
  let timer;
  let paused = motion.matches;
  let hovering = false;
  let touchStart;
  let pending = false;
  let selection = 0;
  const slideImages = new Map();

  function prepareSlide(index) {
    if (slideImages.has(index)) return slideImages.get(index);
    const image = slides[index].querySelector('.hero-showcase-img');
    if (image.dataset.srcset) image.srcset = image.dataset.srcset;
    if (image.dataset.src) image.src = image.dataset.src;

    const ready = image.decode().catch(async () => {
      const source = image.closest('picture')?.querySelector('source');
      if (source) {
        image.removeAttribute('srcset');
        source.remove();
        try {
          await image.decode();
          return;
        } catch {}
      }
      image.removeAttribute('srcset');
      image.src = '/assets/images/products/photo-unavailable.svg';
      await image.decode().catch(() => { image.hidden = true; });
    });
    slideImages.set(index, ready);
    return ready;
  }

  function schedule() {
    clearTimeout(timer);
    if (paused || pending || hovering || document.hidden || slider.contains(document.activeElement)) return;
    timer = setTimeout(() => show(current + 1), 7500);
  }

  function warmUpcoming(fromIndex) {
    const startWarm = () => {
      const nextIdx = (fromIndex + 1) % slides.length;
      prepareSlide(nextIdx);
    };
    if (document.readyState === 'complete') {
      if ('requestIdleCallback' in window) requestIdleCallback(startWarm, { timeout: 1500 });
      else setTimeout(startWarm, 300);
    } else {
      window.addEventListener('load', () => {
        if ('requestIdleCallback' in window) requestIdleCallback(startWarm, { timeout: 1500 });
        else setTimeout(startWarm, 300);
      }, { once: true });
    }
  }

  async function show(index) {
    const request = ++selection;
    const target = (index + slides.length) % slides.length;
    pending = true;
    clearTimeout(timer);
    await prepareSlide(target);
    if (request !== selection) return;
    pending = false;
    current = target;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-current', String(i === current));
    });
    warmUpcoming(current);
    schedule();
  }

  function setPaused(value) {
    paused = value;
    schedule();
  }

  slider.querySelector('.slider-control-btn.prev')?.addEventListener('click', () => show(current - 1));
  slider.querySelector('.slider-control-btn.next')?.addEventListener('click', () => show(current + 1));
  dots.forEach((dot, index) => dot.addEventListener('click', () => show(index)));
  motion.addEventListener('change', event => setPaused(event.matches));
  document.addEventListener('visibilitychange', schedule);
  slider.addEventListener('mouseenter', () => { hovering = true; schedule(); });
  slider.addEventListener('mouseleave', () => { hovering = false; schedule(); });
  slider.addEventListener('focusin', schedule);
  slider.addEventListener('focusout', () => setTimeout(schedule, 0));
  slider.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  slider.addEventListener('touchstart', event => {
    const { clientX, clientY } = event.touches[0];
    touchStart = { clientX, clientY };
  }, { passive: true });
  slider.addEventListener('touchend', event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.2) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
  slider.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
  show(0);
  setPaused(paused);
}

// Search System with Live Auto-Suggestions from products.json
function initSearch() {
  const searchInputs = document.querySelectorAll('.search-input');

  searchInputs.forEach(input => {
    input.setAttribute('aria-label', 'Search building materials');
    input.setAttribute('autocomplete', 'off');
    const parentBox = input.closest('.search-box');
    const container = input.closest('.header-search') || parentBox.parentElement;

    let dropdown = container.querySelector('.search-results-dropdown');
    if (!dropdown) {
      dropdown = document.createElement('div');
      dropdown.className = 'search-results-dropdown';
      container.appendChild(dropdown);
    }

    const POPULAR_SEARCHES = ['Simpolo Tiles', 'UltraTech Cement', 'River Sand', 'TMT Sariya', 'Wash Basin'];

    function highlightMatch(text, query) {
      const safe = escapeHtml(text);
      const q = String(query || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!q || q.length < 2) return safe;
      return safe.replace(new RegExp(`(${q})`, 'ig'), '<mark>$1</mark>');
    }

    function showEmptyFocusDropdown() {
      const ss = window.SahuSmartSearch;
      const histEnabled = ss ? ss.isHistoryEnabled() : true;
      const recents = ss ? ss.getRecentSearches() : [];
      let html = '';
      if (ss) {
        html += `<div class="search-group-label"><span>Recent Searches${!histEnabled ? ' (Paused)' : ''}</span><span><button type="button" class="search-group-action" data-toggle-history>${histEnabled ? 'Pause History' : 'Enable History'}</button>${recents.length ? ' · <button type="button" class="search-group-action" data-clear-history>Clear All</button>' : ''}</span></div>`;
      }
      if (recents.length) {
        html += `<div class="search-chip-row">${recents.map(q => `<span class="search-quick-chip"><a href="/products?search=${encodeURIComponent(q)}" style="color:inherit;text-decoration:none;">${escapeHtml(q)}</a><button type="button" class="search-chip-rm" data-rm-recent="${escapeHtml(q)}" aria-label="Remove">✕</button></span>`).join('')}</div>`;
      }
      html += `<div class="search-group-label"><span>Popular Categories &amp; Materials</span></div>`;
      html += `<div class="search-chip-row">${POPULAR_SEARCHES.map(q => `<a href="/products?search=${encodeURIComponent(q)}" class="search-quick-chip">${escapeHtml(q)}</a>`).join('')}</div>`;
      dropdown.innerHTML = html;
      dropdown.classList.add('active');
    }

    dropdown.addEventListener('click', ev => {
      if (ev.target.closest('[data-toggle-history]') && window.SahuSmartSearch) {
        ev.preventDefault();
        window.SahuSmartSearch.setHistoryEnabled(!window.SahuSmartSearch.isHistoryEnabled());
        showEmptyFocusDropdown();
        return;
      }
      const rmBtn = ev.target.closest('[data-rm-recent]');
      if (rmBtn && window.SahuSmartSearch) {
        ev.preventDefault();
        window.SahuSmartSearch.removeRecentSearch(rmBtn.dataset.rmRecent);
        showEmptyFocusDropdown();
        return;
      }
      if (ev.target.closest('[data-clear-history]') && window.SahuSmartSearch) {
        ev.preventDefault();
        window.SahuSmartSearch.clearRecentSearches();
        showEmptyFocusDropdown();
      }
    });

    let searchTimer;
    input.addEventListener('focus', () => {
      if (!catalogRequest) loadGlobalCatalog();
      if (!input.value.trim()) showEmptyFocusDropdown();
    });

    input.addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(async () => {
        const rawQuery = e.target.value.trim();
        const query = rawQuery.toLowerCase();
        if (!query) {
          showEmptyFocusDropdown();
          return;
        }

        const ss = window.SahuSmartSearch;
        const [list] = await Promise.all([loadGlobalCatalog(), ss?.loadAliases()]);
        if (e.target.value.trim() !== rawQuery) return;
        const allMatches = ss
          ? ss.searchProducts(list, rawQuery)
          : list.filter(item => !item.catalogueHidden && (
              item.name.toLowerCase().includes(query) ||
              item.category.toLowerCase().includes(query) ||
              (item.brand && item.brand.toLowerCase().includes(query))
            ));
        const matches = allMatches.slice(0, 6);

        if (!matches.length) {
          const didYouMean = ss ? ss.suggestCorrection(rawQuery) : null;
          dropdown.innerHTML = `
            <div style="padding: 14px; text-align: center; color: #64748B; font-size: 0.85rem;">
              No exact match for "<strong>${escapeHtml(rawQuery)}</strong>".
              ${didYouMean ? `<div style="margin-top:6px;">Did you mean <a href="/products?search=${encodeURIComponent(didYouMean)}" style="color:#FF7900;font-weight:700;">"${escapeHtml(didYouMean)}"</a>?</div>` : ''}
            </div>
            <a class="search-view-all-link" href="/products?search=${encodeURIComponent(rawQuery)}">Search in Full Catalogue &rarr;</a>
          `;
          dropdown.classList.add('active');
          return;
        }

        const catMatches = [...new Set(allMatches.slice(0, 30).map(m => m.category))].slice(0, 3);
        const brandMatches = [...new Set(allMatches.slice(0, 30).map(m => m.brand).filter(Boolean))].slice(0, 3);

        let html = '';
        if (catMatches.length || brandMatches.length) {
          html += `<div class="search-group-label"><span>Categories &amp; Brands</span></div><div class="search-chip-row">`;
          catMatches.forEach(c => { html += `<a class="search-quick-chip" href="/products?search=${encodeURIComponent(c)}">${escapeHtml(c)}</a>`; });
          brandMatches.forEach(b => { html += `<a class="search-quick-chip" href="/products?brand=${encodeURIComponent(b)}">${escapeHtml(b)}</a>`; });
          html += `</div>`;
        }
        html += `<div class="search-group-label"><span>Matching Products (${allMatches.length})</span></div>`;
        html += matches.map(item => {
          let thumb = item.thumbnail || (item.images && item.images[0]) || item.image || '/assets/images/products/photo-unavailable.svg';
          if (thumb && !thumb.startsWith('/') && !thumb.startsWith('http') && !thumb.startsWith('data:')) thumb = '/' + thumb;
          const priceDisplay = item.price ? `₹${item.price.toLocaleString('en-IN')}/${item.unit}` : 'Contact for Price';
          return `
            <a class="search-suggestion-item" href="/product-details.html?id=${encodeURIComponent(item.id)}">
              <img src="${thumb}" alt="" width="44" height="44" class="search-suggestion-img">
              <div class="search-suggestion-info">
                <div class="search-suggestion-name">${highlightMatch(item.name, rawQuery)}</div>
                <div class="search-suggestion-category">${escapeHtml(item.brand || item.category)} &bull; ${priceDisplay}</div>
              </div>
            </a>
          `;
        }).join('');
        html += `<a class="search-view-all-link" href="/products?search=${encodeURIComponent(rawQuery)}">View All ${allMatches.length} Results &rarr;</a>`;

        dropdown.innerHTML = html;
        dropdown.classList.add('active');
      }, 120);
    });

    container.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        dropdown.classList.remove('active');
        input.focus();
      }
      if (event.key === 'ArrowDown' && dropdown.classList.contains('active') && event.target === input) {
        event.preventDefault();
        dropdown.querySelector('a')?.focus();
      }
    });

    const form = input.closest('form') || parentBox;
    const handleSearchSubmit = (e) => {
      if (e) e.preventDefault();
      const query = input.value.trim();
      if (query) {
        window.location.href = `/products?search=${encodeURIComponent(query)}`;
      }
    };

    form.addEventListener('submit', handleSearchSubmit);
  });

  // Mobile search toggle button listener
  const searchToggles = document.querySelectorAll('.mobile-search-toggle');
  searchToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const mobileBar = document.querySelector('.mobile-search-bar');
      if (mobileBar) {
        const isHidden = window.getComputedStyle(mobileBar).display === 'none';
        mobileBar.style.display = isHidden ? 'block' : 'none';
        if (isHidden) {
          const inp = mobileBar.querySelector('.search-input');
          if (inp) inp.focus();
        }
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.header-search') && !e.target.closest('.mobile-search-bar') && !e.target.closest('.mobile-search-toggle')) {
      document.querySelectorAll('.search-results-dropdown').forEach(d => d.classList.remove('active'));
    }
  });
}

function connectDrawer({ panel, opener, closer, backdrop, breakpoint, openClass, bodyClass }) {
  const mobile = matchMedia(breakpoint);
  const isOpen = () => panel.classList.contains(openClass);

  function close(restoreFocus = true) {
    if (!isOpen()) return;
    panel.classList.remove(openClass);
    panel.removeAttribute('aria-modal');
    panel.removeAttribute('role');
    backdrop.classList.remove('active');
    document.body.classList.remove(bodyClass);
    opener.setAttribute('aria-expanded', 'false');
    if (restoreFocus && mobile.matches) opener.focus({ preventScroll: true });
  }

  opener.addEventListener('click', () => {
    if (!mobile.matches) return;
    panel.classList.add(openClass);
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    backdrop.classList.add('active');
    document.body.classList.add(bodyClass);
    opener.setAttribute('aria-expanded', 'true');
    closer.focus({ preventScroll: true });
  });
  closer.addEventListener('click', () => close());
  backdrop.addEventListener('click', () => close());
  mobile.addEventListener('change', () => close(false));
  document.addEventListener('keydown', event => {
    if (!isOpen() || event.defaultPrevented) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
    if (event.key !== 'Tab') return;
    const controls = [...panel.querySelectorAll('a[href], button:not(:disabled), summary, input, select')]
      .filter(control => control.getClientRects().length && control.tabIndex >= 0);
    const first = controls[0];
    const last = controls.at(-1);
    if (!panel.contains(document.activeElement) || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  });
  return close;
}

function sitePagePath(path) {
  if (path === '/index.html') return '/';
  return path.replace(/\.html$/, '');
}

function normalizeLegacyPageUrl() {
  if (/^(127\.0\.0\.1|localhost)$/i.test(location.hostname)) return;
  const { pathname, search, hash } = location;
  if (!/^\/(?:index|about|bulk-enquiry|cart|checkout|construction-calculators|contact|enquiry|product-details|products)\.html$/.test(pathname)) return;
  history.replaceState(history.state, '', sitePagePath(pathname) + search + hash);
}

function updatePageCanonical(path) {
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  canonical.href = new URL(path, canonical.href).href;
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical.href);
}

function updatePrimaryNavigation(category) {
  const nav = document.getElementById('main-navigation');
  if (!nav) return;

  const page = sitePagePath(location.pathname);
  const isCatalogue = page === '/products';
  const currentCategory = category ?? (isCatalogue ? new URLSearchParams(location.search).get('category') || 'all' : '');
  const parentCategory = ({ simpolo: 'tiles', aggregate: 'sand' })[currentCategory] || currentCategory;
  const showroom = page === '/about' && location.hash === '#showroom-gallery';
  const categories = nav.querySelector('.mobile-nav-categories');

  function markCurrent(link, current) {
    if (current) link.setAttribute('aria-current', current);
    else link.removeAttribute('aria-current');
  }

  for (const link of nav.querySelectorAll('.nav-list > .nav-item > .nav-link, .nav-link-group > .nav-link')) {
    const url = new URL(link.href);
    const linkCategory = url.searchParams.get('category');
    const linkPage = sitePagePath(url.pathname);
    let current;
    if (linkCategory && linkCategory === parentCategory) {
      current = isCatalogue && linkCategory === currentCategory ? 'page' : 'location';
    } else if (!linkCategory && linkPage === page && (!url.hash || url.hash === location.hash)) {
      current = showroom && !url.hash ? 'location' : 'page';
    }
    markCurrent(link, current);
  }

  for (const link of nav.querySelectorAll('.dropdown-menu a, .mobile-nav-categories a')) {
    const url = new URL(link.href);
    const linkPage = sitePagePath(url.pathname);
    const linkCategory = url.searchParams.get('category') || 'all';
    const isCategory = linkPage === '/products' && currentCategory === linkCategory;
    const isAbout = linkPage === '/about' && page === '/about' && url.hash === location.hash;
    const isCalculator = page === '/construction-calculators' && linkPage === page && url.search === location.search;
    markCurrent(link, isCategory ? (isCatalogue ? 'page' : 'location') : (isAbout || isCalculator ? 'page' : ''));
  }

  if (categories && categories.dataset.category !== currentCategory) {
    categories.dataset.category = currentCategory;
    categories.open = Boolean(categories.querySelector('[aria-current]'));
  }
}

function initNavigationDropdowns(list) {
  const desktop = matchMedia('(width >= 768px)');
  const dropdowns = [
    ['tiles', '/products', 'tiles', 'Tiles options'],
    ['aggregates', '/products', 'sand', 'Sand and aggregate options'],
    ['calculators', '/construction-calculators', null, 'Calculator options', true],
    ['about', '/about', null, 'About Sahu Traders options']
  ];
  const links = [...list.querySelectorAll(':scope > .nav-item > a.nav-link')];
  let active;
  let hoverTimeout;

  function close() {
    clearTimeout(hoverTimeout);
    if (!active) return;
    active.item.classList.remove('dropdown-open');
    active.menu.hidden = true;
    active.button.setAttribute('aria-expanded', 'false');
    active = undefined;
  }

  function open(dropdown, manual) {
    if (!desktop.matches && !dropdown.onMobile) return;
    close();
    dropdown.item.classList.add('dropdown-open');
    dropdown.menu.hidden = false;
    dropdown.button.setAttribute('aria-expanded', 'true');
    active = { ...dropdown, manual };
  }

  for (const [id, path, category, label, onMobile = false] of dropdowns) {
    const link = links.find(anchor => {
      const url = new URL(anchor.href);
      return sitePagePath(url.pathname) === path && url.searchParams.get('category') === category;
    });
    if (!link) continue;
    const item = link.parentElement;
    const menu = item.querySelector('.dropdown-menu');
    if (!menu) continue;
    menu.id = `nav-${id}`;
    menu.hidden = true;
    const group = document.createElement('div');
    group.className = 'nav-link-group';
    link.replaceWith(group);
    group.append(link);
    group.insertAdjacentHTML('beforeend', `<button class="nav-disclosure" type="button" aria-label="${label}" aria-expanded="false" aria-controls="nav-${id}"></button>`);
    const button = group.querySelector('button');
    if (onMobile) button.classList.add('nav-disclosure-mobile');
    const caret = link.querySelector('.arrow-down');
    if (caret) {
      caret.setAttribute('aria-hidden', 'true');
      button.append(caret);
    }
    const dropdown = { item, button, menu, onMobile };

    item.addEventListener('pointerenter', event => {
      clearTimeout(hoverTimeout);
      if (desktop.matches && event.pointerType === 'mouse' && active?.item !== item && !active?.manual) open(dropdown, false);
    });
    item.addEventListener('pointerleave', () => {
      if (active?.item === item && !active.manual && !item.contains(document.activeElement)) {
        hoverTimeout = setTimeout(close, 150);
      }
    });
    item.addEventListener('focusout', event => {
      if (active?.item === item && !item.contains(event.relatedTarget)) close();
    });
    button.addEventListener('click', () => {
      if (active?.item === item && active.manual) close();
      else open(dropdown, true);
    });
    button.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      open(dropdown, true);
      menu.querySelector('a').focus();
    });
  }

  desktop.addEventListener('change', close);
  document.addEventListener('pointerdown', event => {
    if (active && !active.item.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !active) return;
    event.preventDefault();
    const { item, button } = active;
    close();
    if (item.contains(document.activeElement)) button.focus();
  });
}

function initPrimaryNavigation() {
  const opener = document.querySelector('.mobile-menu-btn');
  const panel = document.querySelector('.main-nav');
  if (!opener || !panel) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'nav-backdrop';
  document.body.append(backdrop);
  const header = document.createElement('div');
  header.className = 'mobile-close-btn';
  header.innerHTML = '<img src="/assets/images/branding/logo-inverse.svg" alt="Sahu Traders" width="170" height="34"><button type="button" aria-label="Close navigation"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  panel.prepend(header);
  for (const icon of panel.querySelectorAll('svg')) {
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
  }

  const list = panel.querySelector('.nav-list');
  const categoryGroup = document.createElement('li');
  categoryGroup.className = 'nav-item mobile-only-nav';
  categoryGroup.innerHTML = '<details class="mobile-nav-categories"><summary>Product Categories</summary><ul><li><a class="nav-link" href="/products.html">All Materials</a></li><li><a class="nav-link" href="/products.html?category=simpolo">Simpolo Tiles</a></li></ul></details>';
  const categoryList = categoryGroup.querySelector('ul');
  list.querySelectorAll(':scope > .nav-item > a[href*="category="]').forEach(link => {
    const navItem = link.closest('.nav-item');
    navItem.classList.add('desktop-category');
    const item = document.createElement('li');
    const copy = link.cloneNode(true);
    copy.querySelector('.arrow-down')?.remove();
    const category = new URL(copy.href).searchParams.get('category');
    if (category === 'sand') {
      const span = copy.querySelector('span');
      if (span) span.textContent = 'Sand (Balu)';
      else copy.textContent = 'Sand (Balu)';
    }
    item.append(copy);
    categoryList.append(item);
    if (category === 'sand') {
      categoryList.insertAdjacentHTML('beforeend', '<li><a class="nav-link" href="/products.html?category=aggregate">Aggregate (Gitti)</a></li>');
    }
  });
  list.firstElementChild.after(categoryGroup);
  list.insertAdjacentHTML('beforeend', '<li class="nav-item mobile-only-nav"><a class="nav-link" href="/about.html#showroom-gallery">Showroom</a></li><li class="nav-item mobile-only-nav"><a class="nav-link" href="/enquiry.html">Send an Enquiry</a></li>');
  for (const link of list.querySelectorAll('a[href^="/"]')) {
    const href = link.getAttribute('href');
    const staticHref = href.replace(/^\/(products|construction-calculators|bulk-enquiry|about|contact|enquiry)(?=[?#]|$)/, '/$1.html');
    if (href !== staticHref) link.setAttribute('href', staticHref);
  }
  initNavigationDropdowns(list);
  updatePrimaryNavigation();
  if (sitePagePath(location.pathname) === '/about') {
    window.addEventListener('hashchange', () => updatePrimaryNavigation());
  }

  const actions = document.createElement('div');
  actions.className = 'mobile-drawer-actions';
  actions.innerHTML = '<div class="mobile-drawer-business"><strong>Kothia, Samastipur, Bihar – 848122</strong><span class="live-date-text"></span><span class="live-clock-time"></span><span data-business-status></span><span>Mon–Sun 8:00 AM–10:00 PM · Delivery Across Bihar</span><span>Proprietors Manoj &amp; Rahul</span></div><a href="tel:+919430047804" class="mobile-drawer-btn call">Call +91 94300 47804</a><a href="https://wa.me/919430047804" target="_blank" rel="noopener noreferrer" class="mobile-drawer-btn whatsapp">Chat on WhatsApp</a>';
  const directions = document.querySelector('.top-location-item[data-business-map]')?.cloneNode(false);
  if (directions) {
    directions.className = 'mobile-drawer-btn directions';
    directions.textContent = 'Get Directions';
    actions.append(directions);
  }
  panel.append(actions);

  const close = connectDrawer({
    panel, opener, closer: header.querySelector('button'), backdrop,
    breakpoint: '(width < 768px)', openClass: 'mobile-active', bodyClass: 'nav-drawer-open'
  });
  panel.addEventListener('click', event => {
    if (event.target.closest('a[href]')) close();
  });
}

let businessConfigRequest;

function loadBusinessConfig() {
  businessConfigRequest ??= fetch('/data/business.json')
    .then(response => response.ok ? response.json() : null)
    .catch(() => null);
  return businessConfigRequest;
}

async function initBusinessLocation() {
  const business = await loadBusinessConfig();
  if (!business?.googleMapsUrl) return;
  document.querySelectorAll('[data-business-map]').forEach(link => {
    link.href = business.googleMapsUrl;
  });
  const rating = document.querySelector('[data-google-rating]');
  const value = business.googleMapsRating;
  if (rating && Number.isFinite(value) && value >= 1 && value <= 5) {
    rating.textContent = `${value.toFixed(1)} / 5`;
    if (business.googleMapsRatingVerifiedOn) rating.title = `Checked ${business.googleMapsRatingVerifiedOn}`;
    rating.hidden = false;
  }
}

function initLiveClock() {
  const dateFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  const toMinutes = time => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };
  let opens = '08:00';
  let closes = '22:00';
  loadBusinessConfig().then(business => {
    if (!business) return;
    opens = business.openingTime || opens;
    closes = business.closingTime || closes;
    updateClock();
  });

  function updateClock() {
    const { weekday, day, month, year, hour, minute, second } = Object.fromEntries(
      dateFormat.formatToParts(new Date()).map(({ type, value }) => [type, value])
    );
    const fullDateStr = `${weekday}, ${day} ${month} ${year}`;
    const ampm = Number(hour) >= 12 ? 'PM' : 'AM';
    const displayHours = String(Number(hour) % 12 || 12).padStart(2, '0');
    const timeStr = `${displayHours}:${minute}:${second} ${ampm} (IST)`;
    const currentMinutes = toMinutes(`${hour}:${minute}`);
    const openingMinutes = toMinutes(opens);
    const isOpen = currentMinutes >= openingMinutes && currentMinutes < toMinutes(closes);
    const openingHour = Math.floor(openingMinutes / 60);
    const opensLabel = `${openingHour % 12 || 12}:${opens.slice(3)} ${openingHour >= 12 ? 'PM' : 'AM'}`;

    // Update Date & compact live time elements
    const shortTimeStr = `${displayHours}:${minute} ${ampm}`;
    const dateEls = document.querySelectorAll('.live-date-text, #liveDateText');
    dateEls.forEach(el => {
      el.textContent = fullDateStr;
    });
    document.querySelectorAll('.live-time-short, #liveTimeShort').forEach(el => {
      el.textContent = shortTimeStr;
    });

    const clockTimeEls = document.querySelectorAll('.live-clock-time, #liveClockTime');
    const clockStatusEls = document.querySelectorAll('.live-clock-status, #liveClockStatus');
    const badgeWraps = document.querySelectorAll('.live-clock-badge, #topLiveClockWrap');

    clockTimeEls.forEach(el => {
      el.textContent = timeStr;
    });

    clockStatusEls.forEach(el => {
      if (isOpen) {
        el.textContent = '• Open Now';
      } else if (currentMinutes < openingMinutes) {
        el.textContent = `• Opens ${opensLabel}`;
      } else {
        el.textContent = `• Closed (Opens ${opensLabel})`;
      }
    });

    document.querySelectorAll('[data-business-status]').forEach(el => {
      const status = isOpen ? 'Open Now' : 'Closed';
      if (el.textContent !== status) el.textContent = status;
    });

    badgeWraps.forEach(wrap => {
      if (isOpen) {
        wrap.classList.remove('closed');
      } else {
        wrap.classList.add('closed');
      }
    });
  }

  updateClock();
  setInterval(updateClock, 1000);
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

function initFeaturedProducts() {
  const track = document.getElementById('featuredCarouselTrack');
  const prevBtn = document.getElementById('featuredPrevBtn');
  const nextBtn = document.getElementById('featuredNextBtn');
  if (!track || !prevBtn || !nextBtn) return;

  function updateControls() {
    const max = track.scrollWidth - track.clientWidth;
    prevBtn.hidden = nextBtn.hidden = max < 4;
    prevBtn.disabled = track.scrollLeft < 2;
    nextBtn.disabled = track.scrollLeft >= max - 2;
  }

  const move = direction => track.scrollBy({
    left: direction * track.clientWidth,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  });
  prevBtn.addEventListener('click', () => move(-1));
  nextBtn.addEventListener('click', () => move(1));
  track.addEventListener('scroll', updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(track);
  updateControls();

  const shortlist = window.SahuSmartExp;
  if (shortlist) {
    for (const button of track.querySelectorAll('[data-save-id]')) {
      button.hidden = false;
      button.addEventListener('click', () => shortlist.toggleSaved(button.dataset.saveId));
    }
    shortlist.syncSavedButtons();
  }
}

function initSiteFooter() {
  const footer = document.querySelector('.site-footer');
  if (!footer) return;

  const year = new Intl.DateTimeFormat('en-IN', { year: 'numeric', timeZone: 'Asia/Kolkata' });
  footer.querySelector('[data-footer-year]').textContent = year.format(new Date());

  const desktop = matchMedia('(min-width: 700px)');
  const accordions = footer.querySelectorAll('.footer-accordion');
  const syncAccordions = () => accordions.forEach(accordion => { accordion.open = desktop.matches; });
  syncAccordions();
  desktop.addEventListener('change', syncAccordions);
}

function initProprietorLabel() {
  document.querySelectorAll('a.top-proprietor-item').forEach(link => {
    const label = document.createElement('div');
    label.className = link.className;
    label.replaceChildren(...link.childNodes);
    link.replaceWith(label);
  });
}

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  initProprietorLabel();
  normalizeLegacyPageUrl();
  initHeroSlider();
  initSiteFooter();
  initPrimaryNavigation();
  initLiveClock();
  initBusinessLocation();
  initSearch();
  initFeaturedProducts();
  if (window.SahuAssetLoader) {
    SahuAssetLoader.observePrefetch(
      document.querySelectorAll('.featured-brands-section, #showroom-gallery, .featured-carousel-track'),
      section => [...section.querySelectorAll('img[data-src], img[src]')].slice(0, 8).map(img => img.dataset.src || img.getAttribute('src'))
    );
  }
});

window.addEventListener('storage', event => {
  if (event.key === 'sahu_cart' || event.key === null) updateCartBadge();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) updateCartBadge();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
