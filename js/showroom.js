function initShowroomViewer() {
  const dialog = document.querySelector('.showroom-viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const photoLinks = [...document.querySelectorAll('.showroom-gallery-grid .showroom-photo, .showroom-preview-list .showroom-photo, .showroom-strip-grid .showroom-photo')];
  const gallery = dialog.querySelector('[data-viewer-grid]');
  const singleViewer = dialog.querySelector('[data-viewer-single]');
  const singleImage = dialog.querySelector('[data-viewer-large]');
  const singleCaption = dialog.querySelector('[data-viewer-caption]');
  const counter = dialog.querySelector('[data-viewer-counter]');
  const backButton = dialog.querySelector('[data-viewer-back]');
  const closeButton = dialog.querySelector('[data-viewer-close]');
  let opener;
  let activePhotos = [];
  let selectedGalleryIndex = -1;
  let closeTimer;
  let isClosing = false;

  if (!gallery || !singleViewer || !singleImage || !singleCaption || !counter || !backButton || !closeButton) return;

  function openGallery(trigger) {
    opener = trigger;
    isClosing = false;
    window.clearTimeout(closeTimer);

    activePhotos = photoLinks.filter(link => (link.hasAttribute('data-gallery-only') || !link.closest('[hidden]')) && link.querySelector('img'));
    const fragment = document.createDocumentFragment();
    let photoCount = 0;

    for (const photo of activePhotos) {
      const thumbnail = photo.querySelector('img');

      const figure = document.createElement('figure');
      figure.className = 'showroom-viewer-card';
      figure.setAttribute('role', 'listitem');

      const imageButton = document.createElement('button');
      imageButton.type = 'button';
      imageButton.className = 'showroom-viewer-card-button';
      imageButton.dataset.photoIndex = String(photoCount);
      imageButton.setAttribute('aria-label', `View larger: ${thumbnail.alt || `Showroom photo ${photoCount + 1}`}`);

      const image = document.createElement('img');
      image.src = thumbnail.currentSrc || thumbnail.src;
      image.alt = '';
      image.loading = photoCount < 8 ? 'eager' : 'lazy';
      image.decoding = 'async';

      const caption = document.createElement('figcaption');
      caption.textContent = thumbnail.alt || `Showroom photo ${photoCount + 1}`;

      imageButton.append(image);
      figure.append(imageButton, caption);
      fragment.append(figure);
      photoCount++;
    }

    gallery.replaceChildren(fragment);
    gallery.hidden = false;
    singleViewer.hidden = true;
    backButton.hidden = true;
    dialog.classList.remove('is-single');
    counter.textContent = photoCount === 1 ? '1 photo' : `${photoCount} photos`;
    if (!photoCount) return;

    dialog.classList.remove('is-closing');
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('showroom-viewer-open');
  }

  function openPhoto(photo, trigger, returnToGallery = false) {
    if (!returnToGallery) opener = trigger;
    isClosing = false;
    window.clearTimeout(closeTimer);

    const thumbnail = photo.querySelector('img');
    if (!thumbnail) return;

    selectedGalleryIndex = activePhotos.indexOf(photo);
    gallery.hidden = true;
    singleViewer.hidden = false;
    backButton.hidden = !returnToGallery;
    dialog.classList.add('is-single');

    singleImage.src = photo.href;
    singleImage.alt = thumbnail.alt || 'Showroom photo';
    singleCaption.textContent = thumbnail.alt || 'Showroom photo';
    counter.textContent = returnToGallery && selectedGalleryIndex >= 0
      ? `Photo ${selectedGalleryIndex + 1} of ${activePhotos.length}`
      : '';

    dialog.classList.remove('is-closing');
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('showroom-viewer-open');
    (returnToGallery ? backButton : closeButton).focus({ preventScroll: true });
  }

  function returnToGallery() {
    if (!dialog.open || !activePhotos.length) return;
    singleImage.removeAttribute('src');
    singleViewer.hidden = true;
    gallery.hidden = false;
    backButton.hidden = true;
    dialog.classList.remove('is-single');
    counter.textContent = `${activePhotos.length} photos`;
    gallery.querySelector(`[data-photo-index="${selectedGalleryIndex}"]`)?.focus({ preventScroll: true });
  }

  function closeGallery() {
    if (!dialog.open || isClosing) return;
    isClosing = true;
    dialog.classList.add('is-closing');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dialog.close();
      return;
    }

    closeTimer = window.setTimeout(() => dialog.close(), 280);
  }

  const galleryTriggerSelector = '[data-showroom-open], .showroom-view-all-card';
  for (const link of photoLinks) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openPhoto(link, link);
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

  gallery.addEventListener('click', event => {
    const imageButton = event.target.closest('[data-photo-index]');
    if (!imageButton) return;
    const photo = activePhotos[Number(imageButton.dataset.photoIndex)];
    if (photo) openPhoto(photo, opener, true);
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
    isClosing = false;
    dialog.classList.remove('is-closing');
    dialog.classList.remove('is-single');
    document.body.classList.remove('showroom-viewer-open');
    gallery.replaceChildren();
    gallery.hidden = false;
    singleViewer.hidden = true;
    singleImage.removeAttribute('src');
    backButton.hidden = true;
    activePhotos = [];
    selectedGalleryIndex = -1;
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
