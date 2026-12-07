'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  const emptyEl = document.getElementById('checkoutEmpty');
  const mainEl = document.getElementById('checkoutMain');
  const form = document.getElementById('checkoutForm');
  if (!form || !mainEl || !emptyEl) return;

  const districtSelect = document.getElementById('custDistrict');
  const typeSelect = document.getElementById('custType');
  const deliveryFieldsWrap = document.getElementById('deliveryAddressFields');
  const pickupInfoWrap = document.getElementById('storePickupInfo');
  const deliveryBanner = document.getElementById('deliveryConfirmBanner');

  const refEl = document.getElementById('reviewOrderRef');
  const timeEl = document.getElementById('reviewOrderTime');
  const itemsListEl = document.getElementById('reviewItemsList');
  const linesCountEl = document.getElementById('reviewLinesCount');
  const subtotalEl = document.getElementById('reviewSubtotal');
  const totalEl = document.getElementById('reviewTotal');
  const wordsEl = document.getElementById('reviewAmountWords');

  const btnDownloadPdf = document.getElementById('btnDownloadPdf');
  const btnPlaceWhatsapp = document.getElementById('btnPlaceWhatsapp');
  const btnCopyOrder = document.getElementById('btnCopyOrder');
  const btnSharePdf = document.getElementById('btnSharePdf');
  const statusBox = document.getElementById('orderStatusFeedback');
  const longOrderWarn = document.getElementById('longOrderWarning');
  const btnClearAfter = document.getElementById('btnClearCartManual');

  let pdfBundlePromise = null;
  let isGeneratingPdf = false;
  let lastGeneratedPdf = null; // { blob, filename, orderRef }

  // Populate 38 districts of Bihar and customer types
  if (districtSelect) {
    districtSelect.innerHTML = '<option value="">Select District (Bihar)</option>' +
      window.SahuOrder.BIHAR_DISTRICTS.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
  }
  if (typeSelect) {
    typeSelect.innerHTML = '<option value="">Select Customer Type</option>' +
      window.SahuOrder.CUSTOMER_TYPES.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
  }

  const urlParams = new URLSearchParams(window.location.search);
  const isBuyNow = urlParams.get('mode') === 'buynow';
  let buyNowItems = [];
  if (isBuyNow) {
    try {
      const raw = sessionStorage.getItem('sahu_buy_now');
      const items = raw ? JSON.parse(raw) : [];
      if (Array.isArray(items)) buyNowItems = items;
    } catch {
      buyNowItems = [];
    }
  }

  if ((isBuyNow ? buyNowItems : CartManager.getCart()).length) await loadGlobalCatalog();

  function getNormalizedCart() {
    const cart = isBuyNow ? buyNowItems : CartManager.getCart();
    return cart.map(item => {
      const catItem = GLOBAL_CATALOG.find(p => p.id === item.id);
      const name = catItem
        ? (item.variant ? `${catItem.name} (${item.variant})` : catItem.name)
        : item.name;
      return {
        ...item,
        name,
        category: catItem?.category || item.category,
        brand: catItem?.brand || item.brand,
        cement: catItem?.cement,
        price: catItem?.price !== undefined ? catItem.price : item.price,
        unit: catItem?.unit || item.unit || 'Unit',
        image: catItem?.images?.[0] || catItem?.image || item.image || 'assets/images/categories/cat-tiles.webp'
      };
    });
  }

  if (isBuyNow) {
    const editLinks = mainEl.querySelectorAll('a[href$="cart.html"]');
    editLinks.forEach(a => {
      if (buyNowItems[0]?.id) {
        a.href = `/product-details.html?id=${encodeURIComponent(buyNowItems[0].id)}`;
        a.textContent = 'Back to Product';
      } else {
        a.href = '/products.html';
        a.textContent = 'Continue Shopping';
      }
    });
    if (btnClearAfter) btnClearAfter.hidden = true;
  }

  function readCustomerForm() {
    const deliveryMethod = form.querySelector('input[name="deliveryMethod"]:checked')?.value || 'delivery';
    return {
      deliveryMethod,
      fullName: document.getElementById('custName').value.trim(),
      mobile: document.getElementById('custMobile').value.trim(),
      altMobile: document.getElementById('custAltMobile').value.trim(),
      customerType: document.getElementById('custType').value.trim(),
      address: document.getElementById('custAddress').value.trim(),
      city: document.getElementById('custCity').value.trim(),
      district: document.getElementById('custDistrict').value.trim(),
      state: 'Bihar',
      pincode: document.getElementById('custPincode').value.trim(),
      landmark: document.getElementById('custLandmark').value.trim(),
      instructions: document.getElementById('custInstructions').value.trim()
    };
  }

  function setFieldError(inputId, msg) {
    const input = document.getElementById(inputId);
    const errEl = document.getElementById(`err-${inputId}`);
    if (input) input.classList.toggle('is-invalid', Boolean(msg));
    if (errEl) {
      errEl.textContent = msg || '';
      errEl.hidden = !msg;
    }
  }

  function validateForm() {
    const c = readCustomerForm();
    let firstInvalid = null;

    const fail = (id, msg) => {
      setFieldError(id, msg);
      if (!firstInvalid) firstInvalid = document.getElementById(id);
    };
    const pass = id => setFieldError(id, '');

    if (c.fullName.length < 2) fail('custName', 'Enter your full name.');
    else pass('custName');

    if (!/^[6-9]\d{9}$/.test(c.mobile)) fail('custMobile', 'Enter a valid 10-digit Indian mobile number.');
    else pass('custMobile');

    if (c.altMobile && !/^[6-9]\d{9}$/.test(c.altMobile)) fail('custAltMobile', 'Enter a valid 10-digit alternate number or leave blank.');
    else pass('custAltMobile');

    if (!c.customerType) fail('custType', 'Select customer type.');
    else pass('custType');

    if (c.deliveryMethod === 'delivery') {
      if (c.address.length < 5) fail('custAddress', 'Enter complete delivery address.');
      else pass('custAddress');

      if (c.city.length < 2) fail('custCity', 'Enter village, town or city.');
      else pass('custCity');

      if (!c.district) fail('custDistrict', 'Select a district in Bihar.');
      else pass('custDistrict');

      if (!/^[1-9][0-9]{5}$/.test(c.pincode)) fail('custPincode', 'Enter a valid 6-digit PIN code.');
      else pass('custPincode');
    } else {
      ['custAddress', 'custCity', 'custDistrict', 'custPincode'].forEach(pass);
    }

    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: false });
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    return true;
  }

  function toggleDeliveryMode() {
    const method = form.querySelector('input[name="deliveryMethod"]:checked')?.value || 'delivery';
    const isDelivery = method === 'delivery';
    if (deliveryFieldsWrap) deliveryFieldsWrap.hidden = !isDelivery;
    if (deliveryBanner) deliveryBanner.hidden = !isDelivery;
    if (pickupInfoWrap) pickupInfoWrap.hidden = isDelivery;
    updateReviewDisplay();
  }

  function updateReviewDisplay() {
    const cartItems = getNormalizedCart();
    if (!cartItems.length) {
      emptyEl.hidden = false;
      mainEl.hidden = true;
      return;
    }
    emptyEl.hidden = true;
    mainEl.hidden = false;

    const summary = window.SahuOrder.summarizeOrder(cartItems);
    const customer = readCustomerForm();
    const orderMeta = window.SahuOrder.createOrderMeta(summary.items, customer);

    if (refEl) refEl.textContent = orderMeta.orderRef;
    if (timeEl) timeEl.textContent = `${orderMeta.date} · ${orderMeta.time}`;

    if (itemsListEl) {
      itemsListEl.innerHTML = summary.items.map(item => {
        const qtyStr = window.SahuOrder.formatQuantity(item.quantity, item.unit);
        return `
          <div class="review-item-row">
            <img src="${item.image}" alt="${escapeHtml(item.name)}" width="48" height="48">
            <div>
              <div class="review-item-name">${escapeHtml(item.name)}</div>
              <div class="review-item-qty">
                ${qtyStr} ${escapeHtml(item.unit)}
                ${item.priced ? ` × ${window.SahuOrder.formatINR(item.unitPrice)}` : ' · Contact for Price'}
              </div>
            </div>
            <div class="review-item-amt">
              ${item.subtotal !== null ? window.SahuOrder.formatINR(item.subtotal) : 'Quote'}
            </div>
          </div>
        `;
      }).join('');
    }

    if (linesCountEl) linesCountEl.textContent = String(summary.productLines);
    if (subtotalEl) subtotalEl.textContent = summary.hasEstimatedPrices ? window.SahuOrder.formatINR(summary.subtotal) : 'To be quoted';
    if (totalEl) {
      totalEl.textContent = summary.hasEstimatedPrices
        ? (summary.hasPartialEstimate ? `${window.SahuOrder.formatINR(summary.subtotal)} (Partial)` : window.SahuOrder.formatINR(summary.subtotal))
        : 'To be quoted';
    }
    if (wordsEl) {
      wordsEl.innerHTML = `<strong>Amount in Words:</strong> ${summary.hasEstimatedPrices ? window.SahuOrder.amountInWordsINR(summary.subtotal) : 'To be quoted by Sahu Traders'}`;
    }

    return { summary, customer, orderMeta };
  }

  function loadPdfLibrary() {
    if (window.SahuOrderPdf?.generateOrderPdf) {
      return Promise.resolve(window.SahuOrderPdf);
    }
    pdfBundlePromise ??= import('../assets/vendor/sahu-order-pdf.js').then(mod => {
      const api = mod?.generateOrderPdf ? mod : window.SahuOrderPdf;
      if (api?.generateOrderPdf) return api;
      throw new Error('PDF module failed to initialize');
    }).catch(err => {
      pdfBundlePromise = null;
      throw err;
    });
    return pdfBundlePromise;
  }

  async function buildAndDownloadPdf(state) {
    if (isGeneratingPdf) return null;
    isGeneratingPdf = true;
    const origHtml = btnDownloadPdf.innerHTML;
    btnDownloadPdf.disabled = true;
    btnDownloadPdf.textContent = 'Generating PDF Order Summary...';

    try {
      const safeRef = state.orderMeta.orderRef.replace(/[^A-Z0-9-]/gi, '');
      const filename = `Sahu-Traders-Order-${safeRef}.pdf`;

      let blob;
      if (lastGeneratedPdf && lastGeneratedPdf.orderRef === state.orderMeta.orderRef) {
        blob = lastGeneratedPdf.blob;
      } else {
        const { generateOrderPdf } = await loadPdfLibrary();
        const pdfBytes = await generateOrderPdf({
          summary: state.summary,
          customer: state.customer,
          orderMeta: state.orderMeta,
          amountInWords: window.SahuOrder.amountInWordsINR
        });
        blob = new Blob([pdfBytes], { type: 'application/pdf' });
        lastGeneratedPdf = { blob, filename, orderRef: state.orderMeta.orderRef };
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      if (btnSharePdf && window.SahuWhatsAppOrder.canSharePdfFiles()) {
        btnSharePdf.hidden = false;
      }
      showToast(`Downloaded ${filename}`);
      return { blob, filename };
    } catch (err) {
      console.error('PDF generation failed:', err);
      showToast('Could not generate PDF. Please try again.');
      return null;
    } finally {
      isGeneratingPdf = false;
      btnDownloadPdf.disabled = false;
      btnDownloadPdf.innerHTML = origHtml;
    }
  }

  function showOrderReadyFeedback(payload, pdfReady) {
    if (longOrderWarn) {
      longOrderWarn.hidden = !payload.isLongOrder;
    }
    if (statusBox) {
      const shareSupported = window.SahuWhatsAppOrder.canSharePdfFiles();
      statusBox.hidden = false;
      statusBox.querySelector('[data-status-detail]').textContent = payload.isLongOrder
        ? 'Your order has many materials. A summary message was prepared for WhatsApp. Please attach the downloaded PDF file in WhatsApp so Sahu Traders receives every item.'
        : (shareSupported
          ? 'Your order summary is ready. Send the prepared message in WhatsApp, or use "Share Order PDF" to attach the PDF directly.'
          : 'Your order summary is ready. Send the prepared message in WhatsApp to complete your order request. You can also attach the downloaded PDF file manually in WhatsApp. Your order will be confirmed by Sahu Traders.');
      if (pdfReady && btnSharePdf && shareSupported) {
        btnSharePdf.hidden = false;
      }
    }
  }

  // Event listeners
  form.querySelectorAll('input[name="deliveryMethod"]').forEach(radio => {
    radio.addEventListener('change', toggleDeliveryMode);
  });

  form.addEventListener('input', event => {
    if (event.target?.id) setFieldError(event.target.id, '');
    updateReviewDisplay();
  });

  form.addEventListener('change', event => {
    if (event.target?.id) setFieldError(event.target.id, '');
    updateReviewDisplay();
  });

  btnDownloadPdf?.addEventListener('click', async () => {
    if (!validateForm()) return;
    const state = updateReviewDisplay();
    if (!state) return;
    await buildAndDownloadPdf(state);
  });

  btnCopyOrder?.addEventListener('click', async () => {
    if (!validateForm()) return;
    const state = updateReviewDisplay();
    if (!state) return;
    const payload = window.SahuWhatsAppOrder.prepareWhatsAppPayload(state);
    try {
      await navigator.clipboard.writeText(payload.fullMessage);
      showToast('Complete order details copied');
    } catch {
      showToast('Copy failed — please download the PDF instead');
    }
  });

  btnSharePdf?.addEventListener('click', async () => {
    if (!validateForm()) return;
    const state = updateReviewDisplay();
    if (!state) return;
    let pdf = lastGeneratedPdf && lastGeneratedPdf.orderRef === state.orderMeta.orderRef
      ? lastGeneratedPdf
      : await buildAndDownloadPdf(state);
    if (!pdf) return;
    await window.SahuWhatsAppOrder.shareOrderPdfFile(pdf.blob, pdf.filename, state.orderMeta);
  });

  btnPlaceWhatsapp?.addEventListener('click', async () => {
    if (!validateForm()) return;
    const state = updateReviewDisplay();
    if (!state) return;
    const payload = window.SahuWhatsAppOrder.prepareWhatsAppPayload(state);
    const pdf = await buildAndDownloadPdf(state);
    window.open(payload.whatsappUrl, '_blank', 'noopener,noreferrer');
    showOrderReadyFeedback(payload, Boolean(pdf));
  });

  btnClearAfter?.addEventListener('click', () => {
    if (confirm('Clear all items from your cart?')) {
      CartManager.clearCart();
      updateReviewDisplay();
      showToast('Cart cleared');
    }
  });

  toggleDeliveryMode();
});
