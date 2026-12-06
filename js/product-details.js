/**
 * SAHU TRADERS - PRODUCT DETAILS SCRIPT
 */

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || 'tile-01';
  const wrapper = document.getElementById('productDetailsWrapper');
  const relatedGrid = document.getElementById('relatedProductsGrid');

  const products = await loadGlobalCatalog();

  const product = productId ? products.find(p => p.id === productId) : products[0];

  if (!product) {
    wrapper.innerHTML = `
      <div style="text-align: center; padding: 60px 20px; background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; margin: 40px auto; max-width: 600px;">
        <svg style="width: 56px; height: 56px; stroke: #EF4444; margin: 0 auto 16px; display: block;" viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <h2 style="color: #03122E; font-size: 1.5rem; margin-bottom: 8px;">Product Not Found</h2>
        <p style="margin: 8px 0 24px; color: #64748B; font-size: 0.95rem;">The material or tile item you requested (ID: <code>${escapeHtml(productId)}</code>) does not exist in our catalog or has been moved.</p>
        <a href="/products" class="hero-cta-btn" style="display: inline-flex;">Back to Product Catalogue</a>
      </div>
    `;
    return;
  }

  // Update Page Title
  document.title = `${product.name} | Sahu Traders - Kothia, Samastipur`;
  updatePageCanonical(`/product-details?id=${encodeURIComponent(product.id)}`);
  updatePrimaryNavigation(product.categorySlug);
  const hasPrice = product.price !== null && product.price !== undefined;
  const cement = product.cement;
  const hasPackshot = cement?.photo === 'manufacturer';

  // Inject Product Schema JSON-LD
  let schemaScript = document.getElementById('productSchemaJsonLd');
  if (!schemaScript) {
    schemaScript = document.createElement('script');
    schemaScript.id = 'productSchemaJsonLd';
    schemaScript.type = 'application/ld+json';
    document.head.appendChild(schemaScript);
  }
  schemaScript.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    ...((!cement || hasPackshot) && { image: product.image || product.images?.[0] }),
    description: product.description || product.name,
    brand: {
      '@type': 'Brand',
      name: product.brand || 'Standard Grade'
    },
    ...(hasPrice && !product.cement && { offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price,
      priceValidUntil: '2026-12-31',
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'HomeGoodsStore',
        name: 'Sahu Traders',
        telephone: '+919430047804'
      }
    } })
  });

  // Render Product Details
  const initialQty = product.minimumQuantity || 1;
  const initialSubtotal = hasPrice ? product.price * initialQty : null;
  const isSimpolo = product.brand?.toLowerCase() === 'simpolo';
  const fallbackImg = product.imageProvenance === 'Model Photo Unavailable'
    ? '/assets/images/products/photo-unavailable.svg'
    : '/assets/images/categories/cat-tiles.webp';
  const gallery = (cement && !hasPackshot ? [] : (product.images?.length ? product.images : [product.image || fallbackImg]))
    .map(u => (u && !u.startsWith('/') && !u.startsWith('http') && !u.startsWith('data:')) ? '/' + u : u);
  const hasZoom = gallery.length > 0 && product.imageProvenance !== 'Model Photo Unavailable';
  const sizesList = Array.isArray(product.sizes) ? product.sizes : [];
  const finishesList = Array.isArray(product.finishes) ? product.finishes : [];
  let selectedSize = sizesList[0] || '';
  let selectedFinish = finishesList[0] || '';
  const picture = gallery.length ? `<img id="mainGalleryImg" src="${gallery[0]}" alt="${escapeHtml(product.name)}"
    ${product.imageWidth ? `width="${product.imageWidth}" height="${product.imageHeight}"` : ''} fetchpriority="high">` : cementPhotoFallback();
  const packshotSize = hasPackshot && product.imageHeight
    ? ` style="--packshot-display-height: ${product.imageHeight * 2}px"` : '';

  const isTile = product.category === 'Tiles & Wall Tiles' || product.simpoloType === 'tiles';
  const tileChips = isTile ? [
    product.finishes?.[0] ? `${product.finishes[0]} Finish` : '',
    product.specifications?.Material || '',
    product.specifications?.Thickness ? `${product.specifications.Thickness}` : '',
    product.sizes?.[0] ? `${product.sizes[0]} mm` : ''
  ].filter(Boolean) : [];

  wrapper.innerHTML = `
    <div class="product-details-container${cement ? ' cement-detail' : ''}${isTile ? ' tile-detail-v2' : ''}">
      <!-- Left: Image Gallery -->
      <div class="gallery-column">
        <div class="gallery-main${isTile ? ' tile-detail-main-stage' : ''}">
          ${hasZoom ? `<button class="cement-zoom-trigger" type="button" aria-label="Enlarge product photo"${packshotSize}>${picture}</button>` : picture}
          ${isTile && hasZoom ? `<button type="button" class="tile-zoom-pill" onclick="this.previousElementSibling?.click()">&#128269; Zoom</button>` : ''}
        </div>
        <p class="product-image-note" id="galleryImageNote"${gallery.length ? '' : ' hidden'}>${gallery.length ? productImageNote(gallery[0], product) : ''}</p>
        <div class="gallery-thumbs" ${gallery.length < 2 ? 'hidden' : ''}>
          ${gallery.map((img, idx) => `
            <button type="button" class="gallery-thumb ${idx === 0 ? 'active' : ''}" data-src="${img}" aria-label="View image ${idx + 1}" aria-pressed="${idx === 0}">
              <img src="${img}" alt="">
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Right: Product Information -->
      <div class="info-column">
        <span class="product-brand-tag">${escapeHtml(
          product.brandStatus === 'confirmed' ? product.brand : (product.subcategory || product.category)
        )}</span>
        <h1 class="product-main-heading">${escapeHtml(product.name)}</h1>
        ${cement ? `
          <p class="cement-detail-pack">${escapeHtml([
            cement.type || 'Cement type on enquiry',
            cement.grade && `Grade ${cement.grade}`,
            cement.packLabel || 'Bag size on enquiry'
          ].filter(Boolean).join(' · '))}</p>` : isSimpolo ? `
          <div class="simpolo-detail-meta">
            ${product.collection ? `<span class="simpolo-meta-chip">Collection: <strong>${escapeHtml(product.collection)}</strong></span>` : ''}
            ${product.modelCode ? `<span class="simpolo-meta-chip">Model: <strong>${escapeHtml(product.modelCode)}</strong></span>` : ''}
            <span class="simpolo-meta-chip simpolo-availability-chip">${escapeHtml(product.availabilityStatus || 'Check Availability')}</span>
          </div>
          <p style="font-size: 0.88rem; color: #475569; margin-bottom: 16px;">Category: <strong>${escapeHtml(product.category)}</strong> ${product.subcategory ? `• <em>${escapeHtml(product.subcategory)}</em>` : ''}</p>
          ${tileChips.length ? `<div class="tile-key-features">${tileChips.map(c => `<div class="tile-feature-chip">${escapeHtml(c)}</div>`).join('')}</div>` : ''}` : `
          <p style="font-size: 0.88rem; color: #475569; margin-bottom: 16px;">Category: <strong>${escapeHtml(product.category)}</strong> ${product.subcategory ? `• <em>${escapeHtml(product.subcategory)}</em>` : ''}</p>`}

        <!-- Pricing Block -->
        <div class="price-box">
          <div>
            ${hasPrice ? `
              <span class="price-value">₹ ${product.price.toLocaleString('en-IN')}</span>
              <span style="font-size: 0.95rem; font-weight: 600; color: #475569;">/ ${escapeHtml(product.unit)}</span>
              <span class="price-indicative-tag">Indicative Price</span>
            ` : `
              <span class="price-value" style="font-size: 1.35rem;">Contact for Price</span>
            `}
          </div>
          ${hasPrice ? `
            <div class="subtotal-preview" id="subtotalDisplay">
              Estimated subtotal <strong>₹ ${initialSubtotal.toLocaleString('en-IN')}</strong> (${initialQty} ${escapeHtml(product.unit)})
            </div>
          ` : ''}
          <div style="font-size: 0.76rem; color: #64748B; margin-top: 6px;">
            Final pricing, product availability and delivery charges will be confirmed by Sahu Traders.
          </div>
        </div>

        ${(sizesList.length > 0 || finishesList.length > 0) ? `
          <div class="simpolo-variants-box" id="simpoloVariantsBox">
            ${sizesList.length > 0 ? `
              <div class="variant-group">
                <span class="variant-label">Select Size:</span>
                <div class="variant-chips" data-variant-type="size">
                  ${sizesList.map((sz, idx) => `<button type="button" class="variant-chip${idx === 0 ? ' active' : ''}" data-value="${escapeHtml(sz)}" aria-pressed="${idx === 0}">${escapeHtml(sz)}</button>`).join('')}
                </div>
              </div>
            ` : ''}
            ${finishesList.length > 0 ? `
              <div class="variant-group">
                <span class="variant-label">Finish:</span>
                <div class="variant-chips" data-variant-type="finish">
                  ${finishesList.map((fn, idx) => `<button type="button" class="variant-chip${idx === 0 ? ' active' : ''}" data-value="${escapeHtml(fn)}" aria-pressed="${idx === 0}">${escapeHtml(fn)}</button>`).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <!-- Quantity Selector -->
        <div style="margin-bottom: 20px;">
          <label for="detailsQtyInput" style="display: block; font-size: 0.85rem; font-weight: 700; color: #03122E; margin-bottom: 8px;">
            Required quantity ${initialQty > 1 ? `<span style="font-weight: 600; color: #64748B; font-size: 0.78rem;">(Min. order: ${initialQty} ${escapeHtml(product.unit)})</span>` : ''}
          </label>
          <div style="display: flex; align-items: center; gap: 12px;">
            <div class="qty-control" style="border-width: 1.5px;">
              <button type="button" class="qty-btn" id="detailsQtyMinus" aria-label="Decrease quantity">−</button>
              <input type="number" class="qty-input" id="detailsQtyInput" inputmode="${isDecimalUnit(product.unit) ? 'decimal' : 'numeric'}" value="${initialQty}" min="${isDecimalUnit(product.unit) ? '0.01' : '1'}" max="99999" step="${isDecimalUnit(product.unit) ? 'any' : '1'}">
              <button type="button" class="qty-btn" id="detailsQtyPlus" aria-label="Increase quantity">+</button>
            </div>
            <span style="font-size: 0.85rem; color: #64748B; font-weight: 600;">${escapeHtml(product.unit)}</span>
          </div>
        </div>

        <!-- Shopping & Enquiry actions -->
        <form id="detailsEnquiryForm">
          <div class="btn-action-group" style="margin-bottom: 16px;">
            <button type="button" id="detailsAddToCartBtn" class="hero-cta-btn" style="background: #061426; color: #FFFFFF; box-shadow: 0 4px 12px rgba(6,20,38,0.28);">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2;"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>
              <span>Add to Cart</span>
            </button>

            <button type="button" id="detailsBuyNowBtn" class="hero-cta-btn" style="background: #FF7900; color: #FFFFFF; box-shadow: 0 4px 12px rgba(255,121,0,0.32);">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: currentColor;"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
              <span>Buy Now</span>
            </button>
          </div>

          <div class="form-group">
            <label for="detailsEnquiryArea" class="form-label">Village, town or area for quick WhatsApp enquiry</label>
            <input type="text" name="area" id="detailsEnquiryArea" class="form-control" maxlength="100" autocomplete="address-level2" placeholder="e.g. Kothia, Samastipur" required>
          </div>
          <div class="btn-action-group">
            <button type="submit" id="detailsWhatsAppBtn" class="hero-cta-btn" style="background: #25D366; box-shadow: 0 4px 12px rgba(37,211,102,0.35);">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: currentColor;"><path d="M17.5 14.4c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.2.3-.4.1-.1.1-.2.2-.4.1-.1 0-.3 0-.4-.1-.1-.5-1.3-.7-1.8-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.5-.3z"/></svg>
              <span>Enquire on WhatsApp</span>
            </button>

            <a href="tel:+919430047804" class="hero-cta-btn" style="background: #03122E; color: #FFFFFF;">
              <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; fill: currentColor;"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
              <span>Call Now</span>
            </a>
          </div>
        </form>

        <div class="details-delivery">
          <strong>Delivery across Bihar</strong>
          <p>Delivery charges depend on your quantity and location.</p>
          ${({
            tiles: '<p style="margin-top:8px;"><a href="/construction-calculators?tool=tiles" style="color:#FF7900;font-weight:700;">Calculate Tiles Requirement &rarr;</a></p>',
            cement: '<p style="margin-top:8px;"><a href="/construction-calculators?tool=cement" style="color:#FF7900;font-weight:700;">Calculate Cement Cost &rarr;</a></p>',
            sand: '<p style="margin-top:8px;"><a href="/construction-calculators?tool=sand" style="color:#FF7900;font-weight:700;">Calculate Sand Quantity &rarr;</a></p>',
            aggregate: '<p style="margin-top:8px;"><a href="/construction-calculators?tool=aggregate" style="color:#FF7900;font-weight:700;">Calculate Aggregate Quantity &rarr;</a></p>',
            bricks: '<p style="margin-top:8px;"><a href="/construction-calculators?tool=bricks" style="color:#FF7900;font-weight:700;">Calculate Bricks Requirement &rarr;</a></p>',
            steel: '<p style="margin-top:8px;"><a href="/construction-calculators?tool=steel" style="color:#FF7900;font-weight:700;">Calculate Steel Weight &rarr;</a></p>'
          })[product.categorySlug] || ''}
        </div>
      </div>
    </div>
    <div class="details-specifications">
      <section class="details-section">
        <h2>${cement ? 'Product Overview' : 'Material Description'}</h2>
        <p>${escapeHtml(product.description || '')}</p>
      </section>
      ${product.specifications ? `
        <section class="details-section">
          <h2>Technical Specifications</h2>
          <table class="spec-table">
            <tbody>
              ${Object.entries(product.specifications).map(([key, val]) => `
                <tr>
                  <th scope="row">${escapeHtml(key)}</th>
                  <td>${escapeHtml(val)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>
      ` : ''}
      ${cement ? `
        <section class="details-section">
          <h2>Manufacturer-Recommended Applications</h2>
          <p>${escapeHtml(cement.applications || 'Product-specific applications are not specified in the published source.')}</p>
          <p>For structural work, confirm the cement selection with a qualified engineer.</p>
        </section>
        <section class="details-section">
          <h2>Packaging Information</h2>
          <p>${escapeHtml(cement.packLabel || 'Confirm the available bag size before ordering.')}</p>
        </section>
        <section class="details-section">
          <h2>Storage and Handling</h2>
          <p>${escapeHtml(cement.storage || 'Follow the storage, handling and shelf-life instructions on the bag supplied.')}</p>
          ${cement.source ? `<p><a class="cement-source-link" href="${escapeHtml(cement.source)}" target="_blank" rel="noopener noreferrer">Manufacturer product information ↗</a></p>` : ''}
          ${cement.datasheet ? `<p><a class="cement-source-link" href="${escapeHtml(cement.datasheet)}" target="_blank" rel="noopener noreferrer">Manufacturer technical literature ↗</a></p>` : ''}
        </section>` : isSimpolo ? `
        ${product.packaging && (product.packaging.tilesPerBox || product.packaging.areaPerBox) ? `
          <section class="details-section">
            <h2>Packaging &amp; Coverage</h2>
            <p>${escapeHtml([
              product.packaging.tilesPerBox && `Tiles per box: ${product.packaging.tilesPerBox}`,
              product.packaging.areaPerBox && `Coverage per box: ${product.packaging.areaPerBox} sq.ft`
            ].filter(Boolean).join(' · '))}</p>
          </section>
        ` : ''}
        ${product.applications?.length ? `
          <section class="details-section">
            <h2>Recommended Applications</h2>
            <p>${escapeHtml(product.applications.join(', '))}</p>
          </section>
        ` : ''}
        ${product.features?.length ? `
          <section class="details-section">
            <h2>Key Features</h2>
            <p>${escapeHtml(product.features.join(' · '))}</p>
          </section>
        ` : ''}
        ${product.sourceUrl ? `
          <section class="details-section">
            <h2>Manufacturer Reference</h2>
            <p><a class="cement-source-link" href="${escapeHtml(product.sourceUrl)}" target="_blank" rel="noopener noreferrer">Official Simpolo Product Page ↗</a></p>
          </section>
        ` : ''}` : ''}
    </div>
    ${hasZoom ? `
      <dialog class="cement-packshot-dialog" aria-label="Enlarged product photo"${packshotSize}>
        <form method="dialog"><button type="submit">Close</button></form>
        <img alt="${escapeHtml(product.name)}">
      </dialog>` : ''}
  `;

  // Gallery thumbnail click handler
  const mainImg = document.getElementById('mainGalleryImg');
  const thumbs = document.querySelectorAll('.gallery-thumb');
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      thumbs.forEach(t => {
        t.classList.toggle('active', t === thumb);
        t.setAttribute('aria-pressed', String(t === thumb));
      });
      mainImg.src = thumb.dataset.src;
      document.getElementById('galleryImageNote').textContent = productImageNote(thumb.dataset.src, product);
    });
  });
  if (hasZoom) {
    const zoomTrigger = wrapper.querySelector('.cement-zoom-trigger');
    let viewerModal = document.getElementById('sahuGalleryModal');
    if (!viewerModal) {
      viewerModal = document.createElement('dialog');
      viewerModal.id = 'sahuGalleryModal';
      viewerModal.className = 'smart-gallery-modal';
      viewerModal.setAttribute('aria-label', 'Full-screen product image viewer');
      document.body.appendChild(viewerModal);
    }
    let currentIdx = 0;
    let zoomLevel = 1;
    let touchStartX = null;

    function openViewer(startIdx = 0) {
      currentIdx = Math.max(0, Math.min(gallery.length - 1, startIdx));
      zoomLevel = 1;
      viewerModal.innerHTML = `
        <div class="sgv-toolbar">
          <span class="sgv-counter">${currentIdx + 1} / ${gallery.length}</span>
          <div class="sgv-controls">
            <button type="button" id="sgvZoomOut" aria-label="Zoom Out">−</button>
            <button type="button" id="sgvZoomReset" aria-label="Reset Zoom">100%</button>
            <button type="button" id="sgvZoomIn" aria-label="Zoom In">+</button>
            <button type="button" id="sgvClose" aria-label="Close Viewer">✕</button>
          </div>
        </div>
        <div class="sgv-stage">
          ${gallery.length > 1 ? '<button type="button" class="sgv-nav prev" id="sgvPrev" aria-label="Previous image">‹</button>' : ''}
          <img id="sgvImg" src="${gallery[currentIdx]}" alt="${escapeHtml(product.name)}">
          ${gallery.length > 1 ? '<button type="button" class="sgv-nav next" id="sgvNext" aria-label="Next image">›</button>' : ''}
        </div>
      `;
      const imgEl = viewerModal.querySelector('#sgvImg');
      const applyZoom = () => {
        imgEl.style.transform = `scale(${zoomLevel})`;
        viewerModal.querySelector('#sgvZoomReset').textContent = `${Math.round(zoomLevel * 100)}%`;
      };
      const go = (delta) => {
        currentIdx = (currentIdx + delta + gallery.length) % gallery.length;
        zoomLevel = 1;
        imgEl.src = gallery[currentIdx];
        if (window.SahuAssetLoader && gallery.length > 2) {
          SahuAssetLoader.prepareImage(gallery[(currentIdx + 1) % gallery.length], { priority: 2 });
        }
        viewerModal.querySelector('.sgv-counter').textContent = `${currentIdx + 1} / ${gallery.length}`;
        applyZoom();
      };
      viewerModal.querySelector('#sgvZoomIn').addEventListener('click', () => { zoomLevel = Math.min(3, zoomLevel + 0.5); applyZoom(); });
      viewerModal.querySelector('#sgvZoomOut').addEventListener('click', () => { zoomLevel = Math.max(1, zoomLevel - 0.5); applyZoom(); });
      viewerModal.querySelector('#sgvZoomReset').addEventListener('click', () => { zoomLevel = 1; applyZoom(); });
      viewerModal.querySelector('#sgvPrev')?.addEventListener('click', () => go(-1));
      viewerModal.querySelector('#sgvNext')?.addEventListener('click', () => go(1));
      viewerModal.querySelector('#sgvClose').addEventListener('click', () => viewerModal.close());
      viewerModal.querySelector('.sgv-stage').addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
      viewerModal.querySelector('.sgv-stage').addEventListener('touchend', e => {
        if (touchStartX === null || gallery.length < 2) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }, { passive: true });
      viewerModal.onkeydown = (e) => {
        if (e.key === 'ArrowLeft' && gallery.length > 1) go(-1);
        if (e.key === 'ArrowRight' && gallery.length > 1) go(1);
      };
      viewerModal.onclose = () => zoomTrigger.focus();
      if (!viewerModal.open) viewerModal.showModal();
    }

    zoomTrigger.addEventListener('click', () => {
      const idx = [...thumbs].findIndex(t => t.classList.contains('active'));
      openViewer(idx >= 0 ? idx : 0);
    });

    // Desktop pointer-based magnifier (only when image naturalWidth >= 500px)
    if (window.matchMedia('(pointer: fine)').matches) {
      zoomTrigger.addEventListener('mousemove', e => {
        if (!mainImg.naturalWidth || mainImg.naturalWidth < 500) return;
        const r = zoomTrigger.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        mainImg.style.transformOrigin = `${x}% ${y}%`;
        mainImg.style.transform = 'scale(1.65)';
      });
      zoomTrigger.addEventListener('mouseleave', () => {
        mainImg.style.transform = '';
      });
    }

    if (cement) {
      const showFallback = () => {
        zoomTrigger.insertAdjacentHTML('afterend', cementPhotoFallback());
        zoomTrigger.remove();
        document.getElementById('galleryImageNote').hidden = true;
      };
      if (mainImg.complete && !mainImg.naturalWidth) showFallback();
      else mainImg.addEventListener('error', showFallback, { once: true });
    }
  }

  wrapper.querySelectorAll('.variant-chips').forEach(group => {
    group.addEventListener('click', event => {
      const chip = event.target.closest('.variant-chip');
      if (!chip) return;
      group.querySelectorAll('.variant-chip').forEach(c => {
        c.classList.toggle('active', c === chip);
        c.setAttribute('aria-pressed', String(c === chip));
      });
      if (group.dataset.variantType === 'size') selectedSize = chip.dataset.value;
      if (group.dataset.variantType === 'finish') selectedFinish = chip.dataset.value;
    });
  });

  function getSelectedVariant() {
    if (!selectedSize && !selectedFinish) return null;
    return { size: selectedSize, finish: selectedFinish };
  }

  // Quantity Stepper and Subtotal Update
  const qtyInput = document.getElementById('detailsQtyInput');
  const plusBtn = document.getElementById('detailsQtyPlus');
  const minusBtn = document.getElementById('detailsQtyMinus');
  const subtotalEl = document.getElementById('subtotalDisplay');

  function updateSubtotal() {
    const qty = normalizeQuantity(qtyInput.value, initialQty, product.unit);
    if (hasPrice && subtotalEl) {
      const sub = Math.round(product.price * qty * 100) / 100;
      subtotalEl.innerHTML = `Estimated subtotal <strong>₹ ${sub.toLocaleString('en-IN')}</strong> (${qty} ${escapeHtml(product.unit)})`;
    }
  }

  const stepDelta = isDecimalUnit(product.unit) && String(product.unit).toLowerCase() === 'ton' ? 0.5 : 1;
  plusBtn.addEventListener('click', () => {
    qtyInput.value = normalizeQuantity(normalizeQuantity(qtyInput.value, initialQty, product.unit) + stepDelta, initialQty, product.unit);
    updateSubtotal();
  });

  minusBtn.addEventListener('click', () => {
    qtyInput.value = normalizeQuantity(normalizeQuantity(qtyInput.value, initialQty, product.unit) - stepDelta, initialQty, product.unit);
    updateSubtotal();
  });

  qtyInput.addEventListener('input', updateSubtotal);
  qtyInput.addEventListener('change', () => {
    qtyInput.value = normalizeQuantity(qtyInput.value, initialQty, product.unit);
    updateSubtotal();
  });

  // Add to Cart & Buy Now buttons
  document.getElementById('detailsAddToCartBtn').addEventListener('click', () => {
    const qty = normalizeQuantity(qtyInput.value, initialQty, product.unit);
    CartManager.addItem(product.id, qty, getSelectedVariant());
  });

  document.getElementById('detailsBuyNowBtn').addEventListener('click', () => {
    const qty = normalizeQuantity(qtyInput.value, initialQty, product.unit);
    CartManager.buyNow(product.id, qty, getSelectedVariant());
  });

  document.getElementById('detailsEnquiryForm').addEventListener('submit', event => {
    event.preventDefault();
    const area = readEnquiryArea(event.currentTarget);
    if (!area || !qtyInput.reportValidity()) return;
    const quantity = Number(qtyInput.value) || Number(qtyInput.min);
    const v = getSelectedVariant();
    const vText = v ? [v.size && `Size: ${v.size}`, v.finish && `Finish: ${v.finish}`].filter(Boolean).join(', ') : '';
    const displayName = vText ? `${product.name} (${vText})` : product.name;
    const msg = `Hello Sahu Traders,\n\nI would like to enquire about:\n- ${displayName}: ${quantity} ${product.unit}\nDelivery Area: ${area}\n\nPlease confirm price and availability.`;
    const waUrl = `https://wa.me/919430047804?text=${encodeURIComponent(msg)}`;
    if (window.SahuPolish?.openEnquiryPreview) {
      window.SahuPolish.openEnquiryPreview({ title: 'WhatsApp Enquiry Preview', message: msg, waUrl });
    } else {
      openMaterialEnquiry([{ name: displayName, quantity, unit: product.unit }], area);
    }
  });

  // Render Related Products (same category, excluding current product)
  const related = products.filter(p => !p.catalogueHidden && p.id !== product.id && (
    isSimpolo
      ? (p.brand?.toLowerCase() === 'simpolo' && (p.simpoloType || 'tiles') === (product.simpoloType || 'tiles'))
      : (p.categorySlug === product.categorySlug && (!cement || p.cement))
  ))
    .sort((a, b) => {
      if (isSimpolo && product.collection) {
        return Number(b.collection === product.collection) - Number(a.collection === product.collection);
      }
      return cement ? Number(b.brand === product.brand) - Number(a.brand === product.brand) : 0;
    })
    .slice(0, 4);
  if (cement) {
    const heading = relatedGrid?.parentElement.querySelector('h2');
    if (heading) heading.textContent = 'Related Cement Products';
  } else if (isSimpolo) {
    const heading = relatedGrid?.parentElement.querySelector('h2');
    if (heading) heading.textContent = product.collection ? `More from Simpolo ${product.collection}` : 'Related Simpolo Products';
  }
  if (relatedGrid && related.length) {
    relatedGrid.innerHTML = related.map(renderProductCard).join('');
    initProductCardControls(relatedGrid);
  }

  // Track Recently Viewed & Sync Saved Buttons
  window.SahuSmartExp?.trackRecentlyViewed(product.id);
  window.SahuSmartExp?.syncSavedButtons();

  // Add Save, Copy Link, and Share controls in info column
  const infoCol = wrapper.querySelector('.info-column');
  if (infoCol) {
    const shareBar = document.createElement('div');
    shareBar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;';
    shareBar.innerHTML = `
      <button type="button" class="smart-btn-outline" data-save-id="${escapeHtml(product.id)}">Save Product</button>
      <button type="button" class="smart-btn-outline" id="btnCopyProductLink">Copy Product Link</button>
      <button type="button" class="smart-btn-outline" id="btnShareProduct">Share</button>
    `;
    infoCol.appendChild(shareBar);
    window.SahuSmartExp?.syncSavedButtons();
    shareBar.querySelector('[data-save-id]').addEventListener('click', () => window.SahuSmartExp?.toggleSaved(product.id));
    shareBar.querySelector('#btnCopyProductLink').addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
      if (typeof showToast === 'function') showToast('Product link copied.');
    });
    shareBar.querySelector('#btnShareProduct').addEventListener('click', async () => {
      if (navigator.share) {
        try { await navigator.share({ title: product.name, url: window.location.href }); return; } catch {}
      }
      window.open(`https://wa.me/?text=${encodeURIComponent(`${product.name} - ${window.location.href}`)}`, '_blank', 'noopener,noreferrer');
    });
  }

  // Smart Accessory Suggestions & Suggested Products Together
  const accCategory = product.categorySlug === 'tiles' ? 'cement' : product.categorySlug === 'cement' ? 'sand' : product.categorySlug === 'plumbing' ? 'tiles' : 'electrical';
  const accessories = products.filter(p => !p.catalogueHidden && p.categorySlug === accCategory && p.id !== product.id).slice(0, 3);
  if (accessories.length && relatedGrid?.parentElement) {
    const bundleWrap = document.createElement('section');
    bundleWrap.className = 'bundle-box';
    bundleWrap.id = 'suggestedTogetherSection';
    bundleWrap.innerHTML = `
      <h2 style="font-size:1.1rem;color:#061A2B;margin:0 0 4px;">Suggested Products Together</h2>
      <p style="font-size:0.8rem;color:#64748B;margin:0 0 12px;">Related accessories &mdash; confirm compatibility with Sahu Traders before ordering.</p>
      <div id="bundleItemsList">
        ${accessories.map(a => `
          <label class="bundle-item-row">
            <input type="checkbox" checked data-bundle-id="${escapeHtml(a.id)}" data-bundle-qty="${a.minimumQuantity || 1}">
            <span style="flex:1;"><strong>${escapeHtml(a.name)}</strong> (${a.minimumQuantity || 1} ${escapeHtml(a.unit || 'Unit')})</span>
            <span style="font-weight:700;color:#061A2B;">${a.price ? `₹${a.price.toLocaleString('en-IN')}/${escapeHtml(a.unit)}` : 'Contact for Price'}</span>
          </label>
        `).join('')}
      </div>
      <div style="margin-top:12px;">
        <button type="button" class="smart-btn-navy" id="btnAddBundleCart">Add Selected to Enquiry Cart</button>
      </div>
    `;
    relatedGrid.parentElement.insertAdjacentElement('beforebegin', bundleWrap);
    bundleWrap.querySelector('#btnAddBundleCart').addEventListener('click', () => {
      const checked = [...bundleWrap.querySelectorAll('input[type="checkbox"]:checked')];
      if (!checked.length) return;
      checked.forEach(cb => CartManager.addItem(cb.dataset.bundleId, Number(cb.dataset.bundleQty) || 1));
    });
  }

  // Recently Viewed Products section
  if (relatedGrid?.parentElement) {
    const rvSec = document.createElement('section');
    rvSec.id = 'detailsRecentlyViewed';
    rvSec.className = 'smart-extra-section';
    rvSec.hidden = true;
    relatedGrid.parentElement.insertAdjacentElement('afterend', rvSec);
    window.SahuSmartExp?.renderRecentlyViewedSection('detailsRecentlyViewed', products, product.id);
  }
});
