(function (root) {
  'use strict';

  function render(mount, ctx) {
    const { calcSandOrAggregate, formatINR, formatNumber, escapeHtml, buildWhatsAppUrl } = root.SahuCalcCore;
    const aggProducts = ctx.products.filter(p => p.categorySlug === 'aggregate');
    let selectedProduct = aggProducts[0] || null;

    mount.innerHTML = `
      <div class="calc-workspace-grid">
        <form class="calc-form-card" id="aggCalcForm" novalidate>
          <div class="calc-card-header">
            <h2>Aggregate (Gitti) Calculator</h2>
            <span class="calc-badge-pill">Volume &amp; Loads</span>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field calc-field-full">
              <span>Select Aggregate (Gitti) Product</span>
              <select id="acProduct">
                <option value="">-- Custom Aggregate Requirement --</option>
                ${aggProducts.map((p, idx) => `<option value="${escapeHtml(p.id)}"${idx === 0 ? ' selected' : ''}>${escapeHtml(p.name)}${p.price ? ` (₹${p.price}/${p.unit})` : ''}</option>`).join('')}
              </select>
            </label>
            <label class="calc-field calc-field-full">
              <span>Calculation Mode</span>
              <select id="acMode">
                <option value="dimensions">Rectangular Volume (L × W × D)</option>
                <option value="known">Known Required Quantity</option>
              </select>
            </label>
          </div>

          <div class="calc-field-grid" id="acKnownWrap" hidden>
            <label class="calc-field">
              <span>Required Quantity</span>
              <input type="number" id="acKnownQty" value="100" min="0.1" step="0.1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Unit</span>
              <select id="acKnownUnit">
                <option value="cft" selected>Cubic Feet (CFT)</option>
                <option value="cbm">Cubic Meter (m³)</option>
              </select>
            </label>
          </div>

          <div class="calc-field-grid" id="acDimsWrap">
            <label class="calc-field">
              <span>Length</span>
              <input type="number" id="acLen" value="10" min="0.1" step="0.1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Width</span>
              <input type="number" id="acWid" value="10" min="0.1" step="0.1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Depth / Thickness</span>
              <input type="number" id="acDepth" value="1" min="0.05" step="0.05" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Dimension Unit</span>
              <select id="acDimUnit">
                <option value="ft" selected>Feet</option>
                <option value="m">Meter</option>
              </select>
            </label>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field">
              <span>Indicative Rate (₹)</span>
              <input type="number" id="acPrice" value="${selectedProduct?.price ?? ''}" min="0" step="0.5" inputmode="decimal" placeholder="Optional">
            </label>
            <label class="calc-field">
              <span>Pricing Unit</span>
              <select id="acPriceUnit">
                <option value="CFT" selected>Per CFT</option>
                <option value="Cubic Meter">Per Cubic Meter (m³)</option>
              </select>
            </label>
            <label class="calc-field calc-field-full">
              <span>Vehicle Capacity (CFT, Optional)</span>
              <input type="number" id="acVehCap" value="" min="0" step="10" inputmode="numeric" placeholder="Optional: enter actual tractor/hyva CFT capacity">
            </label>
          </div>

          <p class="calc-validation-msg" id="acError" role="alert" hidden></p>
          <div class="calc-btn-row">
            <button type="submit" class="calc-btn-primary">Calculate</button>
            <button type="button" class="calc-btn-secondary" id="acReset">Reset</button>
            <a href="products.html?category=aggregate" class="calc-btn-link">Browse Aggregate &rarr;</a>
          </div>
        </form>

        <div class="calc-result-card">
          <h3>Aggregate (Gitti) Summary</h3>
          <div id="acResultsBody"></div>
          <div class="calc-result-actions">
            <button type="button" class="calc-btn-navy" id="acAddCartBtn" hidden>Add Requirement to Cart</button>
            <button type="button" class="calc-btn-outline" id="acPrintBtn">Download Estimate</button>
            <button type="button" class="calc-btn-outline" id="acCopyBtn">Copy Estimate</button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="calc-btn-whatsapp" id="acWaBtn">Enquire on WhatsApp</a>
          </div>
          <p class="calc-disclaimer">Calculates material volume only. Consult a qualified civil engineer before selecting aggregate size for structural concrete applications.</p>
        </div>
      </div>
    `;

    const els = {
      form: mount.querySelector('#aggCalcForm'),
      product: mount.querySelector('#acProduct'),
      mode: mount.querySelector('#acMode'),
      knownWrap: mount.querySelector('#acKnownWrap'),
      dimsWrap: mount.querySelector('#acDimsWrap'),
      knownQty: mount.querySelector('#acKnownQty'),
      knownUnit: mount.querySelector('#acKnownUnit'),
      len: mount.querySelector('#acLen'),
      wid: mount.querySelector('#acWid'),
      depth: mount.querySelector('#acDepth'),
      dimUnit: mount.querySelector('#acDimUnit'),
      price: mount.querySelector('#acPrice'),
      priceUnit: mount.querySelector('#acPriceUnit'),
      vehCap: mount.querySelector('#acVehCap'),
      error: mount.querySelector('#acError'),
      body: mount.querySelector('#acResultsBody'),
      addCartBtn: mount.querySelector('#acAddCartBtn'),
      waBtn: mount.querySelector('#acWaBtn')
    };

    let last = null;

    function update() {
      const mode = els.mode.value;
      els.knownWrap.hidden = mode !== 'known';
      els.dimsWrap.hidden = mode !== 'dimensions';

      const res = calcSandOrAggregate({
        mode,
        requiredQty: Number(els.knownQty.value),
        qtyUnit: els.knownUnit.value,
        length: Number(els.len.value),
        width: Number(els.wid.value),
        depth: Number(els.depth.value),
        dimUnit: els.dimUnit.value,
        price: els.price.value !== '' ? Number(els.price.value) : null,
        priceUnit: els.priceUnit.value,
        vehicleCapacityCft: els.vehCap.value !== '' ? Number(els.vehCap.value) : null
      });

      if (res.error) {
        els.error.textContent = res.error;
        els.error.hidden = false;
        els.body.innerHTML = '<p class="calc-empty-note">Enter valid dimensions or quantity.</p>';
        last = null;
        return;
      }
      els.error.hidden = true;
      last = res;

      const pName = selectedProduct ? selectedProduct.name : 'Aggregate (Gitti)';
      els.body.innerHTML = `
        <div class="calc-stat-grid">
          <div class="calc-stat highlight"><span>Quantity in CFT</span><strong>${formatNumber(res.cft)} CFT</strong></div>
          <div class="calc-stat highlight"><span>Quantity in Cubic Meters</span><strong>${formatNumber(res.cbm)} m³</strong></div>
          ${res.loads !== null ? `<div class="calc-stat"><span>Estimated Vehicle Loads</span><strong>${res.loads} ${res.loads === 1 ? 'Load' : 'Loads'}</strong><small>At ${els.vehCap.value} CFT/vehicle</small></div>` : ''}
          <div class="calc-stat cost"><span>Estimated Material Cost</span><strong>${formatINR(res.cost)}</strong></div>
        </div>
      `;
      els.addCartBtn.hidden = !selectedProduct;

      const lines = [
        'Hello Sahu Traders,',
        '',
        'I calculated my Aggregate (Gitti) requirement using your website.',
        `Calculator: Aggregate Calculator`,
        `Product: ${pName}`,
        `Estimated Volume: ${res.cft} CFT (${res.cbm} m³)`,
        `Estimated Material Cost: ${formatINR(res.cost)}`,
        '',
        'Please confirm availability, rate and delivery charges.'
      ];
      els.waBtn.href = buildWhatsAppUrl(lines);
      els.waBtn.dataset.copyText = lines.join('\n');
    }

    els.product.addEventListener('change', () => {
      selectedProduct = aggProducts.find(p => p.id === els.product.value) || null;
      if (selectedProduct && selectedProduct.price != null) els.price.value = selectedProduct.price;
      update();
    });

    els.mode.addEventListener('change', update);
    els.form.addEventListener('input', update);
    els.form.addEventListener('submit', e => { e.preventDefault(); update(); });
    mount.querySelector('#acReset').addEventListener('click', () => {
      els.mode.value = 'dimensions';
      els.len.value = 10;
      els.wid.value = 10;
      els.depth.value = 1;
      els.vehCap.value = '';
      update();
    });

    els.addCartBtn.addEventListener('click', () => {
      if (!selectedProduct || !last || typeof CartManager === 'undefined') return;
      CartManager.addItem(selectedProduct.id, Math.max(selectedProduct.minimumQuantity || 1, last.cft));
    });

    mount.querySelector('#acPrintBtn').addEventListener('click', () => {
      if (!last) return;
      root.SahuEstimateDoc.openPrintableEstimate({
        calculatorName: 'Aggregate (Gitti) Calculator',
        dimensions: els.mode.value === 'dimensions' ? [`${els.len.value} x ${els.wid.value} x ${els.depth.value} ${els.dimUnit.value}`] : [`${els.knownQty.value} ${els.knownUnit.value}`],
        items: [{ name: selectedProduct ? selectedProduct.name : 'Aggregate (Gitti)', quantity: last.cft, unit: 'CFT', rate: els.price.value ? Number(els.price.value) : null, subtotal: last.cost }],
        totalCost: last.cost,
        incomplete: last.cost === null
      });
    });

    mount.querySelector('#acCopyBtn').addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(els.waBtn.dataset.copyText || '');
      if (typeof showToast === 'function') showToast('Aggregate estimate copied to clipboard.');
    });

    update();
  }

  root.SahuCalcAggregate = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
