'use strict';

import PDFDocument from 'pdfkit';
import qrcode from 'qrcode-generator';

const COLORS = {
  navy: '#03122E',
  navyLight: '#1E293B',
  orange: '#FF7800',
  orangeSoft: '#FFF7ED',
  orangeBorder: '#FDBA74',
  lightGrey: '#F8FAFC',
  border: '#CBD5E1',
  ink: '#0F172A',
  muted: '#475569',
  white: '#FFFFFF'
};

let cachedResources = null;

function sanitizeText(value) {
  return String(value ?? '')
    .normalize('NFC')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

function formatINR(value) {
  const num = Number(value) || 0;
  const hasFraction = Math.abs(num - Math.round(num)) > 0.001;
  return '₹ ' + new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2
  }).format(num);
}

function formatQty(qty, unit) {
  const num = Number(qty) || 0;
  const decUnits = new Set(['ton', 'kg', 'sq. ft.', 'cft', 'meter']);
  if (decUnits.has(String(unit || '').trim().toLowerCase()) && !Number.isInteger(num)) {
    return Number(num.toFixed(2)).toString();
  }
  return String(Math.round(num));
}

async function fetchArrayBuffer(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to load resource: ' + url);
  return res.arrayBuffer();
}

async function svgUrlToPngBytes(url, width = 640, height = 128) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const svgText = await res.text();
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const objUrl = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.src = objUrl;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      const outBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      return outBlob ? new Uint8Array(await outBlob.arrayBuffer()) : null;
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  } catch {
    return null;
  }
}

async function loadResources(overrides = {}) {
  if (overrides.fontRegular && overrides.fontBold) {
    return {
      fontRegular: overrides.fontRegular,
      fontBold: overrides.fontBold,
      logoPng: overrides.logoPng || null
    };
  }
  if (cachedResources) return cachedResources;
  const [fontRegular, fontBold, logoPng] = await Promise.all([
    fetchArrayBuffer('assets/fonts/hind-regular.ttf'),
    fetchArrayBuffer('assets/fonts/hind-bold.ttf'),
    svgUrlToPngBytes('assets/images/branding/logo.svg', 640, 128)
  ]);
  cachedResources = { fontRegular, fontBold, logoPng };
  return cachedResources;
}

export async function generateOrderPdf({
  summary,
  customer,
  orderMeta,
  amountInWords,
  resources: resourceOverrides = {}
}) {
  const res = await loadResources(resourceOverrides);

  const doc = new PDFDocument({
    size: 'A4',
    margin: 36,
    font: res.fontRegular,
    bufferPages: true,
    info: {
      Title: `Sahu Traders Order Summary ${orderMeta.orderRef}`,
      Author: 'Sahu Traders (Prop: Manoj & Rahul)',
      Subject: 'Indicative Material Estimate - Awaiting Confirmation'
    }
  });

  doc.registerFont('Hind', res.fontRegular);
  doc.registerFont('HindBold', res.fontBold);

  const chunks = [];
  doc.on('data', c => chunks.push(c));
  const finished = new Promise((resolve, reject) => {
    doc.on('end', () => {
      const totalLen = chunks.reduce((acc, c) => acc + c.byteLength, 0);
      const out = new Uint8Array(totalLen);
      let offset = 0;
      for (const chunk of chunks) {
        out.set(chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk), offset);
        offset += chunk.byteLength;
      }
      resolve(out);
    });
    doc.on('error', reject);
  });

  const pageW = doc.page.width;   // 595.28
  const pageH = doc.page.height;  // 841.89
  const margin = 36;
  const contentW = pageW - margin * 2; // 523.28
  const bottomLimit = pageH - 54;

  // Table columns (total = 523.28)
  const cols = [
    { x: margin, w: 32, label: 'S.No.', align: 'center' },
    { x: margin + 32, w: 237, label: 'Product Description', align: 'left' },
    { x: margin + 269, w: 46, label: 'Qty.', align: 'right' },
    { x: margin + 315, w: 54, label: 'Unit', align: 'center' },
    { x: margin + 369, w: 72, label: 'Rate (INR)', align: 'right' },
    { x: margin + 441, w: 82.28, label: 'Amount (INR)', align: 'right' }
  ];

  const drawTableHeader = y => {
    doc.save();
    doc.roundedRect(margin, y, contentW, 24, 3).fill(COLORS.navy);
    doc.font('HindBold').fontSize(8.8).fillColor(COLORS.white);
    for (const col of cols) {
      const padX = col.align === 'left' ? col.x + 6 : col.x + 3;
      const w = col.w - 6;
      doc.text(col.label, padX, y + 6.5, { width: w, align: col.align, lineBreak: false });
    }
    doc.restore();
    return y + 25;
  };

  const drawContinuationHeader = () => {
    const cy = margin - 4;
    doc.font('HindBold').fontSize(10.5).fillColor(COLORS.navy)
      .text('SAHU TRADERS · BUILDING MATERIALS & TILES', margin, cy, { width: 320 });
    doc.font('Hind').fontSize(8.5).fillColor(COLORS.muted)
      .text(`ORDER SUMMARY · Ref: ${orderMeta.orderRef}`, margin + 260, cy + 1, { width: contentW - 260, align: 'right' });
    doc.moveTo(margin, cy + 18).lineTo(pageW - margin, cy + 18).lineWidth(1).strokeColor(COLORS.orange).stroke();
    return cy + 26;
  };

  // === PAGE 1 HEADER ===
  let y = margin - 4;
  if (res.logoPng) {
    doc.image(res.logoPng, margin, y, { width: 185, height: 37 });
  } else {
    doc.font('HindBold').fontSize(20).fillColor(COLORS.navy).text('SAHU TRADERS', margin, y + 2);
    doc.font('HindBold').fontSize(9.5).fillColor(COLORS.orange).text('Building Materials & Tiles', margin, y + 24);
  }

  // Top Right Order Summary Metadata
  const rightBoxX = margin + 275;
  const rightBoxW = contentW - 275;
  doc.font('HindBold').fontSize(15).fillColor(COLORS.navy)
    .text('ORDER SUMMARY', rightBoxX, y - 2, { width: rightBoxW, align: 'right' });
  doc.font('HindBold').fontSize(9).fillColor(COLORS.orange)
    .text('Indicative Material Estimate', rightBoxX, y + 16, { width: rightBoxW, align: 'right' });

  doc.font('Hind').fontSize(8.3).fillColor(COLORS.ink)
    .text(`Order Reference: ${orderMeta.orderRef}`, rightBoxX, y + 30, { width: rightBoxW, align: 'right' })
    .text(`Order Date: ${orderMeta.date}   |   Time: ${orderMeta.time}`, rightBoxX, y + 42, { width: rightBoxW, align: 'right' });
  doc.font('HindBold').fontSize(8.3).fillColor(COLORS.orange)
    .text('Status: Awaiting Confirmation', rightBoxX, y + 54, { width: rightBoxW, align: 'right' });

  y += 72;
  // Thin navy & orange divider
  doc.moveTo(margin, y).lineTo(pageW - margin, y).lineWidth(1.5).strokeColor(COLORS.navy).stroke();
  doc.moveTo(margin, y + 2.5).lineTo(pageW - margin, y + 2.5).lineWidth(1).strokeColor(COLORS.orange).stroke();
  y += 12;

  // === SELLER & CUSTOMER TWO-COLUMN DETAILS ===
  const halfW = (contentW - 14) / 2;

  const isPickup = customer.deliveryMethod === 'pickup';
  const custLines = [];
  if (sanitizeText(customer.fullName)) custLines.push(`Name: ${sanitizeText(customer.fullName)}`);
  if (sanitizeText(customer.mobile)) custLines.push(`Mobile: ${sanitizeText(customer.mobile)}`);
  if (sanitizeText(customer.altMobile)) custLines.push(`Alt. Mobile: ${sanitizeText(customer.altMobile)}`);
  if (sanitizeText(customer.customerType)) custLines.push(`Customer Type: ${sanitizeText(customer.customerType)}`);
  custLines.push(`Delivery Method: ${isPickup ? 'Store Pickup' : 'Home / Site Delivery'}`);
  if (isPickup) {
    custLines.push('Pickup At: Sahu Traders, Kothia, Samastipur, Bihar - 848122');
  } else {
    const addrParts = [
      sanitizeText(customer.address),
      sanitizeText(customer.city),
      sanitizeText(customer.district) ? `${sanitizeText(customer.district)}, ${sanitizeText(customer.state || 'Bihar')}` : sanitizeText(customer.state || 'Bihar'),
      sanitizeText(customer.pincode) ? `PIN: ${sanitizeText(customer.pincode)}` : ''
    ].filter(Boolean);
    if (addrParts.length) custLines.push(`Address: ${addrParts.join(', ')}`);
    if (sanitizeText(customer.landmark)) custLines.push(`Landmark: ${sanitizeText(customer.landmark)}`);
  }

  const custText = custLines.join('\n');
  doc.font('Hind').fontSize(8.3);
  const custTextH = doc.heightOfString(custText, { width: halfW - 16 });
  const boxH = Math.max(92, 24 + custTextH + 8);

  // Left Box: Seller Details
  doc.roundedRect(margin, y, halfW, boxH, 4).fillAndStroke(COLORS.lightGrey, COLORS.border);
  doc.font('HindBold').fontSize(9.2).fillColor(COLORS.navy).text('SELLER DETAILS', margin + 10, y + 7);
  doc.font('HindBold').fontSize(8.8).fillColor(COLORS.ink).text('Sahu Traders — Building Materials & Tiles', margin + 10, y + 22, { width: halfW - 18 });
  doc.font('Hind').fontSize(8.3).fillColor(COLORS.muted)
    .text('Proprietor: Manoj & Rahul', margin + 10, y + 35, { width: halfW - 18 })
    .text('Address: Kothia, Samastipur, Bihar - 848122', margin + 10, y + 47, { width: halfW - 18 })
    .text('Contact / WhatsApp: +91 94300 47804', margin + 10, y + 59, { width: halfW - 18 })
    .text('Working Hours: Mon - Sun, 8:00 AM - 10:00 PM', margin + 10, y + 71, { width: halfW - 18 });

  // Right Box: Customer Details
  const rx = margin + halfW + 14;
  doc.roundedRect(rx, y, halfW, boxH, 4).fillAndStroke(COLORS.orangeSoft, COLORS.orangeBorder);
  doc.font('HindBold').fontSize(9.2).fillColor(COLORS.navy).text('CUSTOMER & DELIVERY DETAILS', rx + 10, y + 7);
  doc.font('Hind').fontSize(8.3).fillColor(COLORS.ink)
    .text(custText, rx + 10, y + 22, { width: halfW - 18, lineGap: 1.5 });

  y += boxH + 12;

  // === ITEMIZED PRODUCT TABLE ===
  y = drawTableHeader(y);

  for (let i = 0; i < summary.items.length; i++) {
    const item = summary.items[i];
    const pName = sanitizeText(item.name);
    const brandRaw = sanitizeText(item.brand);
    const brand = brandRaw && brandRaw.toLowerCase() !== 'standard commercial' && brandRaw.toLowerCase() !== 'verified'
      ? brandRaw
      : '';
    const subcat = sanitizeText(item.cementDetails || item.category);
    const metaLine = [brand ? `Brand: ${brand}` : '', subcat].filter(Boolean).join(' · ');

    doc.font('HindBold').fontSize(8.5);
    const nameH = doc.heightOfString(pName, { width: cols[1].w - 12 });
    doc.font('Hind').fontSize(7.6);
    const metaH = metaLine ? doc.heightOfString(metaLine, { width: cols[1].w - 12 }) : 0;
    const rowH = Math.max(24, nameH + metaH + 12);

    if (y + rowH > bottomLimit) {
      doc.addPage();
      y = drawContinuationHeader();
      y = drawTableHeader(y);
    }

    if (i % 2 === 1) {
      doc.rect(margin, y, contentW, rowH).fill(COLORS.lightGrey);
    }

    // S.No.
    doc.font('Hind').fontSize(8.3).fillColor(COLORS.muted)
      .text(String(i + 1), cols[0].x + 2, y + 6, { width: cols[0].w - 4, align: 'center', lineBreak: false });

    // Product Description
    doc.font('HindBold').fontSize(8.5).fillColor(COLORS.ink)
      .text(pName, cols[1].x + 6, y + 5, { width: cols[1].w - 12 });
    if (metaLine) {
      doc.font('Hind').fontSize(7.6).fillColor(COLORS.muted)
        .text(metaLine, cols[1].x + 6, y + 6 + nameH, { width: cols[1].w - 12 });
    }

    // Qty
    doc.font('HindBold').fontSize(8.4).fillColor(COLORS.ink)
      .text(formatQty(item.quantity, item.unit), cols[2].x + 3, y + 6, { width: cols[2].w - 6, align: 'right', lineBreak: false });

    // Unit
    doc.font('Hind').fontSize(8.1).fillColor(COLORS.muted)
      .text(sanitizeText(item.unit), cols[3].x + 2, y + 6, { width: cols[3].w - 4, align: 'center', lineBreak: false });

    // Rate
    const missingRate = item.cement ? 'Contact for Price' : 'Contact';
    doc.font('Hind').fontSize(8.3).fillColor(COLORS.ink)
      .text(item.priced ? formatINR(item.unitPrice) : missingRate, cols[4].x + 3, y + 6, { width: cols[4].w - 6, align: 'right', lineBreak: false });

    // Amount
    doc.font('HindBold').fontSize(8.4).fillColor(COLORS.navy)
      .text(item.subtotal !== null ? formatINR(item.subtotal) : 'Quote', cols[5].x + 3, y + 6, { width: cols[5].w - 6, align: 'right', lineBreak: false });

    y += rowH;
    doc.moveTo(margin, y).lineTo(pageW - margin, y).lineWidth(0.5).strokeColor('#E2E8F0').stroke();
  }

  y += 12;

  // === ORDER TOTAL & ADDITIONAL INFO BLOCK ===
  const wordsText = summary.hasEstimatedPrices ? amountInWords(summary.subtotal) : 'To be quoted by Sahu Traders';
  const totalDisplay = summary.hasEstimatedPrices
    ? (summary.hasPartialEstimate ? `${formatINR(summary.subtotal)} (Partial)` : formatINR(summary.subtotal))
    : 'To be quoted';

  const instructionsText = sanitizeText(customer.instructions);
  const disclaimerText = 'This document is an indicative material order summary. Final prices, stock availability, applicable taxes and delivery charges are subject to confirmation by Sahu Traders. This is not a tax invoice or payment receipt.';

  doc.font('Hind').fontSize(8);
  const disclaimerH = doc.heightOfString(disclaimerText, { width: halfW - 14 });
  const instrH = instructionsText ? doc.heightOfString(`Instructions: ${instructionsText}`, { width: halfW - 14 }) + 4 : 0;
  const leftSummaryH = 68 + instrH + disclaimerH + 12;
  const rightSummaryH = 124;
  const summarySectionH = Math.max(leftSummaryH, rightSummaryH);

  if (y + summarySectionH + 56 > bottomLimit) {
    doc.addPage();
    y = drawContinuationHeader();
  }

  // Left: Payment / Delivery / Additional Info + Disclaimer
  doc.roundedRect(margin, y, halfW, summarySectionH, 4).fillAndStroke(COLORS.lightGrey, COLORS.border);
  let ly = y + 8;
  doc.font('HindBold').fontSize(8.8).fillColor(COLORS.navy).text('ADDITIONAL INFORMATION', margin + 10, ly);
  ly += 14;
  doc.font('Hind').fontSize(8.1).fillColor(COLORS.ink)
    .text(`Delivery Method: ${isPickup ? 'Store Pickup' : 'Home / Site Delivery'}`, margin + 10, ly, { width: halfW - 18 });
  ly += 12;
  doc.text('Payment Status: Not Paid   |   Order Status: Awaiting Confirmation', margin + 10, ly, { width: halfW - 18 });
  ly += 13;
  if (instructionsText) {
    doc.font('HindBold').fontSize(8).fillColor(COLORS.navy).text('Additional Instructions:', margin + 10, ly, { width: halfW - 18 });
    ly += 11;
    doc.font('Hind').fontSize(8).fillColor(COLORS.ink).text(instructionsText, margin + 10, ly, { width: halfW - 18 });
    ly += doc.heightOfString(instructionsText, { width: halfW - 18 }) + 6;
  }
  doc.font('Hind').fontSize(7.6).fillColor(COLORS.muted)
    .text(disclaimerText, margin + 10, ly + 2, { width: halfW - 18 });

  // Right: Totals Block
  doc.roundedRect(rx, y, halfW, summarySectionH, 4).fillAndStroke(COLORS.white, COLORS.navy);
  let ty = y + 8;
  doc.font('HindBold').fontSize(9).fillColor(COLORS.navy).text('ORDER TOTAL', rx + 10, ty);
  ty += 16;

  const totalRows = [
    ['Total Product Lines:', String(summary.productLines)],
    ['Estimated Material Subtotal:', summary.hasEstimatedPrices ? formatINR(summary.subtotal) : 'To be quoted'],
    ['Delivery Charges:', 'To be confirmed']
  ];
  for (const [k, v] of totalRows) {
    doc.font('Hind').fontSize(8.3).fillColor(COLORS.muted).text(k, rx + 10, ty, { width: halfW - 110, lineBreak: false });
    doc.font('HindBold').fontSize(8.3).fillColor(COLORS.ink).text(v, rx + 10, ty, { width: halfW - 20, align: 'right', lineBreak: false });
    ty += 15;
  }

  doc.moveTo(rx + 10, ty).lineTo(rx + halfW - 10, ty).lineWidth(1).strokeColor(COLORS.orange).stroke();
  ty += 7;
  doc.font('HindBold').fontSize(9.5).fillColor(COLORS.navy).text('Estimated Order Total:', rx + 10, ty, { width: 120, lineBreak: false });
  doc.font('HindBold').fontSize(10).fillColor(COLORS.orange).text(totalDisplay, rx + 10, ty, { width: halfW - 20, align: 'right', lineBreak: false });
  ty += 18;

  doc.font('HindBold').fontSize(7.8).fillColor(COLORS.muted).text('Amount in Words:', rx + 10, ty, { width: halfW - 20 });
  ty += 10;
  doc.font('Hind').fontSize(8).fillColor(COLORS.ink).text(wordsText, rx + 10, ty, { width: halfW - 20 });

  y += summarySectionH + 12;

  // === BOTTOM THANK YOU, QR SCANNER & SIGNATORY ===
  doc.font('HindBold').fontSize(9.5).fillColor(COLORS.navy)
    .text('Thank You for Choosing Sahu Traders!', margin, y, { width: 255, lineBreak: false });
  doc.font('Hind').fontSize(8.3).fillColor(COLORS.muted)
    .text('For order confirmation and assistance: +91 94300 47804', margin, y + 14, { width: 255, lineBreak: false });

  // Vector QR Code Scanner (Visit Website)
  const qrSize = 36;
  const qrX = pageW - margin - 165 - qrSize - 26;
  const qrY = y - 2;
  const qr = qrcode(0, 'M');
  const cementOrder = summary.items.some(item => item.cement);
  qr.addData(cementOrder ? 'tel:+919430047804' : 'https://sahutraders.netlify.app/');
  qr.make();
  const qrCount = qr.getModuleCount();
  const qrCell = qrSize / qrCount;
  doc.save();
  doc.roundedRect(qrX - 3, qrY - 3, qrSize + 6, qrSize + 6, 2).fillAndStroke(COLORS.white, COLORS.border);
  doc.fillColor(COLORS.navy);
  for (let r = 0; r < qrCount; r++) {
    for (let c = 0; c < qrCount; c++) {
      if (qr.isDark(r, c)) {
        doc.rect(qrX + c * qrCell, qrY + r * qrCell, qrCell + 0.12, qrCell + 0.12).fill();
      }
    }
  }
  doc.restore();
  doc.font('HindBold').fontSize(6.8).fillColor(COLORS.muted)
    .text(cementOrder ? 'Scan to Call Store' : 'Scan to Visit Website', qrX - 18, qrY + qrSize + 5, { width: qrSize + 36, align: 'center', lineBreak: false });

  // Authorized Signatory box with clean vector digital signature
  const sigX = pageW - margin - 165;
  doc.roundedRect(sigX, y - 2, 165, 38, 3).strokeColor(COLORS.border).lineWidth(0.75).stroke();
  doc.save();
  doc.moveTo(sigX + 32, y + 11)
    .bezierCurveTo(sigX + 44, y + 1, sigX + 52, y + 16, sigX + 64, y + 6)
    .bezierCurveTo(sigX + 74, y - 1, sigX + 82, y + 14, sigX + 96, y + 7)
    .bezierCurveTo(sigX + 108, y + 2, sigX + 120, y + 12, sigX + 134, y + 6)
    .lineWidth(1.2)
    .strokeColor(COLORS.navy)
    .stroke();
  doc.moveTo(sigX + 26, y + 14.5).lineTo(sigX + 139, y + 14.5).lineWidth(0.5).strokeColor(COLORS.border).stroke();
  doc.restore();
  doc.font('HindBold').fontSize(7.6).fillColor(COLORS.muted)
    .text('Authorized Signatory', sigX + 6, y + 17, { width: 153, align: 'center', lineBreak: false });
  doc.font('Hind').fontSize(7.4).fillColor(COLORS.ink)
    .text('Sahu Traders (Digital Copy)', sigX + 6, y + 26.5, { width: 153, align: 'center', lineBreak: false });

  // === PAGE NUMBERS ON ALL PAGES ===
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    doc.font('Hind').fontSize(7.8).fillColor(COLORS.muted)
      .text(`Page ${i + 1} of ${range.count}`, margin, pageH - 26, { width: contentW, align: 'right', lineBreak: false });
  }

  doc.end();
  return finished;
}

if (typeof window !== 'undefined') {
  window.SahuOrderPdf = { generateOrderPdf };
}
