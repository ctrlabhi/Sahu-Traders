function productCardBadge(item) {
  if (item.brandStatus === 'confirmed') return item.brand;
  const specs = item.specifications;
  return specs?.Grade || specs?.Material || specs?.Finish || specs?.Type || item.subcategory || item.category;
}

function renderProductCard(item) {
  const minQty = item.minimumQuantity || 1;
  const hasPrice = item.price !== null && item.price !== undefined;
  const priceStr = hasPrice ? `₹ ${item.price.toLocaleString('en-IN')}` : 'Contact for Price';
  const initialSubtotal = hasPrice ? item.price * minQty : null;
  const thumb = (item.images && item.images[0]) || item.image || 'assets/images/categories/cat-tiles.webp';

  return `
    <article class="product-item-card" data-id="${item.id}">
      <div class="product-item-thumb">
        <a href="product-details.html?id=${item.id}" aria-label="View details for ${escapeHtml(item.name)}">
          <img src="${thumb}" alt="" loading="lazy" decoding="async">
        </a>
        <span class="product-badge">${escapeHtml(productCardBadge(item))}</span>
      </div>
      <div class="product-item-details">
        <p class="product-image-note">${productImageNote(thumb)}</p>
        <span class="product-cat-label">${escapeHtml(item.subcategory || item.category)}</span>
        <h3 class="product-item-title">
          <a href="product-details.html?id=${item.id}">${escapeHtml(item.name)}</a>
        </h3>

        <div class="product-price-row">
          <span class="product-price-label">${priceStr}</span>
          ${hasPrice ? `<span class="product-unit">/ ${escapeHtml(item.unit)}</span>` : ''}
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
            <input type="number" class="qty-input" value="${minQty}" min="1" max="99999" inputmode="numeric" aria-label="Quantity in ${escapeHtml(item.unit)}" data-unit-price="${hasPrice ? item.price : 0}">
            <button type="button" class="qty-btn plus" aria-label="Increase quantity">+</button>
          </div>
          <span class="product-unit">${escapeHtml(item.unit)}</span>
        </div>

        <div class="product-actions-row">
          <button type="button" class="btn-add-cart">
            Add to Enquiry
          </button>
          <a href="product-details.html?id=${item.id}" class="btn-whatsapp-quote">
            Details
          </a>
        </div>
      </div>
    </article>
  `;
}

function initProductCardControls(grid) {
  function updateSubtotal(card, input) {
    const subtotal = card.querySelector('.card-subtotal-text');
    if (subtotal) {
      const price = Number(input.dataset.unitPrice);
      subtotal.textContent = `Est. subtotal ₹ ${(price * normalizeQuantity(input.value)).toLocaleString('en-IN')}`;
    }
  }

  grid.addEventListener('click', event => {
    const action = event.target.closest('.qty-btn, .btn-add-cart');
    if (!action) return;
    const card = action.closest('.product-item-card');
    const input = card.querySelector('.qty-input');
    const quantity = normalizeQuantity(input.value);
    if (action.matches('.btn-add-cart')) {
      CartManager.addItem(card.dataset.id, quantity);
      return;
    }
    input.value = normalizeQuantity(quantity + (action.matches('.plus') ? 1 : -1));
    updateSubtotal(card, input);
  });

  for (const type of ['input', 'change']) {
    grid.addEventListener(type, event => {
      const input = event.target;
      if (!input.matches('.qty-input')) return;
      if (type === 'change') input.value = normalizeQuantity(input.value);
      updateSubtotal(input.closest('.product-item-card'), input);
    });
  }
}
