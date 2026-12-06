(function (root) {
  'use strict';

  function render(mount, ctx) {
    const { calcSandOrAggregate, formatINR, formatNumber, escapeHtml, buildWhatsAppUrl } = root.SahuCalcCore;
    const sandProducts = ctx.products.filter(p => p.categorySlug === 'sand');
    let selectedProduct = sandProducts[0] || null;

    mount.innerHTML = `
      <div class="calc-workspace-grid">
        <form class="calc-form-card" id="sandCalcForm" novalidate>
          <div class="calc-card-header">
            <h2>Sand (Balu) Calculator</h2>
            <span class="calc-badge-pill">Volume &amp; Cost</span>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field calc-field-full">
              <span>Select Sand (Balu) Product</span>
              <select id="scProduct">
                <option value="">-- Custom Sand Requirement --</option>
                ${sandProducts.map((p, idx) => `<option value="${escapeHtml(p.id)}"${idx === 0 ? ' selected' : ''}>${escapeHtml(p.name)}${p.price ? ` (₹${p.price}/${p.unit})` : ''}</option>`).join('')}
              </select>
            </label>
            <label class="calc-field calc-field-full">
              <span>Calculation Mode</span>
              <select id="scMode">
                <option value="dimensions">Mode B: Calculate Rectangular Volume (L × W × D)</option>
                <option value="known">Mode A: Enter Known Required Quantity</option>
              </select>
            </label>
          </div>

          <div class="calc-field-grid" id="scKnownWrap" hidden>
            <label class="calc-field">
              <span>Required Volume</span>
              <input type="number" id="scKnownQty" value="100" min="0.1" step="0.1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Volume Unit</span>
              <select id="scKnownUnit">
                <option value="cft" selected>Cubic Feet (CFT)</option>
                <option value="cbm">Cubic Meter (m³)</option>
              </select>
            </label>
          </div>

          <div class="calc-field-grid" id="scDimsWrap">
            <label class="calc-field">
              <span>Length</span>
              <input type="number" id="scLen" value="10" min="0.1" step="0.1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Width</span>
              <input type="number" id="scWid" value="5" min="0.1" step="0.1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Depth / Height</span>
              <input type="number" id="scDepth" value="2" min="0.1" step="0.1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Dimension Unit</span>
              <select id="scDimUnit">
                <option value="ft" selected>Feet</option>
                <option value="m">Meter</option>
              </select>
            </label>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field">
              <span>Indicative Rate (₹)</span>
              <input type="number" id="scPrice" value="${selectedProduct?.price ?? ''}" min="0" step="0.5" inputmode="decimal" placeholder="Optional">
            </label>
            <label class="calc-field">
              <span>Pricing Unit</span>
              <select id="scPriceUnit">
                <option value="CFT" selected>Per CFT</option>
                <option value="Cubic Meter">Per Cubic Meter (m³)</option>
              </select>
            </label>
            <label class="calc-field calc-field-full">
              <span>Supplier Bulk Density (Kg/m³, Optional for Weight Estimate)</span>
              <input type="number" id="scDensity" value="" min="0" step="10" inputmode="decimal" placeholder="Leave blank unless supplier density is known">
            </label>
          </div>

          <p class="calc-validation-msg" id="scError" role="alert" hidden></p>
          <div class="calc-btn-row">
            <button type="submit" class="calc-btn-primary">Calculate</button>
            <button type="button" class="calc-btn-secondary" id="scReset">Reset</button>
            <a href="products.html?category=sand" class="calc-btn-link">Browse Sand (Balu) &rarr;</a>
          </div>
        </form>

        <div class="calc-result-card">
          <h3>Sand (Balu) Requirement Summary</h3>
          <div id="scResultsBody"></div>
          <div class="calc-result-actions">
            <button type="button" class="calc-btn-navy" id="scAddCartBtn" hidden>Add Requirement to Cart</button>
            <button type="button" class="calc-btn-outline" id="scPrintBtn">Download Estimate</button>
            <button type="button" class="calc-btn-outline" id="scCopyBtn">Copy Estimate</button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="calc-btn-whatsapp" id="scWaBtn">Enquire on WhatsApp</a>
          </div>
          <p class="calc-disclaimer">Volume is calculated geometrically. Weight is shown only if you supply an actual bulk density. Confirm vehicle load capacity and delivery charges with Sahu Traders.</p>
        </div>
      </div>
    `;

    const els = {
      form: mount.querySelector('#sandCalcForm'),
      product: mount.querySelector('#scProduct'),
      mode: mount.querySelector('#scMode'),
      knownWrap: mount.querySelector('#scKnownWrap'),
      dimsWrap: mount.querySelector('#scDimsWrap'),
      knownQty: mount.querySelector('#scKnownQty'),
      knownUnit: mount.querySelector('#scKnownUnit'),
      len: mount.querySelector('#scLen'),
      wid: mount.querySelector('#scWid'),
      depth: mount.querySelector('#scDepth'),
      dimUnit: mount.querySelector('#scDimUnit'),
      price: mount.querySelector('#scPrice'),
      priceUnit: mount.querySelector('#scPriceUnit'),
      density: mount.querySelector('#scDensity'),
      error: mount.querySelector('#scError'),
      body: mount.querySelector('#scResultsBody'),
      addCartBtn: mount.querySelector('#scAddCartBtn'),
      waBtn: mount.querySelector('#scWaBtn')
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
        bulkDensityKgPerCbm: els.density.value !== '' ? Number(els.density.value) : null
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

      const pName = selectedProduct ? selectedProduct.name : 'Sand (Balu)';
      els.body.innerHTML = `
        <div class="calc-stat-grid">
          <div class="calc-stat highlight"><span>Volume in Cubic Feet</span><strong>${formatNumber(res.cft)} CFT</strong></div>
          <div class="calc-stat highlight"><span>Volume in Cubic Meters</span><strong>${formatNumber(res.cbm)} m³</strong></div>
          ${res.weightKg !== null ? `<div class="calc-stat"><span>Estimated Weight (Supplier Density)</span><strong>${formatNumber(res.weightKg)} Kg</strong><small>${formatNumber(res.weightTon)} Tonnes</small></div>` : ''}
          <div class="calc-stat cost"><span>Estimated Material Cost</span><strong>${formatINR(res.cost)}</strong></div>
        </div>
      `;
      els.addCartBtn.hidden = !selectedProduct;

      const lines = [
        'Hello Sahu Traders,',
        '',
        'I calculated my Sand (Balu) requirement using your website.',
        `Calculator: Sand (Balu) Calculator`,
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
      selectedProduct = sandProducts.find(p => p.id === els.product.value) || null;
      if (selectedProduct && selectedProduct.price != null) els.price.value = selectedProduct.price;
      update();
    });

    els.mode.addEventListener('change', update);
    els.form.addEventListener('input', update);
    els.form.addEventListener('submit', e => { e.preventDefault(); update(); });
    mount.querySelector('#scReset').addEventListener('click', () => {
      els.mode.value = 'dimensions';
      els.len.value = 10;
      els.wid.value = 5;
      els.depth.value = 2;
      els.density.value = '';
      update();
    });

    els.addCartBtn.addEventListener('click', () => {
      if (!selectedProduct || !last || typeof CartManager === 'undefined') return;
      CartManager.addItem(selectedProduct.id, Math.max(selectedProduct.minimumQuantity || 1, last.cft));
    });

    mount.querySelector('#scPrintBtn').addEventListener('click', () => {
      if (!last) return;
      const pName = selectedProduct ? selectedProduct.name : 'Sand (Balu)';
      root.SahuEstimateDoc.openPrintableEstimate({
        calculatorName: 'Sand (Balu) Calculator',
        dimensions: els.mode.value === 'dimensions' ? [`${els.len.value} x ${els.wid.value} x ${els.depth.value} ${els.dimUnit.value}`] : [`${els.knownQty.value} ${els.knownUnit.value}`],
        items: [{ name: pName, quantity: last.cft, unit: 'CFT', rate: els.price.value ? Number(els.price.value) : null, subtotal: last.cost }],
        totalCost: last.cost,
        incomplete: last.cost === null
      });
    });

    mount.querySelector('#scCopyBtn').addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(els.waBtn.dataset.copyText || '');
      if (typeof showToast === 'function') showToast('Sand estimate copied to clipboard.');
    });

    update();
  }

  root.SahuCalcSand = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
