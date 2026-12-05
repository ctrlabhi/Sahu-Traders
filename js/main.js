/**
 * SAHU TRADERS - MAIN GLOBAL JAVASCRIPT ENGINE
 * Handles: Slider, Dynamic Search, Mobile Menu, Enquiry Cart State, WhatsApp Integration
 */

// Cache of Centralized Products loaded from data/products.json
let GLOBAL_CATALOG = [];
let catalogRequest;
let featuredRequest;

function loadGlobalCatalog() {
  catalogRequest ??= fetch('data/products.json')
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

function loadFeaturedCatalog() {
  if (GLOBAL_CATALOG.length > 0) return Promise.resolve(GLOBAL_CATALOG);
  featuredRequest ??= fetch('data/featured-products.json')
    .then(response => {
      if (!response.ok) throw new Error(`Featured HTTP ${response.status}`);
      return response.json();
    })
    .then(products => {
      if (!GLOBAL_CATALOG.length) GLOBAL_CATALOG = products;
      return products;
    })
    .catch(() => loadGlobalCatalog());
  return featuredRequest;
}

function productImageNote(image, product) {
  if (image?.endsWith('/photo-unavailable.svg')) return 'Model photo unavailable';
  if (product?.imageProvenance) return product.imageProvenance;
  if (product?.cement?.photo === 'manufacturer') return 'Manufacturer packaging';
  return image?.includes('/products/tiles/tile-') ? 'Illustrative tile sample' : 'Representative image';
}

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

// Enquiry Cart Management via localStorage
const CartManager = {
  getCart() {
    try {
      const stored = localStorage.getItem('sahu_cart');
      return stored ? JSON.parse(stored) : [];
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
    const existingIndex = cart.findIndex(p => p.id === productId && (p.variant || '') === variantLabel);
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
    window.location.href = 'checkout.html?mode=buynow';
  },

  removeItem(productId) {
    let cart = this.getCart();
    cart = cart.filter(p => p.id !== productId);
    this.saveCart(cart);
  },

  updateQuantity(productId, quantity) {
    let cart = this.getCart();
    const target = cart.find(p => p.id === productId);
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

  updateBadge() {
    const lineCount = this.getCount();
    const badges = document.querySelectorAll('.cart-badge');
    badges.forEach(badge => {
      badge.textContent = lineCount > 99 ? '99+' : lineCount;
      badge.closest('a')?.setAttribute('aria-label', `View Shopping Cart, ${lineCount} ${lineCount === 1 ? 'item' : 'items'}`);
      badge.style.display = 'flex';
    });
  }
};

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
    ${showViewCart ? '<a href="cart.html" class="toast-cart-link">View Cart</a>' : ''}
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
  const controls = slider.querySelector('.slider-dots');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.className = 'slider-pause';
  controls.append(pause);

  let current = 0;
  let timer;
  let paused = motion.matches;
  let hovering = false;
  let touchStart;

  function hydrateSlide(idx) {
    const slide = slides[(idx + slides.length) % slides.length];
    if (!slide) return;
    slide.querySelectorAll('img[data-src]').forEach(img => {
      if (img.dataset.srcset) {
        img.srcset = img.dataset.srcset;
        img.removeAttribute('data-srcset');
      }
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    });
  }

  function schedule() {
    clearTimeout(timer);
    if (paused || hovering || slider.contains(document.activeElement) || document.hidden) return;
    timer = setTimeout(() => show(current + 1), current === 0 ? 12000 : 8000);
  }

  function show(index) {
    current = (index + slides.length) % slides.length;
    hydrateSlide(current);
    hydrateSlide(current + 1);
    slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-current', String(i === current));
    });
    schedule();
  }

  setTimeout(() => hydrateSlide(1), 2500);

  function setPaused(value) {
    paused = value;
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    schedule();
  }

  slider.querySelector('.slider-control-btn.prev')?.addEventListener('click', () => show(current - 1));
  slider.querySelector('.slider-control-btn.next')?.addEventListener('click', () => show(current + 1));
  dots.forEach((dot, index) => dot.addEventListener('click', () => show(index)));
  pause.addEventListener('click', () => setPaused(!paused));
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
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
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

    let searchTimer;
    input.addEventListener('focus', () => {
      if (!catalogRequest) loadGlobalCatalog();
    }, { once: true });

    input.addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(async () => {
        const query = e.target.value.trim().toLowerCase();
        if (!query) {
          dropdown.classList.remove('active');
          dropdown.innerHTML = '';
          return;
        }

        if (!catalogRequest) await loadGlobalCatalog();
        const list = GLOBAL_CATALOG.length ? GLOBAL_CATALOG : [];
        const matches = list.filter(item => !item.catalogueHidden && (
          item.name.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          (item.collection && item.collection.toLowerCase().includes(query)) ||
          (item.modelCode && item.modelCode.toLowerCase().includes(query)) ||
          (item.searchKeywords && item.searchKeywords.some(k => k.toLowerCase().includes(query))) ||
          (item.brand && item.brand.toLowerCase().includes(query))
        )).slice(0, 6);

      if (!matches.length) {
        dropdown.innerHTML = `
          <div style="padding: 14px; text-align: center; color: #64748B; font-size: 0.85rem;">
            No materials found for "<strong>${escapeHtml(query)}</strong>"
          </div>
        `;
        dropdown.classList.add('active');
        return;
      }

      dropdown.innerHTML = matches.map(item => {
        const thumb = (item.images && item.images[0]) ? item.images[0] : (item.image || 'assets/images/categories/cat-tiles.webp');
        const priceDisplay = item.price ? `Rs. ${item.price}/${item.unit}` : 'Contact for Price';
        return `
          <a class="search-suggestion-item" href="product-details.html?id=${encodeURIComponent(item.id)}">
            <img src="${thumb}" alt="" width="44" height="44" class="search-suggestion-img">
            <div class="search-suggestion-info">
              <div class="search-suggestion-name">${escapeHtml(item.name)}</div>
              <div class="search-suggestion-category">${escapeHtml(item.category)} • ${priceDisplay}</div>
            </div>
          </a>
        `;
      }).join('');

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
        window.location.href = `products.html?search=${encodeURIComponent(query)}`;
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
    if (!isOpen()) return;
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

function initMobileMenu() {
  const opener = document.querySelector('.mobile-menu-btn');
  const panel = document.querySelector('.main-nav');
  if (!opener || !panel) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'nav-backdrop';
  document.body.append(backdrop);
  const header = document.createElement('div');
  header.className = 'mobile-close-btn';
  header.innerHTML = '<img src="assets/images/branding/logo-inverse.svg" alt="Sahu Traders" width="170" height="34"><button type="button" aria-label="Close navigation"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  panel.prepend(header);

  const list = panel.querySelector('.nav-list');
  const categoryGroup = document.createElement('li');
  categoryGroup.className = 'nav-item mobile-only-nav';
  categoryGroup.innerHTML = '<details class="mobile-nav-categories"><summary>Product Categories</summary><ul><li><a class="nav-link" href="products.html">All Materials</a></li><li><a class="nav-link" href="products.html?category=simpolo">Simpolo Tiles</a></li></ul></details>';
  const categoryList = categoryGroup.querySelector('ul');
  list.querySelectorAll('a[href*="category="]').forEach(link => {
    const navItem = link.closest('.nav-item');
    navItem.classList.add('desktop-category');
    const item = document.createElement('li');
    const copy = link.cloneNode(true);
    const category = new URL(copy.href).searchParams.get('category');
    if (category === 'sand') {
      copy.querySelector('span').textContent = 'Sand (Balu)';
    }
    item.append(copy);
    categoryList.append(item);
    if (category === 'sand') {
      categoryList.insertAdjacentHTML('beforeend', '<li><a class="nav-link" href="products.html?category=aggregate">Aggregate (Gitti)</a></li>');
      navItem.insertAdjacentHTML('beforeend', '<ul class="dropdown-menu"><li class="dropdown-item"><a href="products.html?category=sand">Sand (Balu)</a></li><li class="dropdown-item"><a href="products.html?category=aggregate">Aggregate (Gitti)</a></li></ul>');
    } else if (category === 'tiles') {
      navItem.insertAdjacentHTML('beforeend', '<ul class="dropdown-menu"><li class="dropdown-item"><a href="products.html?category=tiles">All Tiles</a></li><li class="dropdown-item"><a href="products.html?category=simpolo">Simpolo Tiles</a></li></ul>');
    }
  });
  list.firstElementChild.after(categoryGroup);
  const selected = new URLSearchParams(location.search).get('category');
  [...categoryList.querySelectorAll('a')].find(link => selected && new URL(link.href).searchParams.get('category') === selected)?.setAttribute('aria-current', 'page');
  if (!list.querySelector('a[href*="showroom-gallery"]')) {
    list.insertAdjacentHTML('beforeend', '<li class="nav-item mobile-only-nav"><a class="nav-link" href="about.html#showroom-gallery">Showroom</a></li>');
  }
  for (const [href, label] of [['about.html', 'About Us'], ['contact.html', 'Contact Us'], ['enquiry.html', 'Send an Enquiry']]) {
    if (!list.querySelector(`a[href="${href}"]`)) {
      list.insertAdjacentHTML('beforeend', `<li class="nav-item mobile-only-nav"><a class="nav-link" href="${href}">${label}</a></li>`);
    }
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
    breakpoint: '(width < 1024px)', openClass: 'mobile-active', bodyClass: 'nav-drawer-open'
  });
  panel.addEventListener('click', event => {
    if (event.target.closest('a[href]')) close();
  });
}

let businessConfigRequest;

function loadBusinessConfig() {
  businessConfigRequest ??= fetch('data/business.json')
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

    // Update Date elements
    const dateEls = document.querySelectorAll('.live-date-text, #liveDateText');
    dateEls.forEach(el => {
      el.textContent = fullDateStr;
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

  if (track && prevBtn && nextBtn) {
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
  }

  document.querySelectorAll('.featured-product-card').forEach(card => {
    const minusBtn = card.querySelector('.qty-btn.minus');
    const plusBtn = card.querySelector('.qty-btn.plus');
    const input = card.querySelector('.qty-input');
    const addBtn = card.querySelector('.featured-add-cart-btn');
    const productId = card.dataset.productId;
    const product = GLOBAL_CATALOG.find(item => item.id === productId);
    if (!product) return;
    const image = card.querySelector('img');
    const badge = card.querySelector('.featured-card-badge');
    const price = card.querySelector('.featured-card-price');
    const priceTag = card.querySelector('.featured-card-indicative');
    const body = card.querySelector('.featured-card-body');
    const note = document.createElement('p');
    const subtotal = document.createElement('p');
    const initialQuantity = product.minimumQuantity || 1;
    const hasPrice = product.price != null;

    card.querySelector('.featured-card-title a').textContent = product.name;
    image.src = product.thumbnail || product.images?.[0] || product.image;
    image.alt = '';
    image.closest('a').setAttribute('aria-label', `View ${product.name}`);
    badge.textContent = product.brandStatus === 'confirmed' ? product.brand : (product.subcategory || product.category);
    badge.style.removeProperty('visibility');
    price.textContent = hasPrice ? `₹ ${product.price.toLocaleString('en-IN')} / ${product.unit}` : 'Contact for Price';
    priceTag.hidden = !hasPrice;
    note.className = 'product-image-note';
    note.textContent = productImageNote(image.getAttribute('src'), product);
    body.prepend(note);
    subtotal.className = 'card-subtotal-text';
    subtotal.hidden = !hasPrice;
    body.insertBefore(subtotal, card.querySelector('.featured-card-qty-row'));
    input.value = initialQuantity;

    function updateSubtotal() {
      if (hasPrice) subtotal.textContent = `Est. subtotal ₹ ${(product.price * normalizeQuantity(input.value, initialQuantity, product.unit)).toLocaleString('en-IN')}`;
    }
    function setQuantity(value) {
      input.value = normalizeQuantity(value, initialQuantity, product.unit);
      updateSubtotal();
    }
    updateSubtotal();

    const stepDelta = isDecimalUnit(product.unit) && String(product.unit).toLowerCase() === 'ton' ? 0.5 : 1;
    minusBtn.addEventListener('click', () => setQuantity(normalizeQuantity(input.value, initialQuantity, product.unit) - stepDelta));
    plusBtn.addEventListener('click', () => setQuantity(normalizeQuantity(input.value, initialQuantity, product.unit) + stepDelta));
    input.addEventListener('input', updateSubtotal);
    input.addEventListener('change', () => setQuantity(input.value));
    addBtn.addEventListener('click', () => CartManager.addItem(productId, normalizeQuantity(input.value, initialQuantity, product.unit)));

    let buyNowBtn = card.querySelector('.featured-buy-now-btn');
    if (buyNowBtn) {
      buyNowBtn.addEventListener('click', () => CartManager.buyNow(productId, normalizeQuantity(input.value, initialQuantity, product.unit)));
    }
  });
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

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', async () => {
  initSiteFooter();
  initMobileMenu();
  initLiveClock();
  initBusinessLocation();
  CartManager.updateBadge();
  initHeroSlider();
  initSearch();
  if (document.getElementById('featuredProductsGrid')) {
    await loadFeaturedCatalog();
    initFeaturedProducts();
  }
});
