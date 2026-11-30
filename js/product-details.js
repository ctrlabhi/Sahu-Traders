/**
 * SAHU TRADERS - PRODUCT DETAILS SCRIPT
 */

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || 'tile-01';
  const wrapper = document.getElementById('productDetailsWrapper');
  const relatedGrid = document.getElementById('relatedProductsGrid');

  let products = [];
  try {
    const res = await fetch('data/products.json');
    products = await res.json();
  } catch (e) {
    console.error('Failed to load products.json, using fallback CATALOG_ITEMS', e);
    products = typeof CATALOG_ITEMS !== 'undefined' ? CATALOG_ITEMS : [];
  }

  const product = productId ? products.find(p => p.id === productId) : products[0];

  if (!product) {
    wrapper.innerHTML = `
      <div style="text-align: center; padding: 60px 20px; background: #FFFFFF; border-radius: 12px; border: 1px solid #E2E8F0; margin: 40px auto; max-width: 600px;">
        <svg style="width: 56px; height: 56px; stroke: #EF4444; margin: 0 auto 16px; display: block;" viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <h2 style="color: #03122E; font-size: 1.5rem; margin-bottom: 8px;">Product Not Found</h2>
        <p style="margin: 8px 0 24px; color: #64748B; font-size: 0.95rem;">The material or tile item you requested (ID: <code>${escapeHtml(productId)}</code>) does not exist in our catalog or has been moved.</p>
        <a href="products.html" class="hero-cta-btn" style="display: inline-flex;">Back to Product Catalogue</a>
      </div>
    `;
    return;
  }

  // Update Page Title
  document.title = `${product.name} | Sahu Traders - Kothia, Samastipur`;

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
    image: product.image || (product.images && product.images[0]),
    description: product.description || product.name,
    brand: {
      '@type': 'Brand',
      name: product.brand || 'Standard Grade'
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price || 0,
      priceValidUntil: '2026-12-31',
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'HomeGoodsStore',
        name: 'Sahu Traders',
        telephone: '+919430047804'
      }
    }
  });

  // Render Product Details
  const initialQty = product.minimumQuantity || 1;
  const hasPrice = product.price !== null && product.price !== undefined;
  const initialSubtotal = hasPrice ? product.price * initialQty : null;

  wrapper.innerHTML = `
    <div class="product-details-container">
      <!-- Left: Image Gallery -->
      <div class="gallery-column">
        <div class="gallery-main">
          <img id="mainGalleryImg" src="${product.images && product.images[0] ? product.images[0] : (product.image || 'assets/images/categories/cat-tiles.webp')}" alt="${escapeHtml(product.name)}">
        </div>
        <div class="gallery-thumbs">
          ${(product.images || [product.image || 'assets/images/categories/cat-tiles.webp']).map((img, idx) => `
            <div class="gallery-thumb ${idx === 0 ? 'active' : ''}" data-src="${img}">
              <img src="${img}" alt="${escapeHtml(product.name)} thumb">
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Right: Product Information -->
      <div class="info-column">
        <span class="product-brand-tag">${escapeHtml(
          (product.brand && product.brand.toLowerCase() === 'simpolo') ? 'Simpolo Ceramics' :
          (product.brand && !product.brand.toLowerCase().includes('sahu') && !product.brand.toLowerCase().includes('verified')) ? product.brand :
          (product.subcategory || product.category)
        )}</span>
        <h1 class="product-main-heading">${escapeHtml(product.name)}</h1>
        <p style="font-size: 0.88rem; color: #475569; margin-bottom: 16px;">Category: <strong>${escapeHtml(product.category)}</strong> ${product.subcategory ? `• <em>${escapeHtml(product.subcategory)}</em>` : ''}</p>

        <!-- Pricing Block -->
        <div class="price-box">
          <div>
            ${hasPrice ? `
              <span class="price-value">Rs. ${product.price}</span>
              <span style="font-size: 0.95rem; font-weight: 600; color: #475569;">/ ${escapeHtml(product.unit)}</span>
              <span class="price-indicative-tag">Indicative Price</span>
            ` : `
              <span class="price-value" style="font-size: 1.35rem;">Contact for Price</span>
            `}
          </div>
          ${hasPrice ? `
            <div class="subtotal-preview" id="subtotalDisplay">
              Estimated Subtotal: <strong>Rs. ${initialSubtotal.toLocaleString('en-IN')}</strong> (${initialQty} ${escapeHtml(product.unit)})
            </div>
          ` : ''}
          <div style="font-size: 0.76rem; color: #64748B; margin-top: 6px;">
            Final pricing, product availability and delivery charges will be confirmed by Sahu Traders.
          </div>
        </div>

        <!-- Quantity Selector -->
        <div style="margin-bottom: 20px;">
          <label style="display: block; font-size: 0.85rem; font-weight: 700; color: #03122E; margin-bottom: 8px;">
            Select Required Quantity (${escapeHtml(product.unit)}):
          </label>
          <div style="display: flex; align-items: center; gap: 12px;">
            <div class="qty-control" style="border-width: 1.5px;">
              <button type="button" class="qty-btn" id="detailsQtyMinus" style="width: 36px; height: 36px; font-size: 1.1rem;">-</button>
              <input type="number" class="qty-input" id="detailsQtyInput" value="${initialQty}" min="1" max="99999" style="width: 65px; height: 36px; font-size: 1rem;">
              <button type="button" class="qty-btn" id="detailsQtyPlus" style="width: 36px; height: 36px; font-size: 1.1rem;">+</button>
            </div>
            <span style="font-size: 0.85rem; color: #64748B; font-weight: 600;">${escapeHtml(product.unit)}</span>
          </div>
        </div>

        <!-- Enquiry actions -->
        <form id="detailsEnquiryForm">
          <div class="form-group">
            <label for="detailsEnquiryArea" class="form-label">Village, town or area for WhatsApp</label>
            <input type="text" name="area" id="detailsEnquiryArea" class="form-control" maxlength="100" autocomplete="address-level2" placeholder="e.g. Kothia, Samastipur" required>
          </div>
          <div class="btn-action-group">
          <button type="button" id="detailsAddToCartBtn" class="hero-cta-btn" style="background: var(--color-primary-navy); box-shadow: 0 4px 12px rgba(3,18,46,0.3);">
            <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2;"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>
            <span>Add to Enquiry Cart</span>
          </button>
          
          <button type="submit" id="detailsWhatsAppBtn" class="hero-cta-btn" style="background: #25D366; box-shadow: 0 4px 12px rgba(37,211,102,0.35);">
            <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: currentColor;"><path d="M17.5 14.4c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.2.3-.4.1-.1.1-.2.2-.4.1-.1 0-.3 0-.4-.1-.1-.5-1.3-.7-1.8-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.5-.3z"/></svg>
            <span>Enquire on WhatsApp</span>
          </button>

          <a href="tel:+919430047804" class="hero-cta-btn" style="background: var(--color-btn-gradient);">
            <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; fill: #FFF;"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
            <span>Call Now</span>
          </a>
          </div>
        </form>

        <!-- Description -->
        <div style="margin-top: 24px; padding-top: 18px; border-top: 1px solid var(--color-border-light);">
          <h3 style="font-size: 1rem; font-weight: 700; color: #03122E; margin-bottom: 8px;">Material Description</h3>
          <p style="font-size: 0.9rem; color: #475569; line-height: 1.55;">${escapeHtml(product.description || '')}</p>
        </div>

        <!-- Specifications Table -->
        ${product.specifications ? `
          <div style="margin-top: 20px;">
            <h3 style="font-size: 1rem; font-weight: 700; color: #03122E; margin-bottom: 8px;">Technical Specifications</h3>
            <table class="spec-table">
              <tbody>
                ${Object.entries(product.specifications).map(([key, val]) => `
                  <tr>
                    <td>${escapeHtml(key)}</td>
                    <td>${escapeHtml(val)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        <!-- Delivery note -->
        <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 6px; padding: 10px 14px; margin-top: 16px; font-size: 0.82rem; color: #92400E;">
          <strong>🚚 Delivery Coverage:</strong> Delivery Available Across Bihar. Delivery charges will be confirmed based on your order quantity and delivery location.
        </div>
      </div>
    </div>
  `;

  // Gallery thumbnail click handler
  const mainImg = document.getElementById('mainGalleryImg');
  const thumbs = document.querySelectorAll('.gallery-thumb');
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      mainImg.src = thumb.dataset.src;
    });
  });

  // Quantity Stepper and Subtotal Update
  const qtyInput = document.getElementById('detailsQtyInput');
  const plusBtn = document.getElementById('detailsQtyPlus');
  const minusBtn = document.getElementById('detailsQtyMinus');
  const subtotalEl = document.getElementById('subtotalDisplay');

  function updateSubtotal() {
    const qty = Math.max(1, parseInt(qtyInput.value || 1, 10));
    qtyInput.value = qty;
    if (hasPrice && subtotalEl) {
      const sub = product.price * qty;
      subtotalEl.innerHTML = `Estimated Subtotal: <strong>Rs. ${sub.toLocaleString('en-IN')}</strong> (${qty} ${escapeHtml(product.unit)})`;
    }
  }

  plusBtn.addEventListener('click', () => {
    qtyInput.value = parseInt(qtyInput.value || 1, 10) + 1;
    updateSubtotal();
  });

  minusBtn.addEventListener('click', () => {
    qtyInput.value = Math.max(1, parseInt(qtyInput.value || 1, 10) - 1);
    updateSubtotal();
  });

  qtyInput.addEventListener('input', updateSubtotal);

  // Add to Enquiry Cart button
  document.getElementById('detailsAddToCartBtn').addEventListener('click', () => {
    const qty = parseInt(qtyInput.value || 1, 10);
    CartManager.addItem(product.id, qty);
  });

  document.getElementById('detailsEnquiryForm').addEventListener('submit', event => {
    event.preventDefault();
    const area = readEnquiryArea(event.currentTarget);
    if (!area || !qtyInput.reportValidity()) return;
    const quantity = Number(qtyInput.value) || Number(qtyInput.min);
    openMaterialEnquiry([{ name: product.name, quantity, unit: product.unit }], area);
  });

  // Render Related Products (same category, excluding current product)
  const related = products.filter(p => p.categorySlug === product.categorySlug && p.id !== product.id).slice(0, 4);
  if (relatedGrid && related.length) {
    relatedGrid.innerHTML = related.map(rel => `
      <div class="product-item-card" data-id="${rel.id}">
        <div class="product-item-thumb">
          <a href="product-details.html?id=${rel.id}">
            <img src="${rel.images && rel.images[0] ? rel.images[0] : (rel.image || 'assets/images/categories/cat-tiles.webp')}" alt="${escapeHtml(rel.name)}" loading="lazy">
          </a>
          <span class="product-badge">${escapeHtml(rel.brand || 'Verified')}</span>
        </div>
        <div class="product-item-details">
          <span class="product-cat-label">${escapeHtml(rel.category)}</span>
          <h3 class="product-item-title"><a href="product-details.html?id=${rel.id}">${escapeHtml(rel.name)}</a></h3>
          <div class="product-price-label">
            ${rel.price !== null ? `Rs. ${rel.price} <span style="font-size: 0.75rem; color: #64748B;">/ ${escapeHtml(rel.unit)}</span>` : 'Contact for Price'}
          </div>
          <div class="product-actions-row">
            <a href="product-details.html?id=${rel.id}" class="btn-add-cart" style="text-decoration: none; display: flex; align-items: center; justify-content: center;">
              View Details
            </a>
            <button type="button" class="btn-whatsapp-quote" onclick="CartManager.addItem('${rel.id}', ${rel.minimumQuantity || 1})">
              + Enquiry
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }
});
