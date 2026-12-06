function productCardBadge(item) {
  if (item.brandStatus === 'confirmed') return item.brand;
  const specs = item.specifications;
  return specs?.Grade || specs?.Material || specs?.Finish || specs?.Type || item.subcategory || item.category;
}

function cementPhotoFallback() {
  return `<span class="cement-photo-fallback">
    <img src="/assets/images/products/photo-unavailable.svg" width="480" height="380" alt="">
    <span>Product photo unavailable</span>
  </span>`;
}

function renderProductCard(item) {
  const minQty = item.minimumQuantity || 1;
  const hasPrice = item.price !== null && item.price !== undefined;
  const priceStr = hasPrice ? `₹ ${item.price.toLocaleString('en-IN')}` : 'Contact for Price';
  const initialSubtotal = hasPrice ? item.price * minQty : null;
  let thumb = item.thumbnail || item.images?.[0] || item.image || (item.imageProvenance === 'Model Photo Unavailable' ? '/assets/images/products/photo-unavailable.svg' : '/assets/images/categories/cat-tiles.webp');
  if (thumb && !thumb.startsWith('/') && !thumb.startsWith('http') && !thumb.startsWith('data:')) thumb = '/' + thumb;
  const unit = item.unit || 'Unit';
  const decimal = typeof isDecimalUnit === 'function' && isDecimalUnit(unit);
  const cementTypes = item.cement?.typeFilters;
  const hasCementPhoto = item.cement?.photo === 'manufacturer';
  const categoryLabel = cementTypes?.length > 1
    ? cementTypes.map(type => type === 'Composite Cement' ? 'PCC' : type.replace(' Cement', '')).join(' / ')
    : item.subcategory || item.category;
  const isSimpolo = item.brand?.toLowerCase() === 'simpolo';
  const simpoloMeta = isSimpolo ? [
    item.collection,
    item.modelCode,
    item.sizes?.[0]
  ].filter(Boolean).slice(0, 2).join(' · ') : '';

  return `
    <article class="product-item-card${item.cement ? ' cement-product-card' : ''}${isSimpolo ? ' simpolo-product-card' : ''}" data-id="${item.id}" data-unit="${escapeHtml(unit)}">
      <div class="product-item-thumb">
        <a href="/product-details.html?id=${item.id}" aria-label="View details for ${escapeHtml(item.name)}">
          ${item.cement && !hasCementPhoto ? cementPhotoFallback() : `<img src="${thumb}" alt="" ${item.imageWidth ? `width="${item.imageWidth}" height="${item.imageHeight}"` : ''} loading="lazy" decoding="async"${hasCementPhoto ? ' data-cement-photo' : ''}>`}
        </a>
        ${item.cement ? '' : `<span class="product-badge">${escapeHtml(productCardBadge(item))}</span>`}
        <button type="button" class="btn-save-product" data-save-id="${escapeHtml(item.id)}" aria-label="Save ${escapeHtml(item.name)}" aria-pressed="false" title="Save Product">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
        </button>
      </div>
      <div class="product-item-details">
        ${item.cement ? `<span class="cement-card-brand">${escapeHtml(item.brandStatus === 'confirmed' ? item.brand : 'Cement')}</span>` : `
          <p class="product-image-note">${productImageNote(thumb, item)}</p>
          <span class="product-cat-label">${escapeHtml(categoryLabel)}</span>`}
        <h3 class="product-item-title">
          <a href="/product-details.html?id=${item.id}">${escapeHtml(item.name)}</a>
        </h3>
        ${item.cement ? `<p class="cement-card-pack">${escapeHtml([
          categoryLabel, item.cement.grade && `Grade ${item.cement.grade}`, item.cement.packLabel
        ].filter(Boolean).join(' · '))}</p>` : simpoloMeta ? `<p class="cement-card-pack">${escapeHtml(simpoloMeta)}</p>` : ''}

        <div class="product-price-row">
          <span class="product-price-label">${priceStr}</span>
          ${hasPrice ? `<span class="product-unit">/ ${escapeHtml(unit)}</span>` : ''}
          ${hasPrice ? `<span class="indicative-badge">Indicative Price</span>` : ''}
        </div>

        ${hasPrice ? `
          <div class="card-subtotal-text">
            Est. subtotal ₹ ${initialSubtotal.toLocaleString('en-IN')}
          </div>
        ` : ''}

        <div class="product-qty-row">
          <span class="product-qty-label">Qty</span>
          <div class="qty-control">
            <button type="button" class="qty-btn minus" aria-label="Decrease quantity">−</button>
            <input type="number" class="qty-input" value="${minQty}" min="${decimal ? '0.01' : '1'}" max="99999" step="${decimal ? 'any' : '1'}" inputmode="${decimal ? 'decimal' : 'numeric'}" aria-label="Quantity in ${escapeHtml(unit)}" data-unit-price="${hasPrice ? item.price : ''}">
            <button type="button" class="qty-btn plus" aria-label="Increase quantity">+</button>
          </div>
          <span class="product-unit">${escapeHtml(unit)}</span>
        </div>

        <div class="product-actions-row">
          <button type="button" class="btn-add-cart">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>
            <span>Add to Cart</span>
          </button>
          <button type="button" class="btn-buy-now">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            <span>Buy Now</span>
          </button>
        </div>
        <a href="/product-details.html?id=${item.id}" class="product-card-details-link">
          Product Details &rarr;
        </a>
      </div>
    </article>
  `;
}

function initProductCardControls(grid) {
  grid.addEventListener('error', event => {
    if (event.target.matches('img[data-cement-photo]')) {
      event.target.insertAdjacentHTML('afterend', cementPhotoFallback());
      event.target.remove();
    }
  }, true);

  function updateSubtotal(card, input) {
    const subtotal = card.querySelector('.card-subtotal-text');
    if (subtotal && input.dataset.unitPrice !== '') {
      const price = Number(input.dataset.unitPrice);
      const unit = card.dataset.unit || '';
      const qty = normalizeQuantity(input.value, 1, unit);
      subtotal.textContent = `Est. subtotal ₹ ${Math.round(price * qty * 100 / 100).toLocaleString('en-IN')}`;
    }
  }

  grid.addEventListener('click', event => {
    const saveBtn = event.target.closest('.btn-save-product');
    if (saveBtn && window.SahuSmartExp) {
      window.SahuSmartExp.toggleSaved(saveBtn.dataset.saveId);
      return;
    }
    const action = event.target.closest('.qty-btn, .btn-add-cart, .btn-buy-now');
    if (!action) return;
    const card = action.closest('.product-item-card');
    const input = card.querySelector('.qty-input');
    const unit = card.dataset.unit || '';
    const quantity = normalizeQuantity(input.value, 1, unit);
    if (action.matches('.btn-add-cart')) {
      CartManager.addItem(card.dataset.id, quantity);
      return;
    }
    if (action.matches('.btn-buy-now')) {
      CartManager.buyNow(card.dataset.id, quantity);
      return;
    }
    const delta = (typeof isDecimalUnit === 'function' && isDecimalUnit(unit) && unit.toLowerCase() === 'ton') ? 0.5 : 1;
    input.value = normalizeQuantity(quantity + (action.matches('.plus') ? delta : -delta), 1, unit);
    updateSubtotal(card, input);
  });

  for (const type of ['input', 'change']) {
    grid.addEventListener(type, event => {
      const input = event.target;
      if (!input.matches('.qty-input')) return;
      const card = input.closest('.product-item-card');
      const unit = card?.dataset.unit || '';
      if (type === 'change') input.value = normalizeQuantity(input.value, 1, unit);
      updateSubtotal(card, input);
    });
  }
}
