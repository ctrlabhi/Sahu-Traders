function initShowroomViewer() {
  const dialog = document.querySelector('.showroom-viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const photoLinks = [
    ...document.querySelectorAll(
      '.showroom-gallery-grid .showroom-photo, .showroom-preview-list .showroom-photo, .showroom-strip-grid .showroom-photo'
    )
  ];
  const gallery = dialog.querySelector('[data-viewer-grid]');
  const filtersBar = dialog.querySelector('[data-viewer-filters]');
  const singleViewer = dialog.querySelector('[data-viewer-single]');
  const stage = dialog.querySelector('[data-viewer-stage]');
  const canvas = dialog.querySelector('[data-viewer-canvas]');
  const singleImage = dialog.querySelector('[data-viewer-large]');
  const singleCaption = dialog.querySelector('[data-viewer-caption]');
  const counter = dialog.querySelector('[data-viewer-counter]');
  const backButton = dialog.querySelector('[data-viewer-back]');
  const closeButton = dialog.querySelector('[data-viewer-close]');
  const prevButton = dialog.querySelector('[data-viewer-prev]');
  const nextButton = dialog.querySelector('[data-viewer-next]');
  const zoomInButton = dialog.querySelector('[data-viewer-zoom-in]');
  const zoomOutButton = dialog.querySelector('[data-viewer-zoom-out]');
  const zoomResetButton = dialog.querySelector('[data-viewer-zoom-reset]');
  const fullscreenButton = dialog.querySelector('[data-viewer-fullscreen]');
  const thumbsBar = dialog.querySelector('[data-viewer-thumbs]');

  if (
    !gallery ||
    !filtersBar ||
    !singleViewer ||
    !stage ||
    !canvas ||
    !singleImage ||
    !singleCaption ||
    !counter ||
    !backButton ||
    !closeButton ||
    !prevButton ||
    !nextButton ||
    !zoomInButton ||
    !zoomOutButton ||
    !zoomResetButton ||
    !fullscreenButton ||
    !thumbsBar
  ) {
    return;
  }

  const pageTurnLayer = document.createElement('div');
  pageTurnLayer.className = 'showroom-viewer-page-turn';
  pageTurnLayer.setAttribute('aria-hidden', 'true');
  pageTurnLayer.hidden = true;
  stage.append(pageTurnLayer);

  const CATEGORY_ORDER = [
    'Tiles Display',
    'Bathroom & Sanitary',
    'Warehouse',
    'Building Materials'
  ];

  const preloadCache = new Map();
  let opener = null;
  let allPhotos = [];
  let filteredPhotos = [];
  let activeCategory = 'All Photos';
  let selectedIndex = -1;
  let closeTimer = null;
  let pageTurnTimer = 0;
  let isClosing = false;
  let savedScrollY = 0;
  let loadToken = 0;

  // Zoom & pan state
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  const MIN_ZOOM = 1;
  const MAX_ZOOM = 3.5;

  function collectPhotos() {
    return photoLinks
      .filter(link => (link.hasAttribute('data-gallery-only') || !link.closest('[hidden]')) && link.querySelector('img'))
      .map((link, idx) => {
        const img = link.querySelector('img');
        const width = Number(img.getAttribute('width')) || img.naturalWidth || 4;
        const height = Number(img.getAttribute('height')) || img.naturalHeight || 3;
        return {
          index: idx,
          link,
          href: link.href,
          thumbSrc: img.currentSrc || img.src,
          alt: img.alt || `Showroom photo ${idx + 1}`,
          category: link.dataset.galleryCategory || 'Showroom Interiors',
          width,
          height
        };
      });
  }

  function preloadImage(url) {
    if (!url) return Promise.resolve();
    if (preloadCache.has(url)) return preloadCache.get(url);

    const promise = new Promise(resolve => {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      const done = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(resolve);
        } else {
          resolve();
        }
      };
      if (img.complete) {
        done();
      } else {
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', resolve, { once: true });
      }
    });

    preloadCache.set(url, promise);
    return promise;
  }

  function prefetchNeighbors(idx) {
    if (!filteredPhotos.length) return;
    const prevIdx = (idx - 1 + filteredPhotos.length) % filteredPhotos.length;
    const nextIdx = (idx + 1) % filteredPhotos.length;
    preloadImage(filteredPhotos[prevIdx]?.href);
    preloadImage(filteredPhotos[nextIdx]?.href);
  }

  function updateTransform() {
    if (zoom <= 1) {
      panX = 0;
      panY = 0;
      canvas.classList.remove('is-zoomed');
    } else {
      const maxX = Math.max(0, (stage.clientWidth * (zoom - 1)) / 2);
      const maxY = Math.max(0, (stage.clientHeight * (zoom - 1)) / 2);
      panX = Math.max(-maxX, Math.min(maxX, panX));
      panY = Math.max(-maxY, Math.min(maxY, panY));
      canvas.classList.add('is-zoomed');
    }
    canvas.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(3)})`;
    zoomResetButton.textContent = `${Math.round(zoom * 100)}%`;
    zoomOutButton.disabled = zoom <= MIN_ZOOM;
    zoomInButton.disabled = zoom >= MAX_ZOOM;
  }

  function setZoom(nextZoom, resetPan = false) {
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
    if (resetPan || zoom === 1) {
      panX = 0;
      panY = 0;
    }
    updateTransform();
  }

  function buildFilters() {
    const counts = new Map();
    for (const p of allPhotos) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }

    const categories = ['All Photos', ...CATEGORY_ORDER.filter(cat => counts.has(cat))];
    for (const cat of counts.keys()) {
      if (!categories.includes(cat)) categories.push(cat);
    }

    const fragment = document.createDocumentFragment();
    for (const cat of categories) {
      const count = cat === 'All Photos' ? allPhotos.length : counts.get(cat) || 0;
      if (!count) continue;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'showroom-filter-pill';
      btn.dataset.category = cat;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(cat === activeCategory));

      const label = document.createElement('span');
      label.textContent = cat;

      const badge = document.createElement('span');
      badge.className = 'showroom-filter-count';
      badge.textContent = String(count);

      btn.append(label, badge);
      fragment.append(btn);
    }

    filtersBar.replaceChildren(fragment);
  }

  function renderGrid() {
    filteredPhotos =
      activeCategory === 'All Photos'
        ? [...allPhotos]
        : allPhotos.filter(p => p.category === activeCategory);

    const fragment = document.createDocumentFragment();
    filteredPhotos.forEach((photo, idx) => {
      const figure = document.createElement('figure');
      figure.className = 'showroom-viewer-card';
      figure.setAttribute('role', 'listitem');

      const imageButton = document.createElement('button');
      imageButton.type = 'button';
      imageButton.className = 'showroom-viewer-card-button';
      imageButton.dataset.photoIndex = String(idx);
      imageButton.setAttribute('aria-label', `View larger: ${photo.alt}`);

      const image = document.createElement('img');
      image.src = photo.thumbSrc;
      image.alt = '';
      image.width = photo.width;
      image.height = photo.height;
      image.style.aspectRatio = `${photo.width} / ${photo.height}`;
      image.loading = idx < 10 ? 'eager' : 'lazy';
      image.decoding = 'async';

      const caption = document.createElement('figcaption');
      const catTag = document.createElement('span');
      catTag.className = 'showroom-viewer-card-cat';
      catTag.textContent = photo.category;

      const title = document.createElement('span');
      title.className = 'showroom-viewer-card-title';
      title.textContent = photo.alt;

      caption.append(catTag, title);
      imageButton.append(image);
      figure.append(imageButton, caption);
      fragment.append(figure);
    });

    const masonry = document.createElement('div');
    masonry.className = 'showroom-viewer-masonry';
    masonry.append(fragment);
    gallery.replaceChildren(masonry);
    gallery.scrollTop = 0;

    if (activeCategory === 'All Photos') {
      counter.textContent = `${allPhotos.length} photos`;
    } else {
      counter.textContent = `${filteredPhotos.length} of ${allPhotos.length} photos`;
    }
  }

  function renderThumbStrip() {
    const fragment = document.createDocumentFragment();
    filteredPhotos.forEach((photo, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'showroom-viewer-thumb';
      if (idx === selectedIndex) btn.classList.add('is-active');
      btn.dataset.thumbIndex = String(idx);
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === selectedIndex));
      btn.setAttribute('aria-label', `Photo ${idx + 1}: ${photo.alt}`);

      const img = document.createElement('img');
      img.src = photo.thumbSrc;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';

      btn.append(img);
      fragment.append(btn);
    });
    thumbsBar.replaceChildren(fragment);
  }

  function syncActiveThumb() {
    const thumbs = thumbsBar.querySelectorAll('.showroom-viewer-thumb');
    thumbs.forEach((btn, idx) => {
      const active = idx === selectedIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      if (active) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });
  }

  function clearPageTurn() {
    window.clearTimeout(pageTurnTimer);
    pageTurnTimer = 0;
    pageTurnLayer.hidden = true;
    pageTurnLayer.replaceChildren();
  }

  function startPageTurn(fromSrc, toSrc, dir) {
    clearPageTurn();

    const sheet = document.createElement('div');
    sheet.className = `showroom-viewer-page-turn-sheet ${dir > 0 ? 'is-next' : 'is-prev'}`;

    const makeFace = (className, src) => {
      const face = document.createElement('div');
      face.className = `showroom-viewer-page-turn-face ${className}`;
      const image = new Image();
      image.src = src;
      image.alt = '';
      image.draggable = false;
      face.append(image);
      return face;
    };

    sheet.append(
      makeFace('showroom-viewer-page-turn-front', fromSrc),
      makeFace('showroom-viewer-page-turn-back', toSrc)
    );
    pageTurnLayer.replaceChildren(sheet);
    pageTurnLayer.hidden = false;
    void sheet.offsetWidth;
    sheet.classList.add('is-turning');

    const finish = () => {
      if (!sheet.isConnected) return;
      clearPageTurn();
    };
    sheet.addEventListener('animationend', finish, { once: true });
    pageTurnTimer = window.setTimeout(finish, 1600);
  }

  function showSinglePhoto(idx, dir = 0) {
    if (!filteredPhotos.length) return;
    selectedIndex = (idx + filteredPhotos.length) % filteredPhotos.length;
    const photo = filteredPhotos[selectedIndex];
    const token = ++loadToken;

    setZoom(1, true);
    dialog.classList.remove('is-ui-hidden');
    if (dir === 0) clearPageTurn();

    singleCaption.textContent = photo.alt;
    counter.textContent = `${selectedIndex + 1} / ${filteredPhotos.length}`;
    prevButton.disabled = filteredPhotos.length <= 1;
    nextButton.disabled = filteredPhotos.length <= 1;
    syncActiveThumb();

    // Keep current image visible until incoming image is decoded, or seed with thumbnail on initial open
    if (!singleImage.getAttribute('src')) {
      singleImage.src = photo.thumbSrc;
    }
    singleImage.alt = photo.alt;

    preloadImage(photo.href).then(() => {
      if (token !== loadToken) return;
      const fromSrc = singleImage.currentSrc || singleImage.src;
      singleImage.src = photo.href;
      const canAnimate = dir !== 0 && fromSrc && fromSrc !== photo.href &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (canAnimate) startPageTurn(fromSrc, photo.href, dir);
      else clearPageTurn();
    });

    prefetchNeighbors(selectedIndex);
  }

  function openDialog() {
    if (!dialog.open) {
      savedScrollY = window.scrollY;
      dialog.showModal();
    }
    document.body.classList.add('showroom-viewer-open');
  }

  function openGallery(trigger) {
    opener = trigger;
    isClosing = false;
    window.clearTimeout(closeTimer);

    allPhotos = collectPhotos();
    if (!allPhotos.length) return;

    activeCategory = 'All Photos';
    buildFilters();
    renderGrid();

    gallery.hidden = false;
    filtersBar.hidden = false;
    singleViewer.hidden = true;
    backButton.hidden = true;
    dialog.classList.remove('is-single', 'is-closing', 'is-ui-hidden');

    openDialog();
    closeButton.focus({ preventScroll: true });
  }

  function openPhotoFromPage(photoLink, trigger) {
    opener = trigger;
    isClosing = false;
    window.clearTimeout(closeTimer);

    allPhotos = collectPhotos();
    if (!allPhotos.length) return;

    activeCategory = 'All Photos';
    filteredPhotos = [...allPhotos];
    buildFilters();
    renderGrid();
    renderThumbStrip();

    const idx = filteredPhotos.findIndex(p => p.link === photoLink);
    gallery.hidden = true;
    filtersBar.hidden = true;
    singleViewer.hidden = false;
    backButton.hidden = false;
    dialog.classList.add('is-single');
    dialog.classList.remove('is-closing', 'is-ui-hidden');

    openDialog();
    showSinglePhoto(idx >= 0 ? idx : 0);
    closeButton.focus({ preventScroll: true });
  }

  function openPhotoFromGrid(idx) {
    if (!filteredPhotos.length) return;
    renderThumbStrip();
    gallery.hidden = true;
    filtersBar.hidden = true;
    singleViewer.hidden = false;
    backButton.hidden = false;
    dialog.classList.add('is-single');
    dialog.classList.remove('is-ui-hidden');

    showSinglePhoto(idx);
    backButton.focus({ preventScroll: true });
  }

  function returnToGallery() {
    if (!dialog.open || !allPhotos.length) return;
    setZoom(1, true);
    dialog.classList.remove('is-single', 'is-ui-hidden');
    singleViewer.hidden = true;
    gallery.hidden = false;
    filtersBar.hidden = false;
    backButton.hidden = true;

    if (activeCategory === 'All Photos') {
      counter.textContent = `${allPhotos.length} photos`;
    } else {
      counter.textContent = `${filteredPhotos.length} of ${allPhotos.length} photos`;
    }

    gallery.querySelector(`[data-photo-index="${selectedIndex}"]`)?.focus({ preventScroll: true });
  }

  function closeGallery() {
    if (!dialog.open || isClosing) return;
    if (document.fullscreenElement === dialog && typeof document.exitFullscreen === 'function') {
      document.exitFullscreen().catch(() => {});
    }
    isClosing = true;
    dialog.classList.add('is-closing');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dialog.close();
      return;
    }

    closeTimer = window.setTimeout(() => dialog.close(), 200);
  }

  // Event listeners for page triggers
  const galleryTriggerSelector = '[data-showroom-open], .showroom-view-all-card';
  for (const link of photoLinks) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openPhotoFromPage(link, link);
    });
  }

  for (const link of document.querySelectorAll(galleryTriggerSelector)) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!photoLinks.length) return;
      event.preventDefault();
      openGallery(link);
    });
  }

  // Category filter clicks
  filtersBar.addEventListener('click', event => {
    const pill = event.target.closest('[data-category]');
    if (!pill) return;
    const nextCat = pill.dataset.category;
    if (nextCat === activeCategory) return;
    activeCategory = nextCat;
    for (const b of filtersBar.querySelectorAll('[data-category]')) {
      b.setAttribute('aria-selected', String(b.dataset.category === activeCategory));
    }
    renderGrid();
  });

  // Grid card clicks
  gallery.addEventListener('click', event => {
    const imageButton = event.target.closest('[data-photo-index]');
    if (!imageButton) return;
    openPhotoFromGrid(Number(imageButton.dataset.photoIndex));
  });

  // Thumbnail strip clicks
  thumbsBar.addEventListener('click', event => {
    const thumb = event.target.closest('[data-thumb-index]');
    if (!thumb) return;
    showSinglePhoto(Number(thumb.dataset.thumbIndex));
  });

  // Navigation & Zoom buttons
  prevButton.addEventListener('click', () => showSinglePhoto(selectedIndex - 1, -1));
  nextButton.addEventListener('click', () => showSinglePhoto(selectedIndex + 1, 1));
  zoomInButton.addEventListener('click', () => setZoom(zoom + 0.5));
  zoomOutButton.addEventListener('click', () => setZoom(zoom - 0.5));
  zoomResetButton.addEventListener('click', () => setZoom(1, true));

  if (!dialog.requestFullscreen) {
    fullscreenButton.hidden = true;
  } else {
    fullscreenButton.addEventListener('click', () => {
      if (document.fullscreenElement === dialog) {
        document.exitFullscreen().catch(() => {});
      } else {
        dialog.requestFullscreen().catch(() => {});
      }
    });
  }

  // Mouse wheel zoom on stage
  stage.addEventListener(
    'wheel',
    event => {
      if (singleViewer.hidden) return;
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.25 : -0.25;
      setZoom(zoom + delta);
    },
    { passive: false }
  );

  // Pointer & touch gestures: swipe left/right, pinch-to-zoom, drag/pan, double-tap, tap-to-hide UI
  const pointers = new Map();
  let dragStartX = 0;
  let dragStartY = 0;
  let startPanX = 0;
  let startPanY = 0;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let moved = false;
  let lastTapTime = 0;
  let tapTimer = null;

  function getPinchDistance() {
    const pts = [...pointers.values()];
    if (pts.length < 2) return 0;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }

  canvas.addEventListener('pointerdown', event => {
    if (singleViewer.hidden) return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    moved = false;

    if (pointers.size === 1) {
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      startPanX = panX;
      startPanY = panY;
      if (zoom > 1) canvas.classList.add('is-dragging');
    } else if (pointers.size === 2) {
      pinchStartDist = getPinchDistance();
      pinchStartZoom = zoom;
      canvas.classList.remove('is-dragging');
    }
  });

  canvas.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.size === 2 && pinchStartDist > 0) {
      moved = true;
      const dist = getPinchDistance();
      setZoom(pinchStartZoom * (dist / pinchStartDist));
      return;
    }

    if (pointers.size === 1) {
      const dx = event.clientX - dragStartX;
      const dy = event.clientY - dragStartY;
      if (Math.hypot(dx, dy) > 6) moved = true;
      if (zoom > 1) {
        panX = startPanX + dx;
        panY = startPanY + dy;
        updateTransform();
      }
    }
  });

  function handlePointerEnd(event) {
    if (!pointers.has(event.pointerId)) return;
    const dx = event.clientX - dragStartX;
    const dy = event.clientY - dragStartY;
    const wasSinglePointer = pointers.size === 1;
    pointers.delete(event.pointerId);
    canvas.classList.remove('is-dragging');

    if (pointers.size < 2) pinchStartDist = 0;
    if (!wasSinglePointer) return;

    // Swipe navigation when not zoomed
    if (zoom === 1 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      showSinglePhoto(dx < 0 ? selectedIndex + 1 : selectedIndex - 1, dx < 0 ? 1 : -1);
      return;
    }

    // Tap / double-tap detection
    if (!moved) {
      const now = Date.now();
      if (now - lastTapTime < 280) {
        window.clearTimeout(tapTimer);
        lastTapTime = 0;
        setZoom(zoom > 1 ? 1 : 2.2, true);
      } else {
        lastTapTime = now;
        tapTimer = window.setTimeout(() => {
          if (event.pointerType === 'touch') {
            dialog.classList.toggle('is-ui-hidden');
          } else {
            setZoom(zoom > 1 ? 1 : 2.0, true);
          }
        }, 280);
      }
    }
  }

  canvas.addEventListener('pointerup', handlePointerEnd);
  canvas.addEventListener('pointercancel', handlePointerEnd);

  // Keyboard navigation inside dialog
  dialog.addEventListener('keydown', event => {
    if (singleViewer.hidden) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showSinglePhoto(selectedIndex - 1, -1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showSinglePhoto(selectedIndex + 1, 1);
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      setZoom(zoom + 0.5);
    } else if (event.key === '-') {
      event.preventDefault();
      setZoom(zoom - 0.5);
    } else if (event.key === '0') {
      event.preventDefault();
      setZoom(1, true);
    }
  });

  backButton.addEventListener('click', returnToGallery);
  closeButton.addEventListener('click', closeGallery);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeGallery();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeGallery();
  });

  dialog.addEventListener('close', () => {
    window.clearTimeout(closeTimer);
    window.clearTimeout(tapTimer);
    clearPageTurn();
    isClosing = false;
    loadToken++;
    dialog.classList.remove('is-closing', 'is-single', 'is-ui-hidden');
    document.body.classList.remove('showroom-viewer-open');
    gallery.replaceChildren();
    thumbsBar.replaceChildren();
    gallery.hidden = false;
    filtersBar.hidden = false;
    singleViewer.hidden = true;
    singleImage.removeAttribute('src');
    backButton.hidden = true;
    setZoom(1, true);
    allPhotos = [];
    filteredPhotos = [];
    selectedIndex = -1;
    window.scrollTo({ top: savedScrollY, behavior: 'instant' });
    opener?.focus({ preventScroll: true });
    opener = null;
  });
}

function initShowroomMap() {
  const map = document.querySelector('.showroom-map');
  if (!map) return;
  const iframe = map.querySelector('iframe[data-src]');
  const message = map.querySelector('.showroom-map-message');
  if (!iframe || !message) return;

  function loadMap() {
    const timeout = setTimeout(showFallback, 12000);

    function showFallback() {
      clearTimeout(timeout);
      map.setAttribute('aria-busy', 'false');
      map.setAttribute('data-map-fallback', '');
      message.textContent = 'The map is unavailable here. Open Google Maps for the showroom location.';
    }

    iframe.addEventListener('load', () => {
      clearTimeout(timeout);
      map.setAttribute('aria-busy', 'false');
      map.removeAttribute('data-map-fallback');
      message.hidden = true;
    }, { once: true });
    iframe.addEventListener('error', showFallback, { once: true });

    map.setAttribute('aria-busy', 'true');
    message.textContent = 'Loading Google Maps…';
    iframe.loading = 'eager';
    iframe.src = iframe.dataset.src;
    iframe.hidden = false;
  }

  if (iframe.loading === 'lazy' && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      loadMap();
    }, { rootMargin: '400px 0px' });
    observer.observe(map);
  } else {
    loadMap();
  }
}

function initShowroomEnquiry() {
  const form = document.querySelector('[data-whatsapp-enquiry]');
  if (!form) return;
  const name = form.elements.namedItem('visit-enquiry-name');
  const mobile = form.elements.namedItem('visit-enquiry-mobile');
  const requirement = form.elements.namedItem('visit-enquiry-message');

  requirement.addEventListener('input', () => requirement.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const message = requirement.value.trim();
    if (!message) {
      requirement.setCustomValidity('Please enter your enquiry.');
      requirement.reportValidity();
      return;
    }

    const customer = [];
    if (name.value.trim()) customer.push(`Name: ${name.value.trim()}`);
    if (mobile.value.trim()) customer.push(`Mobile: ${mobile.value.trim()}`);
    const enquiry = [
      'Hello Sahu Traders,',
      'I would like to enquire about your products and services.',
      ...customer,
      `Requirement:\n${message}`,
      'Please provide more information.'
    ].join('\n\n');

    window.open(`${form.dataset.whatsappEnquiry}?text=${encodeURIComponent(enquiry)}`, '_blank', 'noopener,noreferrer');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initShowroomViewer();
  initShowroomMap();
  initShowroomEnquiry();
});
