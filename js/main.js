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

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.header-search') && !e.target.closest('.mobile-search-bar')) {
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

  if (openBtn && nav) {
    openBtn.addEventListener('click', () => {
      nav.classList.add('mobile-active');
      backdrop.classList.add('active');
    });

    backdrop.addEventListener('click', () => {
      nav.classList.remove('mobile-active');
      backdrop.classList.remove('active');
    });

    let closeBtn = nav.querySelector('.mobile-close-btn');
    if (!closeBtn) {
      closeBtn = document.createElement('div');
      closeBtn.className = 'mobile-close-btn';
      closeBtn.innerHTML = `
        <span>Sahu Traders Menu</span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      `;
      nav.insertBefore(closeBtn, nav.firstChild);
    }

    closeBtn.addEventListener('click', () => {
      nav.classList.remove('mobile-active');
      backdrop.classList.remove('active');
    });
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

function initLiveClock() {
  function updateClock() {
    const now = new Date();
    
    // Live Date formatting: e.g. "Monday, 30 Nov 2026"
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dayOfWeek = dayNames[now.getDay()];
    const dateNum = now.getDate();
    const month = monthNames[now.getMonth()];
    const year = now.getFullYear();
    const fullDateStr = `${dayOfWeek}, ${dateNum} ${month} ${year}`;
    const shortDateStr = `${dayOfWeek.slice(0,3)}, ${dateNum} ${month}`;

    // Format 12-hour time with padded hours, minutes, seconds and AM/PM
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = String(hours % 12 || 12).padStart(2, '0');
    const timeStr = `${displayHours}:${minutes}:${seconds} ${ampm}`;

    // Sahu Traders Operating Hours: 8:00 AM to 10:00 PM (08:00 - 22:00) every day (Mon-Sun)
    const currentDecimalHour = hours + (now.getMinutes() / 60);
    const isOpen = (currentDecimalHour >= 8.0 && currentDecimalHour < 22.0);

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
      } else if (currentDecimalHour < 8.0) {
        el.textContent = '• Opens 8:00 AM';
      } else {
        el.textContent = '• Closed (Opens 8:00 AM)';
      }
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

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', async () => {
  initLiveClock();
  await loadGlobalCatalog();
  CartManager.updateBadge();
  initHeroSlider();
  initSearch();
  initMobileMenu();
});
