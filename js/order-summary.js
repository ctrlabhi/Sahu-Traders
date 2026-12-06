'use strict';

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SahuOrder = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const BIHAR_DISTRICTS = [
    'Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur', 'Bhojpur', 'Buxar',
    'Darbhanga', 'East Champaran (Motihari)', 'Gaya', 'Gopalganj', 'Jamui', 'Jehanabad',
    'Kaimur (Bhabua)', 'Katihar', 'Khagaria', 'Kishanganj', 'Lakhisarai', 'Madhepura',
    'Madhubani', 'Munger', 'Muzaffarpur', 'Nalanda', 'Nawada', 'Patna', 'Purnia', 'Rohtas',
    'Saharsa', 'Samastipur', 'Saran', 'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan',
    'Supaul', 'Vaishali', 'West Champaran (Bettiah)'
  ];

  const CUSTOMER_TYPES = [
    'Individual Customer',
    'Contractor',
    'Builder',
    'Business',
    'Other'
  ];

  const DECIMAL_UNITS = new Set(['ton', 'kg', 'sq. ft.', 'cft', 'meter']);

  function isDecimalUnit(unit) {
    return DECIMAL_UNITS.has(String(unit || '').trim().toLowerCase());
  }

  function normalizeOrderQuantity(value, fallback = 1, unit = '') {
    const raw = typeof value === 'string' ? value.trim() : value;
    const num = Number(raw);
    if (!Number.isFinite(num) || num <= 0) {
      return fallback;
    }
    const clamped = Math.min(99999, num);
    if (isDecimalUnit(unit)) {
      return Math.max(0.01, Math.round(clamped * 100) / 100);
    }
    return Math.max(1, Math.round(clamped));
  }

  function formatQuantity(qty, unit = '') {
    const num = Number(qty) || 0;
    if (isDecimalUnit(unit) && !Number.isInteger(num)) {
      return Number(num.toFixed(2)).toString();
    }
    return String(Math.round(num));
  }

  function formatINR(value, forceDecimals = false) {
    const num = Number(value) || 0;
    const hasFraction = Math.abs(num - Math.round(num)) > 0.001;
    return '₹ ' + new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: forceDecimals || hasFraction ? 2 : 0,
      maximumFractionDigits: 2
    }).format(num);
  }

  function istDateTimeParts(now = new Date()) {
    const numFmt = new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'Asia/Kolkata'
    });
    const partsFmt = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata'
    });

    const ymdParts = numFmt.format(now).split('-');
    const ymd = ymdParts.join('');
    const parts = Object.fromEntries(partsFmt.formatToParts(now).map(p => [p.type, p.value]));
    const dateDisplay = `${parts.day}/${parts.month}/${parts.year}`;
    const timeDisplay = `${parts.hour}:${parts.minute} ${String(parts.dayPeriod || '').toUpperCase()} IST`;

    return { ymd, dateDisplay, timeDisplay, full: `${dateDisplay}, ${timeDisplay}` };
  }

  let sessionNonce = '';
  function getSessionNonce() {
    if (sessionNonce) return sessionNonce;
    try {
      const key = 'sahu_order_session_nonce';
      sessionNonce = sessionStorage.getItem(key) || '';
      if (!sessionNonce) {
        sessionNonce = Math.random().toString(36).slice(2, 8).toUpperCase();
        sessionStorage.setItem(key, sessionNonce);
      }
    } catch {
      sessionNonce = Math.random().toString(36).slice(2, 8).toUpperCase();
    }
    return sessionNonce;
  }

  function hash36(input) {
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (ch + i);
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
    const combined = (h1.toString(36) + h2.toString(36)).toUpperCase().replace(/[^A-Z0-9]/g, '');
    return (combined + 'ST0000').slice(0, 6);
  }

  function createOrderMeta(items = [], customer = {}, now = new Date()) {
    const ist = istDateTimeParts(now);
    const sigItems = items.map(item => [
      item.id,
      normalizeOrderQuantity(item.quantity, 1, item.unit),
      item.unit || '',
      ...(item.variant ? [item.variant] : [])
    ].join(':')).join('|');

    const sigCustomer = [
      customer.deliveryMethod || 'delivery',
      customer.fullName || '',
      customer.mobile || '',
      customer.address || '',
      customer.city || '',
      customer.district || '',
      customer.pincode || ''
    ].map(s => String(s).trim().toLowerCase()).join('|');

    const code = hash36(`${getSessionNonce()}|${ist.ymd}|${sigItems}|${sigCustomer}`);
    return {
      orderRef: `ST-${ist.ymd}-${code}`,
      date: ist.dateDisplay,
      time: ist.timeDisplay,
      timestamp: ist.full
    };
  }

  function amountInWordsINR(amount) {
    const clean = Math.max(0, Number(amount) || 0);
    const roundedPaise = Math.round(clean * 100);
    const rupees = Math.floor(roundedPaise / 100);
    const paise = roundedPaise % 100;

    const ones = [
      '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
      'Seventeen', 'Eighteen', 'Nineteen'
    ];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    const twoDigits = n => (n < 20 ? ones[n] : tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : ''));
    const threeDigits = n => {
      if (n === 0) return '';
      const h = Math.floor(n / 100);
      const rem = n % 100;
      return (h ? ones[h] + ' Hundred' + (rem ? ' ' : '') : '') + (rem ? twoDigits(rem) : '');
    };
    const intWords = n => {
      if (n === 0) return 'Zero';
      const chunks = [];
      const crore = Math.floor(n / 10000000);
      const lakh = Math.floor((n % 10000000) / 100000);
      const thousand = Math.floor((n % 100000) / 1000);
      const rest = n % 1000;
      if (crore) chunks.push(intWords(crore) + ' Crore');
      if (lakh) chunks.push(twoDigits(lakh) + ' Lakh');
      if (thousand) chunks.push(twoDigits(thousand) + ' Thousand');
      if (rest) chunks.push(threeDigits(rest));
      return chunks.join(' ');
    };

    const rupeeLabel = rupees === 1 ? 'Rupee' : 'Rupees';
    const paisePart = paise ? ' and ' + twoDigits(paise) + (paise === 1 ? ' Paisa' : ' Paise') : '';
    return `${intWords(rupees)} ${rupeeLabel}${paisePart} Only`;
  }

  function hasValidPrice(price) {
    return price !== null && price !== undefined && Number.isFinite(Number(price)) && Number(price) >= 0;
  }

  function cementOrderDetails(item) {
    const cement = item.cement;
    if (!cement) return '';
    return [[cement.type, cement.grade].filter(Boolean).join(' '), cement.packLabel].filter(Boolean).join(' · ');
  }

  function summarizeOrder(items = []) {
    let subtotalPaise = 0;
    let pricedCount = 0;
    let unpricedCount = 0;

    const lineItems = items.map(item => {
      const qty = normalizeOrderQuantity(item.quantity, 1, item.unit);
      const priced = hasValidPrice(item.price);
      const unitPrice = priced ? Number(item.price) : null;
      const lineTotalPaise = priced ? Math.round(unitPrice * 100 * qty) : null;

      if (priced) {
        subtotalPaise += lineTotalPaise;
        pricedCount++;
      } else {
        unpricedCount++;
      }

      return {
        ...item,
        ...(item.cement ? { cementDetails: cementOrderDetails(item) } : {}),
        quantity: qty,
        unit: item.unit || 'Unit',
        priced,
        unitPrice,
        subtotal: lineTotalPaise !== null ? lineTotalPaise / 100 : null
      };
    });

    const subtotal = subtotalPaise / 100;
    return {
      items: lineItems,
      productLines: lineItems.length,
      pricedCount,
      unpricedCount,
      hasEstimatedPrices: pricedCount > 0,
      hasPartialEstimate: unpricedCount > 0 && pricedCount > 0,
      subtotal
    };
  }

  return {
    BIHAR_DISTRICTS,
    CUSTOMER_TYPES,
    isDecimalUnit,
    normalizeOrderQuantity,
    formatQuantity,
    formatINR,
    istDateTimeParts,
    createOrderMeta,
    amountInWordsINR,
    hasValidPrice,
    summarizeOrder
  };
});
