/**
 * SAHU TRADERS - MAIN GLOBAL JAVASCRIPT ENGINE
 * Handles: Slider, Dynamic Search, Mobile Menu, Enquiry Cart State, WhatsApp Integration
 */

// Cache of Centralized Products loaded from data/products.json
let GLOBAL_CATALOG = [];

async function loadGlobalCatalog() {
  try {
    const res = await fetch('data/products.json');
    GLOBAL_CATALOG = await res.json();
  } catch (e) {
    console.warn('Loading products.json failed, falling back to static items', e);
    if (typeof CATALOG_ITEMS !== 'undefined') {
      GLOBAL_CATALOG = CATALOG_ITEMS;
    }
  }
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

  addItem(productId, quantity = 1) {
    const item = (GLOBAL_CATALOG && GLOBAL_CATALOG.length) ? GLOBAL_CATALOG.find(p => p.id === productId) : null;
    let cart = this.getCart();
    const existingIndex = cart.findIndex(p => p.id === productId);
    const addQty = parseInt(quantity, 10) || 1;

    if (existingIndex > -1) {
      cart[existingIndex].quantity += addQty;
    } else if (item) {
      cart.push({
        id: item.id,
        name: item.name,
        category: item.category,
        brand: item.brand || 'Verified',
        price: item.price !== undefined ? item.price : null,
        unit: item.unit || 'Unit',
        image: (item.images && item.images[0]) ? item.images[0] : (item.image || 'assets/images/categories/cat-tiles.webp'),
        quantity: addQty
      });
    } else {
      cart.push({
        id: productId,
        name: productId,
        category: 'Materials',
        unit: 'Unit',
        price: null,
        image: 'assets/images/categories/cat-tiles.webp',
        quantity: addQty
      });
    }

    this.saveCart(cart);
    showToast(`Added to Enquiry Cart (${addQty} ${item ? item.unit || 'units' : 'units'})`);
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
      target.quantity = Math.max(1, parseInt(quantity, 10));
      this.saveCart(cart);
    }
  },

  clearCart() {
    localStorage.removeItem('sahu_cart');
    this.updateBadge();
  },

  getCount() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + item.quantity, 0);
  },

  updateBadge() {
    const count = this.getCount();
    const badges = document.querySelectorAll('.cart-badge');
    badges.forEach(badge => {
      badge.textContent = count;
      badge.style.display = 'flex';
    });
  }
};

// Toast Notification
function showToast(message) {
  let toast = document.querySelector('.toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF7800" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
    <span>${message}</span>
  `;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

// Hero Slider Implementation
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.slider-dot');
  const prevBtn = document.querySelector('.slider-control-btn.prev');
  const nextBtn = document.querySelector('.slider-control-btn.next');
  const sliderContainer = document.querySelector('.hero-slider-section');

  if (!slides.length) return;

  let currentSlide = 0;
  let slideInterval = null;
  const intervalTime = 6000;

  function goToSlide(index) {
    slides[currentSlide].classList.remove('active');
    if (dots[currentSlide]) dots[currentSlide].classList.remove('active');

    currentSlide = (index + slides.length) % slides.length;

    slides[currentSlide].classList.add('active');
    if (dots[currentSlide]) dots[currentSlide].classList.add('active');
  }

  function nextSlide() {
    goToSlide(currentSlide + 1);
  }

  function prevSlide() {
    goToSlide(currentSlide - 1);
  }

  if (nextBtn) nextBtn.addEventListener('click', nextSlide);
  if (prevBtn) prevBtn.addEventListener('click', prevSlide);

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => goToSlide(idx));
  });

  // Touch Swipe for Mobile
  let startX = 0;
  let endX = 0;
  if (sliderContainer) {
    sliderContainer.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    sliderContainer.addEventListener('touchend', (e) => {
      endX = e.changedTouches[0].clientX;
      if (startX - endX > 50) nextSlide();
      else if (endX - startX > 50) prevSlide();
    }, { passive: true });

    sliderContainer.addEventListener('mouseenter', () => clearInterval(slideInterval));
    sliderContainer.addEventListener('mouseleave', () => {
      clearInterval(slideInterval);
      slideInterval = setInterval(nextSlide, intervalTime);
    });
  }

  slideInterval = setInterval(nextSlide, intervalTime);
}

// Search System with Live Auto-Suggestions from products.json
function initSearch() {
  const searchInputs = document.querySelectorAll('.search-input');

  searchInputs.forEach(input => {
    const parentBox = input.closest('.search-box');
    const container = input.closest('.header-search') || parentBox.parentElement;

    let dropdown = container.querySelector('.search-results-dropdown');
    if (!dropdown) {
      dropdown = document.createElement('div');
      dropdown.className = 'search-results-dropdown';
      container.appendChild(dropdown);
    }

    input.addEventListener('input', (e) => {
      const query = e.target.value.trim().toLowerCase();
      if (!query) {
        dropdown.classList.remove('active');
        dropdown.innerHTML = '';
        return;
      }

      const list = GLOBAL_CATALOG.length ? GLOBAL_CATALOG : [];
      const matches = list.filter(item => 
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.searchKeywords && item.searchKeywords.some(k => k.toLowerCase().includes(query))) ||
        (item.brand && item.brand.toLowerCase().includes(query))
      ).slice(0, 6);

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
          <div class="search-suggestion-item" data-id="${item.id}" data-category="${item.categorySlug || 'tiles'}">
            <img src="${thumb}" alt="${escapeHtml(item.name)}" class="search-suggestion-img">
            <div class="search-suggestion-info">
              <div class="search-suggestion-name">${escapeHtml(item.name)}</div>
              <div class="search-suggestion-category">${escapeHtml(item.category)} • ${priceDisplay}</div>
            </div>
          </div>
        `;
      }).join('');

      dropdown.classList.add('active');
    });

    dropdown.addEventListener('click', (e) => {
      const itemEl = e.target.closest('.search-suggestion-item');
      if (itemEl) {
        const id = itemEl.dataset.id;
        window.location.href = `product-details.html?id=${id}`;
      }
    });

    const form = input.closest('form') || parentBox;
    const submitBtn = parentBox.querySelector('.search-btn');
    const handleSearchSubmit = (e) => {
      if (e) e.preventDefault();
      const query = input.value.trim();
      if (query) {
        window.location.href = `products.html?search=${encodeURIComponent(query)}`;
      }
    };

    if (submitBtn) submitBtn.addEventListener('click', handleSearchSubmit);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSearchSubmit(e);
    });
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

// Mobile Drawer Navigation
function initMobileMenu() {
  const openBtn = document.querySelector('.mobile-menu-btn');
  const nav = document.querySelector('.main-nav');
  let backdrop = document.querySelector('.nav-backdrop');

  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    document.body.appendChild(backdrop);
  }

  function openDrawer() {
    if (nav) nav.classList.add('mobile-active');
    if (backdrop) backdrop.classList.add('active');
    document.body.classList.add('nav-drawer-open');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    const firstFocusable = nav ? nav.querySelector('button, a') : null;
    if (firstFocusable) firstFocusable.focus();
  }

  function closeDrawer() {
    if (nav) nav.classList.remove('mobile-active');
    if (backdrop) backdrop.classList.remove('active');
    document.body.classList.remove('nav-drawer-open');
    if (openBtn) {
      openBtn.setAttribute('aria-expanded', 'false');
      openBtn.focus();
    }
  }

  if (openBtn && nav) {
    openBtn.addEventListener('click', openDrawer);
    backdrop.addEventListener('click', closeDrawer);

    // Escape key closes drawer
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('mobile-active')) {
        closeDrawer();
      }
    });

    // Close when tapping any link inside
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 1024) {
          closeDrawer();
        }
      });
    });

    let closeBtn = nav.querySelector('.mobile-close-btn');
    if (!closeBtn) {
      closeBtn = document.createElement('div');
      closeBtn.className = 'mobile-close-btn';
      closeBtn.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
          <img src="assets/images/branding/logo.svg" alt="Sahu Traders" style="height: 28px; width: auto;">
        </div>
        <button type="button" aria-label="Close mobile navigation menu" id="btnCloseNavDrawer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      `;
      nav.insertBefore(closeBtn, nav.firstChild);

      // Add Quick Action Call/WhatsApp buttons at bottom of drawer if not present
      if (!nav.querySelector('.mobile-drawer-actions')) {
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'mobile-drawer-actions';
        actionsDiv.innerHTML = `
          <div style="font-size: 0.76rem; color: #94A3B8; margin-bottom: 2px;">
            Proprietors: <strong>Manoj &amp; Rahul</strong>
          </div>
          <a href="tel:+919430047804" class="mobile-drawer-btn call">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span>Call: 94300 47804</span>
          </a>
          <a href="https://wa.me/919430047804" target="_blank" rel="noopener noreferrer" class="mobile-drawer-btn whatsapp">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M17.5 14.4c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.2.3-.4.1-.1.1-.2.2-.4.1-.1 0-.3 0-.4-.1-.1-.5-1.3-.7-1.8-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.5-.3z"/></svg>
            <span>Chat on WhatsApp</span>
          </a>
        `;
        const locationLink = document.querySelector('.top-location-item[data-business-map]');
        if (locationLink) {
          const directions = locationLink.cloneNode(true);
          directions.className = 'mobile-drawer-btn directions';
          directions.querySelector('.location-full').textContent = 'Get Directions';
          directions.querySelector('.location-short').remove();
          directions.querySelector('svg').setAttribute('aria-hidden', 'true');
          directions.addEventListener('click', closeDrawer);
          actionsDiv.appendChild(directions);
        }
        nav.appendChild(actionsDiv);
      }
    }

    const btnClose = nav.querySelector('#btnCloseNavDrawer') || closeBtn;
    btnClose.addEventListener('click', closeDrawer);
  }

  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    const link = item.querySelector('.nav-link');
    const submenu = item.querySelector('.dropdown-menu');
    if (submenu && link) {
      link.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024) {
          e.preventDefault();
          item.classList.toggle('open');
        }
      });
    }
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
    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -320, behavior: 'smooth' });
    });
    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: 320, behavior: 'smooth' });
    });
  }

  document.querySelectorAll('.featured-product-card').forEach(card => {
    const minusBtn = card.querySelector('.qty-btn.minus');
    const plusBtn = card.querySelector('.qty-btn.plus');
    const input = card.querySelector('.qty-input');
    const addBtn = card.querySelector('.featured-add-cart-btn');
    const productId = card.dataset.productId;

    if (minusBtn && input) {
      minusBtn.addEventListener('click', () => {
        let val = parseInt(input.value, 10) || 1;
        if (val > 1) {
          input.value = val - 1;
        }
      });
    }

    if (plusBtn && input) {
      plusBtn.addEventListener('click', () => {
        let val = parseInt(input.value, 10) || 1;
        input.value = val + 1;
      });
    }

    if (addBtn && input && productId) {
      addBtn.addEventListener('click', () => {
        const qty = parseInt(input.value, 10) || 1;
        CartManager.addItem(productId, qty);
      });
    }
  });
}

function initLazyMap() {
  const mapIframe = document.querySelector('.map-iframe-container iframe[data-src]');
  if (!mapIframe) return;

  const loadMap = () => {
    if (mapIframe.dataset.src && mapIframe.src !== mapIframe.dataset.src) {
      mapIframe.src = mapIframe.dataset.src;
    }
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          loadMap();
          obs.disconnect();
        }
      });
    }, { rootMargin: '300px' });
    observer.observe(mapIframe);
  } else {
    loadMap();
  }
}

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', async () => {
  initLiveClock();
  initMobileMenu();
  initBusinessLocation();
  initLazyMap();
  await loadGlobalCatalog();
  CartManager.updateBadge();
  initHeroSlider();
  initSearch();
  initFeaturedProducts();
});
