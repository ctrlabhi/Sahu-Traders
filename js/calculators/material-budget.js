(function (root) {
  'use strict';

  function render(mount, ctx) {
    const { calcBudget, formatINR, escapeHtml, buildWhatsAppUrl, readStorage, writeStorage } = root.SahuCalcCore;
    let rows = readStorage('sahu_budget_rows', []);

    mount.innerHTML = `
      <div class="calc-budget-wrap">
        <div class="calc-form-card">
          <div class="calc-card-header">
            <h2>Material Budget Calculator</h2>
            <span class="calc-badge-pill">Multi-Category Estimator</span>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field calc-field-full">
              <span>Search &amp; Select Catalogue Product (Optional)</span>
              <input type="text" id="mbSearch" placeholder="Type product name, brand, or code (e.g. UltraTech, Simpolo, Sariya)...">
            </label>
            <label class="calc-field calc-field-full">
              <span>Matching Catalogue Products</span>
              <select id="mbCatalogSelect">
                <option value="">-- Enter Custom Material Below --</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Material Name</span>
              <input type="text" id="mbName" placeholder="e.g. UltraTech Super Cement">
            </label>
            <label class="calc-field">
              <span>Quantity</span>
              <input type="number" id="mbQty" value="10" min="0.01" step="any" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Unit</span>
              <select id="mbUnit">
                <option value="Bag">Bag</option>
                <option value="Sq. Ft.">Sq. Ft.</option>
                <option value="Box">Box</option>
                <option value="CFT">CFT</option>
                <option value="Kg">Kg</option>
                <option value="Ton">Ton</option>
                <option value="Piece">Piece</option>
                <option value="Meter">Meter</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Indicative Rate (₹)</span>
              <input type="number" id="mbRate" value="" min="0" step="0.01" inputmode="decimal" placeholder="Optional">
            </label>
          </div>
          <p class="calc-validation-msg" id="mbError" role="alert" hidden></p>
          <div class="calc-btn-row">
            <button type="button" class="calc-btn-primary" id="mbAddBtn">+ Add Material</button>
            <button type="button" class="calc-btn-secondary" id="mbClearBtn">Clear All</button>
          </div>
        </div>

        <div class="calc-result-card">
          <h3>Material Requirement List</h3>
          <div id="mbTableWrap"></div>
          <div id="mbTotalsWrap"></div>
          <div class="calc-result-actions">
            <button type="button" class="calc-btn-outline" id="mbSaveBtn">Save Estimate Locally</button>
            <button type="button" class="calc-btn-navy" id="mbAddCartBtn">Add Catalogue Items to Cart</button>
            <button type="button" class="calc-btn-outline" id="mbPrintBtn">Download Estimate</button>
            <button type="button" class="calc-btn-outline" id="mbCopyBtn">Copy Estimate</button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="calc-btn-whatsapp" id="mbWaBtn">Send WhatsApp Enquiry</a>
          </div>
          <p class="calc-disclaimer">Incompatible units are listed separately and never summed as quantities. Delivery charges are confirmed separately by Sahu Traders.</p>
        </div>
      </div>
    `;

    const els = {
      search: mount.querySelector('#mbSearch'),
      select: mount.querySelector('#mbCatalogSelect'),
      name: mount.querySelector('#mbName'),
      qty: mount.querySelector('#mbQty'),
      unit: mount.querySelector('#mbUnit'),
      rate: mount.querySelector('#mbRate'),
      error: mount.querySelector('#mbError'),
      tableWrap: mount.querySelector('#mbTableWrap'),
      totalsWrap: mount.querySelector('#mbTotalsWrap'),
      waBtn: mount.querySelector('#mbWaBtn')
    };

    let selectedProdId = null;

    function refreshCatalogOptions(q = '') {
      const term = q.trim().toLowerCase();
      const list = term
        ? ctx.products.filter(p => !p.catalogueHidden && (p.name.toLowerCase().includes(term) || (p.brand || '').toLowerCase().includes(term) || (p.modelCode || '').toLowerCase().includes(term))).slice(0, 40)
        : ctx.products.filter(p => !p.catalogueHidden).slice(0, 40);
      els.select.innerHTML = '<option value="">-- Enter Custom Material Below --</option>' +
        list.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.unit)}${p.price ? ` · ₹${p.price}` : ''})</option>`).join('');
    }

    function renderBudget() {
      const summary = calcBudget(rows);
      if (!summary.rows.length) {
        els.tableWrap.innerHTML = '<p class="calc-empty-note">Your material budget list is empty. Search a product or add a custom material above.</p>';
        els.totalsWrap.innerHTML = '';
        els.waBtn.href = buildWhatsAppUrl(['Hello Sahu Traders, I would like a building material budget estimate.']);
        return;
      }

      els.tableWrap.innerHTML = `
        <div class="calc-table-wrap">
          <table class="calc-table">
            <thead><tr><th>Material</th><th>Qty</th><th>Unit</th><th>Indicative Rate</th><th>Est. Subtotal</th><th></th></tr></thead>
            <tbody>
              ${summary.rows.map((r, i) => `
                <tr>
                  <td><strong>${escapeHtml(r.name)}</strong>${r.productId ? '' : ' <small>(Custom)</small>'}</td>
                  <td><input type="number" class="mb-inline-qty" data-idx="${i}" value="${r.quantity}" min="0.01" step="any"></td>
                  <td>${escapeHtml(r.unit)}</td>
                  <td>${r.rate !== null ? formatINR(r.rate) : 'Contact for Price'}</td>
                  <td>${r.subtotal !== null ? formatINR(r.subtotal) : 'Contact for Price'}</td>
                  <td><button type="button" class="calc-btn-remove" data-rm="${i}" aria-label="Remove item">✕</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      els.totalsWrap.innerHTML = `
        <div class="calc-stat-grid" style="margin-top:12px;">
          <div class="calc-stat"><span>Total Material Entries</span><strong>${summary.itemCount}</strong></div>
          <div class="calc-stat"><span>Delivery Charges</span><strong>To be confirmed</strong></div>
          <div class="calc-stat cost">
            <span>Estimated Material Budget</span>
            <strong>${summary.estimatedTotal > 0 ? formatINR(summary.estimatedTotal) : 'Contact for Price'}</strong>
            ${summary.incompleteCount > 0 ? `<small style="color:#B45309;">Incomplete estimate: ${summary.incompleteCount} item(s) require price confirmation</small>` : ''}
          </div>
        </div>
      `;

      const lines = [
        'Hello Sahu Traders,',
        '',
        'Material Budget Requirement List:',
        ...summary.rows.map((r, i) => `${i + 1}. ${r.name} — ${r.quantity} ${r.unit}${r.subtotal ? ` (Est. ${formatINR(r.subtotal)})` : ' (Contact for Price)'}`),
        '',
        `Estimated Material Budget: ${summary.estimatedTotal > 0 ? formatINR(summary.estimatedTotal) : 'Contact for Price'}`,
        'Delivery Charges: To be confirmed',
        'Please confirm final pricing and availability.'
      ];
      els.waBtn.href = buildWhatsAppUrl(lines);
      els.waBtn.dataset.copyText = lines.join('\n');
    }

    refreshCatalogOptions();
    renderBudget();

    els.search.addEventListener('input', () => refreshCatalogOptions(els.search.value));
    els.select.addEventListener('change', () => {
      const p = ctx.products.find(x => x.id === els.select.value) || null;
      selectedProdId = p ? p.id : null;
      if (p) {
        els.name.value = p.name;
        els.qty.value = p.minimumQuantity || 1;
        els.rate.value = p.price !== null && p.price !== undefined ? p.price : '';
        const matchOpt = [...els.unit.options].find(o => o.value.toLowerCase() === (p.unit || '').toLowerCase());
        if (matchOpt) els.unit.value = matchOpt.value;
      }
    });

    mount.querySelector('#mbAddBtn').addEventListener('click', () => {
      const name = els.name.value.trim();
      const qty = Number(els.qty.value);
      if (!name || !Number.isFinite(qty) || qty <= 0) {
        els.error.textContent = 'Enter a material name and positive quantity.';
        els.error.hidden = false;
        return;
      }
      els.error.hidden = true;
      rows.push({
        productId: selectedProdId || null,
        name,
        quantity: qty,
        unit: els.unit.value,
        rate: els.rate.value !== '' && Number(els.rate.value) > 0 ? Number(els.rate.value) : null
      });
      writeStorage('sahu_budget_rows', rows);
      els.name.value = '';
      els.rate.value = '';
      selectedProdId = null;
      els.select.value = '';
      renderBudget();
    });

    els.tableWrap.addEventListener('change', e => {
      const inp = e.target.closest('.mb-inline-qty');
      if (!inp) return;
      const idx = Number(inp.dataset.idx);
      const q = Number(inp.value);
      if (Number.isFinite(q) && q > 0 && rows[idx]) {
        rows[idx].quantity = q;
        writeStorage('sahu_budget_rows', rows);
        renderBudget();
      }
    });

    els.tableWrap.addEventListener('click', e => {
      const btn = e.target.closest('[data-rm]');
      if (!btn) return;
      rows.splice(Number(btn.dataset.rm), 1);
      writeStorage('sahu_budget_rows', rows);
      renderBudget();
    });

    mount.querySelector('#mbClearBtn').addEventListener('click', () => {
      rows = [];
      writeStorage('sahu_budget_rows', rows);
      renderBudget();
    });

    mount.querySelector('#mbSaveBtn').addEventListener('click', () => {
      writeStorage('sahu_budget_rows', rows);
      if (typeof showToast === 'function') showToast('Material estimate saved locally.');
    });

    mount.querySelector('#mbAddCartBtn').addEventListener('click', () => {
      if (typeof CartManager === 'undefined') return;
      const catalogRows = rows.filter(r => r.productId);
      if (!catalogRows.length) {
        if (typeof showToast === 'function') showToast('No catalogue products in list (custom items can be sent via WhatsApp).');
        return;
      }
      catalogRows.forEach(r => CartManager.addItem(r.productId, r.quantity));
    });

    mount.querySelector('#mbPrintBtn').addEventListener('click', () => {
      const summary = calcBudget(rows);
      if (!summary.rows.length) return;
      root.SahuEstimateDoc.openPrintableEstimate({
        calculatorName: 'Material Budget Calculator',
        items: summary.rows.map(r => ({ name: r.name, quantity: r.quantity, unit: r.unit, rate: r.rate, subtotal: r.subtotal })),
        totalCost: summary.estimatedTotal,
        incomplete: summary.incompleteCount > 0
      });
    });

    mount.querySelector('#mbCopyBtn').addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(els.waBtn.dataset.copyText || '');
      if (typeof showToast === 'function') showToast('Budget estimate copied to clipboard.');
    });
  }

  root.SahuCalcBudget = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
