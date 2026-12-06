(function (root) {
  'use strict';

  function istTimestamp() {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(new Date()) + ' IST';
  }

  function makeEstimateRef() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    return `ST-EST-${y}${m}${d}-${rand}`;
  }

  function openPrintableEstimate({ calculatorName, customerName = '', dimensions = [], items = [], totalCost = null, incomplete = false }) {
    const { escapeHtml, formatINR } = root.SahuCalcCore;
    const ref = makeEstimateRef();
    const when = istTimestamp();

    const rowsHtml = items.map((item, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(item.name)}</strong>${item.note ? `<div class="est-note">${escapeHtml(item.note)}</div>` : ''}</td>
        <td>${escapeHtml(String(item.quantity))}</td>
        <td>${escapeHtml(item.unit || 'Unit')}</td>
        <td>${item.rate ? formatINR(item.rate) : 'Contact for Price'}</td>
        <td>${item.subtotal ? formatINR(item.subtotal) : 'Contact for Price'}</td>
      </tr>
    `).join('');

    const dimsHtml = dimensions.length
      ? `<div class="est-dims"><strong>Entered Dimensions &amp; Parameters:</strong> ${dimensions.map(d => escapeHtml(d)).join(' &bull; ')}</div>`
      : '';

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Indicative Material Estimate - ${escapeHtml(ref)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; color: #0F172A; margin: 0; padding: 20px; background: #FFF; font-size: 13px; line-height: 1.45; }
    .est-sheet { max-width: 820px; margin: 0 auto; }
    .est-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #061A2B; padding-bottom: 14px; margin-bottom: 16px; gap: 16px; }
    .est-brand { display: flex; align-items: center; gap: 12px; }
    .est-brand img { height: 46px; width: auto; }
    .est-seller { text-align: right; font-size: 12px; color: #334155; }
    .est-title-bar { background: #061A2B; color: #FFF; padding: 10px 14px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .est-title-bar h1 { font-size: 16px; margin: 0; letter-spacing: 0.4px; }
    .est-meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 18px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 10px 14px; margin-bottom: 14px; font-size: 12px; }
    .est-dims { background: #FFF7ED; border: 1px solid #FED7AA; border-radius: 6px; padding: 8px 12px; margin-bottom: 14px; font-size: 12px; color: #7C2D12; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
    th { background: #F1F5F9; color: #061A2B; text-align: left; padding: 8px; border: 1px solid #CBD5E1; font-size: 12px; }
    td { padding: 8px; border: 1px solid #E2E8F0; vertical-align: top; }
    .est-note { font-size: 11px; color: #64748B; margin-top: 2px; }
    .est-total-box { display: flex; justify-content: flex-end; margin-bottom: 18px; }
    .est-total-inner { min-width: 280px; border: 1px solid #CBD5E1; border-radius: 6px; padding: 10px 14px; background: #F8FAFC; }
    .est-total-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
    .est-total-grand { border-top: 1px solid #CBD5E1; padding-top: 6px; margin-top: 6px; font-size: 15px; font-weight: 700; color: #061A2B; }
    .est-footer { border-top: 1px solid #CBD5E1; padding-top: 10px; font-size: 11px; color: #475569; }
    .est-actions { margin-top: 16px; display: flex; gap: 10px; }
    .est-btn { background: #FF7900; color: #FFF; border: none; padding: 9px 16px; border-radius: 6px; font-weight: 700; cursor: pointer; }
    .est-btn-sec { background: #061A2B; }
    @media print { .est-actions { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="est-sheet">
    <div class="est-header">
      <div class="est-brand">
        <img src="assets/images/branding/logo.svg" alt="Sahu Traders">
        <div>
          <strong style="font-size:15px;color:#061A2B;">Sahu Traders</strong><br>
          <span style="font-size:12px;color:#64748B;">Building Materials &amp; Tiles</span>
        </div>
      </div>
      <div class="est-seller">
        <strong>Prop: Manoj &amp; Rahul</strong><br>
        Kothia, Samastipur, Bihar - 848122<br>
        Contact: +91 94300 47804<br>
        Mon - Sun: 8:00 AM - 10:00 PM &bull; Delivery Across Bihar
      </div>
    </div>

    <div class="est-title-bar">
      <h1>INDICATIVE MATERIAL ESTIMATE</h1>
      <span>Ref: ${escapeHtml(ref)}</span>
    </div>

    <div class="est-meta-grid">
      <div><strong>Calculator:</strong> ${escapeHtml(calculatorName)}</div>
      <div><strong>Date &amp; Time:</strong> ${escapeHtml(when)}</div>
      <div><strong>Customer Name:</strong> ${escapeHtml(customerName || 'Not specified')}</div>
      <div><strong>Delivery Charges:</strong> To be confirmed</div>
    </div>

    ${dimsHtml}

    <table>
      <thead>
        <tr>
          <th style="width:40px;">#</th>
          <th>Material</th>
          <th style="width:90px;">Quantity</th>
          <th style="width:80px;">Unit</th>
          <th style="width:120px;">Indicative Rate</th>
          <th style="width:130px;">Est. Subtotal</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="est-total-box">
      <div class="est-total-inner">
        <div class="est-total-row"><span>Delivery Charges</span><span>To be confirmed</span></div>
        <div class="est-total-row est-total-grand">
          <span>Estimated Material Cost</span>
          <span>${totalCost !== null && totalCost > 0 ? formatINR(totalCost) : 'Contact for Price'}</span>
        </div>
        ${incomplete ? '<div style="font-size:11px;color:#B45309;margin-top:4px;">* Partial estimate: one or more items require price confirmation.</div>' : ''}
      </div>
    </div>

    <div class="est-footer">
      This is an indicative material estimate, not a confirmed quotation or tax invoice. Final prices, availability, quantities and delivery charges must be confirmed by Sahu Traders.
    </div>

    <div class="est-actions">
      <button type="button" class="est-btn" onclick="window.print()">Print / Save as PDF</button>
      <button type="button" class="est-btn est-btn-sec" onclick="window.close()">Close</button>
    </div>
  </div>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=900,height=780');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      return true;
    }
    return false;
  }

  root.SahuEstimateDoc = { openPrintableEstimate, makeEstimateRef };
})(typeof globalThis !== 'undefined' ? globalThis : this);
