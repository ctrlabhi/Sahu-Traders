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
    setZoom(false);
    image.alt = photo.querySelector('img').alt;
    image.src = photo.href;
    caption.textContent = photo.querySelector('span') ? photo.querySelector('span').textContent : (photo.querySelector('img') ? photo.querySelector('img').alt : 'Showroom Photo');
    counter.textContent = `${current + 1} / ${photos.length}`;
  }

  function openViewer(photo, trigger) {
    opener = trigger;
    photos = photoLinks.filter(link => link.hasAttribute('data-gallery-only') || !link.closest('[hidden]'));
    previousButton.disabled = nextButton.disabled = photos.length < 2;
    showPhoto(photos.indexOf(photo));
    dialog.showModal();
    document.body.classList.add('showroom-viewer-open');
  }

  for (const link of [...photoLinks, ...document.querySelectorAll('.showroom-view-all-card')]) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const photo = link.matches('.showroom-view-all-card') ? photoLinks[0] : link;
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
  const iframe = map.querySelector('iframe');
  const message = map.querySelector('.showroom-map-message');

  async function loadMap() {
    const business = await loadBusinessConfig();
    const url = business?.googleMapsEmbedUrl || iframe.dataset.src;
    map.setAttribute('aria-busy', 'true');
    message.textContent = 'Loading Google Maps…';

    function showFallback() {
      iframe.hidden = true;
      iframe.removeAttribute('src');
      map.setAttribute('aria-busy', 'false');
      message.textContent = 'The map is unavailable here. Open Google Maps for the showroom location.';
    }

    // Browsers dispatch iframe load even for navigation failures.
    const reachable = await new Promise(resolve => {
      const probe = new Image();
      const timeout = setTimeout(() => resolve(false), 7500);
      const finish = result => {
        clearTimeout(timeout);
        resolve(result);
      };
      probe.onload = () => finish(true);
      probe.onerror = () => finish(false);
      probe.src = new URL('/favicon.ico', url).href;
    });
    if (!reachable) {
      showFallback();
      return;
    }

    const timeout = setTimeout(showFallback, 12000);
    iframe.addEventListener('load', () => {
      if (iframe.hidden) return;
      clearTimeout(timeout);
      map.setAttribute('aria-busy', 'false');
      message.hidden = true;
    }, { once: true });
    iframe.addEventListener('error', () => {
      clearTimeout(timeout);
      showFallback();
    }, { once: true });
    iframe.src = url;
    iframe.hidden = false;
  }

  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    loadMap();
  }, { rootMargin: '200px' });
  observer.observe(map);
}

document.addEventListener('DOMContentLoaded', () => {
  initShowroomViewer();
  initShowroomMap();
});
