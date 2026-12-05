'use strict';

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./order-summary.js'));
  } else {
    root.SahuWhatsAppOrder = factory(root.SahuOrder);
  }
})(typeof window !== 'undefined' ? window : globalThis, function (Order) {
  const WHATSAPP_BASE = 'https://wa.me/919430047804';
  const DIRECT_URL_LIMIT = 4500;

  function cleanText(val) {
    return String(val ?? '').trim();
  }

  function formatBrandLine(item) {
    const brand = cleanText(item.brand);
    if (!brand || brand.toLowerCase() === 'standard commercial' || brand.toLowerCase() === 'verified') {
      return null;
    }
    return `Brand: ${brand}`;
  }

  function buildCustomerAndDeliveryLines(customer = {}) {
    const lines = [];
    lines.push('*CUSTOMER DETAILS*', '');
    if (cleanText(customer.fullName)) lines.push(`Name: ${cleanText(customer.fullName)}`);
    if (cleanText(customer.mobile)) lines.push(`Mobile: ${cleanText(customer.mobile)}`);
    if (cleanText(customer.altMobile)) lines.push(`Alternate Mobile: ${cleanText(customer.altMobile)}`);
    if (cleanText(customer.customerType)) lines.push(`Customer Type: ${cleanText(customer.customerType)}`);
    lines.push('');

    const isPickup = customer.deliveryMethod === 'pickup';
    lines.push('*DELIVERY DETAILS*', '');
    lines.push(`Delivery Method: ${isPickup ? 'Store Pickup' : 'Home / Site Delivery'}`);
    if (isPickup) {
      lines.push('Pickup Location: Sahu Traders, Kothia, Samastipur, Bihar - 848122');
      lines.push('Working Hours: Mon - Sun, 8:00 AM - 10:00 PM');
    } else {
      if (cleanText(customer.address)) lines.push(`Address: ${cleanText(customer.address)}`);
      if (cleanText(customer.city)) lines.push(`Village / Town / City: ${cleanText(customer.city)}`);
      if (cleanText(customer.district)) lines.push(`District: ${cleanText(customer.district)}`);
      if (cleanText(customer.state)) lines.push(`State: ${cleanText(customer.state)}`);
      if (cleanText(customer.pincode)) lines.push(`PIN Code: ${cleanText(customer.pincode)}`);
      if (cleanText(customer.landmark)) lines.push(`Landmark: ${cleanText(customer.landmark)}`);
    }
    return lines;
  }

  function buildWhatsAppOrderMessage({ summary, customer = {}, orderMeta }) {
    const lines = [
      '*NEW MATERIAL ORDER REQUEST*',
      '*SAHU TRADERS*',
      '',
      `Order Reference: ${orderMeta.orderRef}`,
      `Date: ${orderMeta.date}`,
      `Time: ${orderMeta.time}`,
      '',
      ...buildCustomerAndDeliveryLines(customer),
      '',
      '*ORDERED MATERIALS*',
      ''
    ];

    summary.items.forEach((item, index) => {
      const qtyStr = Order.formatQuantity(item.quantity, item.unit);
      lines.push(`${index + 1}. ${cleanText(item.name)}`);
      const brandLine = formatBrandLine(item);
      if (brandLine) lines.push(brandLine);
      if (item.cementDetails) lines.push(cleanText(item.cementDetails));
      lines.push(`Quantity: ${qtyStr} ${item.unit}`);
      lines.push(`Unit Price: ${item.priced ? `${Order.formatINR(item.unitPrice)} / ${item.unit}` : 'Contact for Price'}`);
      lines.push(`Estimated Amount: ${item.subtotal !== null ? Order.formatINR(item.subtotal) : 'To be quoted'}`);
      lines.push('');
    });

    const totalText = summary.hasEstimatedPrices
      ? (summary.hasPartialEstimate
        ? `${Order.formatINR(summary.subtotal)} (Partial Estimate - unpriced items to be quoted)`
        : Order.formatINR(summary.subtotal))
      : 'To be quoted by Sahu Traders';

    lines.push(
      '*ORDER SUMMARY*',
      '',
      `Total Product Lines: ${summary.productLines}`,
      `Estimated Material Total: ${totalText}`,
      'Delivery Charges: To be confirmed',
      `Estimated Order Total: ${totalText}`,
      '',
      'Payment Status: Not Paid',
      'Order Status: Awaiting Confirmation'
    );

    if (cleanText(customer.instructions)) {
      lines.push('', `Additional Instructions: ${cleanText(customer.instructions)}`);
    }

    lines.push('', 'Please confirm product availability, final prices and delivery charges.');
    return lines.join('\n');
  }

  function buildShortWhatsAppMessage({ summary, customer = {}, orderMeta }) {
    const totalText = summary.hasEstimatedPrices
      ? (summary.hasPartialEstimate ? `${Order.formatINR(summary.subtotal)} (Partial Estimate)` : Order.formatINR(summary.subtotal))
      : 'To be quoted';

    const lines = [
      '*NEW MATERIAL ORDER REQUEST*',
      '*SAHU TRADERS*',
      '',
      `Order Reference: ${orderMeta.orderRef}`,
      `Date: ${orderMeta.date} | Time: ${orderMeta.time}`,
      '',
      ...buildCustomerAndDeliveryLines(customer),
      '',
      '*ORDER SUMMARY*',
      `Total Product Lines: ${summary.productLines}`,
      `Estimated Material Total: ${totalText}`,
      'Delivery Charges: To be confirmed',
      'Payment Status: Not Paid',
      'Order Status: Awaiting Confirmation',
      '',
      '(Complete itemized list is attached in the downloaded Order Summary PDF: Sahu-Traders-Order-' + orderMeta.orderRef + '.pdf)'
    ];

    if (cleanText(customer.instructions)) {
      lines.push('', `Additional Instructions: ${cleanText(customer.instructions)}`);
    }
    lines.push('', 'Please confirm product availability, final prices and delivery charges.');
    return lines.join('\n');
  }

  function buildWhatsAppUrl(message) {
    const safeMsg = typeof message.toWellFormed === 'function' ? message.toWellFormed() : message;
    return `${WHATSAPP_BASE}?text=${encodeURIComponent(safeMsg)}`;
  }

  function prepareWhatsAppPayload(params) {
    const fullMessage = buildWhatsAppOrderMessage(params);
    const fullUrl = buildWhatsAppUrl(fullMessage);
    const isLongOrder = fullUrl.length > DIRECT_URL_LIMIT;
    const shortMessage = isLongOrder ? buildShortWhatsAppMessage(params) : fullMessage;
    const whatsappUrl = isLongOrder ? buildWhatsAppUrl(shortMessage) : fullUrl;
    return {
      fullMessage,
      shortMessage,
      whatsappUrl,
      isLongOrder
    };
  }

  function canSharePdfFiles() {
    if (typeof navigator === 'undefined' || typeof File !== 'function' || !navigator.canShare || !navigator.share) {
      return false;
    }
    try {
      const testFile = new File([new Uint8Array([37, 80, 68, 70])], 'test.pdf', { type: 'application/pdf' });
      return navigator.canShare({ files: [testFile] });
    } catch {
      return false;
    }
  }

  async function shareOrderPdfFile(blob, filename, orderMeta) {
    if (!canSharePdfFiles()) return { shared: false, reason: 'unsupported' };
    try {
      const file = new File([blob], filename, { type: 'application/pdf' });
      await navigator.share({
        files: [file],
        title: `Sahu Traders Order Summary (${orderMeta.orderRef})`,
        text: `Order Reference: ${orderMeta.orderRef} - Sahu Traders, Kothia, Samastipur`
      });
      return { shared: true };
    } catch (err) {
      if (err && err.name === 'AbortError') return { shared: false, reason: 'cancelled' };
      return { shared: false, reason: 'error', error: err };
    }
  }

  return {
    WHATSAPP_BASE,
    DIRECT_URL_LIMIT,
    buildWhatsAppOrderMessage,
    buildShortWhatsAppMessage,
    buildWhatsAppUrl,
    prepareWhatsAppPayload,
    canSharePdfFiles,
    shareOrderPdfFile
  };
});
