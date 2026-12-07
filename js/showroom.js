function initShowroomViewer() {
  const dialog = document.querySelector('.showroom-viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const photoLinks = [...document.querySelectorAll('.showroom-gallery-grid .showroom-photo, .showroom-preview-list .showroom-photo, .showroom-strip-grid .showroom-photo')];
  const stage = dialog.querySelector('.showroom-viewer-stage');
  const image = stage.querySelector('img');
  const caption = dialog.querySelector('[data-viewer-caption]');
  const counter = dialog.querySelector('[data-viewer-counter]');
  const zoomButton = dialog.querySelector('[data-viewer-zoom]');
  const closeButton = dialog.querySelector('[data-viewer-close]');
  const previousButton = dialog.querySelector('[data-viewer-previous]');
  const nextButton = dialog.querySelector('[data-viewer-next]');
  let photos = [];
  let current = 0;
  let opener;
  let touchStart;
  let photoRequest = 0;

  function setZoom(zoomed) {
    stage.classList.toggle('is-zoomed', zoomed);
    stage.scrollTo(0, 0);
    zoomButton.textContent = zoomed ? 'Zoom out' : 'Zoom in';
    zoomButton.setAttribute('aria-pressed', String(zoomed));
    if (zoomed) {
      stage.scrollTo((stage.scrollWidth - stage.clientWidth) / 2, (stage.scrollHeight - stage.clientHeight) / 2);
    }
  }

  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    const request = ++photoRequest;
    const thumbnail = photo.querySelector('img');
    setZoom(false);
    image.alt = thumbnail.alt;
    image.src = thumbnail.currentSrc || thumbnail.src;
    caption.textContent = photo.querySelector('span')?.textContent || thumbnail.alt;
    counter.textContent = `${current + 1} / ${photos.length}`;
    stage.setAttribute('aria-busy', 'true');
    zoomButton.disabled = true;

    const fullSize = new Image();
    fullSize.src = photo.href;
    fullSize.decode().then(() => {
      if (request !== photoRequest) return;
      image.src = fullSize.src;
      zoomButton.disabled = false;
    }).catch(() => {
      if (request !== photoRequest) return;
      if (image.complete && !image.naturalWidth) image.src = '/assets/images/products/photo-unavailable.svg';
    }).finally(() => {
      if (request === photoRequest) stage.removeAttribute('aria-busy');
    });
  }

  function openViewer(photo, trigger) {
    opener = trigger;
    photos = photoLinks.filter(link => link.hasAttribute('data-gallery-only') || !link.closest('[hidden]'));
    previousButton.disabled = nextButton.disabled = photos.length < 2;
    showPhoto(photos.indexOf(photo));
    dialog.showModal();
    document.body.classList.add('showroom-viewer-open');
  }

  const galleryTriggerSelector = '[data-showroom-open], .showroom-view-all-card';
  for (const link of [...photoLinks, ...document.querySelectorAll(galleryTriggerSelector)]) {
    const opensFullGallery = link.matches(galleryTriggerSelector);
    if (opensFullGallery && photoLinks.length) link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const photo = opensFullGallery ? photoLinks[0] : link;
      if (!photo) return;
      event.preventDefault();
      openViewer(photo, link);
    });
  }

  closeButton.addEventListener('click', () => dialog.close());
  // A tap immediately after a swipe can reach pointerup without a synthesized click.
  closeButton.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch' && closeButton.contains(document.elementFromPoint(event.clientX, event.clientY))) {
      dialog.close();
    }
  });
  previousButton.addEventListener('click', () => showPhoto(current - 1));
  nextButton.addEventListener('click', () => showPhoto(current + 1));
  zoomButton.addEventListener('click', () => setZoom(!stage.classList.contains('is-zoomed')));

  dialog.addEventListener('keydown', event => {
    if (photos.length < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  dialog.addEventListener('close', () => {
    photoRequest++;
    stage.removeAttribute('aria-busy');
    document.body.classList.remove('showroom-viewer-open');
    image.removeAttribute('src');
    touchStart = null;
    opener?.focus({ preventScroll: true });
  });

  stage.addEventListener('pointerdown', event => {
    if (photos.length < 2 || event.pointerType !== 'touch' || !event.isPrimary || stage.classList.contains('is-zoomed')) return;
    touchStart = { x: event.clientX, y: event.clientY };
  });
  stage.addEventListener('pointercancel', () => { touchStart = null; });
  stage.addEventListener('pointerup', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary || !touchStart) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      showPhoto(current + (dx < 0 ? 1 : -1));
    }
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
    iframe.src = iframe.dataset.src;
    iframe.hidden = false;
  }

  if (iframe.loading === 'lazy' && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      loadMap();
    }, { rootMargin: '200px 0px' });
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
