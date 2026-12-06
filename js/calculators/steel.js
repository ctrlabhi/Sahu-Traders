(function (root) {
  'use strict';

  function render(mount, ctx) {
    const { calcSteel, formatINR, formatNumber, escapeHtml, buildWhatsAppUrl } = root.SahuCalcCore;
    const steelProducts = ctx.products.filter(p => p.categorySlug === 'steel');
    let selectedProduct = steelProducts[0] || null;

    mount.innerHTML = `
      <div class="calc-workspace-grid">
        <form class="calc-form-card" id="steelCalcForm" novalidate>
          <div class="calc-card-header">
            <h2>Steel (Sariya) Weight Calculator</h2>
            <span class="calc-badge-pill">D² / 162 Formula</span>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field calc-field-full">
              <span>Select Steel &amp; TMT Product</span>
              <select id="stcProduct">
                <option value="">-- Custom TMT Bar --</option>
                ${steelProducts.map((p, idx) => `<option value="${escapeHtml(p.id)}"${idx === 0 ? ' selected' : ''}>${escapeHtml(p.name)}${p.price ? ` (₹${p.price}/${p.unit})` : ''}</option>`).join('')}
              </select>
            </label>
            <label class="calc-field">
              <span>Bar Diameter (mm)</span>
              <select id="stcDia">
                <option value="8">8 mm</option>
                <option value="10">10 mm</option>
                <option value="12" selected>12 mm</option>
                <option value="16">16 mm</option>
                <option value="20">20 mm</option>
                <option value="25">25 mm</option>
                <option value="32">32 mm</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Length of Each Bar (m)</span>
              <input type="number" id="stcLen" value="12" min="0.5" step="0.5" inputmode="decimal" required>
            </label>
            <label class="calc-field">
              <span>Number of Bars</span>
              <input type="number" id="stcBars" value="10" min="1" step="1" inputmode="numeric" required>
            </label>
            <label class="calc-field">
              <span>Indicative Rate / Kg (₹)</span>
              <input type="number" id="stcPrice" value="" min="0" step="0.5" inputmode="decimal" placeholder="Optional">
            </label>
          </div>

          <p class="calc-validation-msg" id="stcError" role="alert" hidden></p>
          <div class="calc-btn-row">
            <button type="submit" class="calc-btn-primary">Calculate</button>
            <button type="button" class="calc-btn-secondary" id="stcReset">Reset</button>
            <a href="products.html?category=steel" class="calc-btn-link">Browse Steel &amp; TMT &rarr;</a>
          </div>
        </form>

        <div class="calc-result-card">
          <h3>Steel Weight &amp; Cost Summary</h3>
          <div id="stcResultsBody"></div>
          <div class="calc-result-actions">
            <button type="button" class="calc-btn-navy" id="stcAddCartBtn" hidden>Add Requirement to Cart</button>
            <button type="button" class="calc-btn-outline" id="stcPrintBtn">Download Estimate</button>
            <button type="button" class="calc-btn-outline" id="stcCopyBtn">Copy Estimate</button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="calc-btn-whatsapp" id="stcWaBtn">Enquire on WhatsApp</a>
          </div>
          <p class="calc-disclaimer">Uses nominal formula Weight/m = D² / 162. Actual weight may vary according to manufacturing tolerances and supplier specifications. This tool does NOT calculate structural reinforcement, column/beam/foundation steel, or load capacity.</p>
        </div>
      </div>
    `;

    const els = {
      form: mount.querySelector('#steelCalcForm'),
      product: mount.querySelector('#stcProduct'),
      dia: mount.querySelector('#stcDia'),
      len: mount.querySelector('#stcLen'),
      bars: mount.querySelector('#stcBars'),
      price: mount.querySelector('#stcPrice'),
      error: mount.querySelector('#stcError'),
      body: mount.querySelector('#stcResultsBody'),
      addCartBtn: mount.querySelector('#stcAddCartBtn'),
      waBtn: mount.querySelector('#stcWaBtn')
    };

    let last = null;

    function syncProductDiaAndPrice() {
      if (!selectedProduct) return;
      const m = String(selectedProduct.name || '').match(/\b(8|10|12|16|20|25|32)\s*mm/i);
      if (m) els.dia.value = m[1];
      if (selectedProduct.price != null && String(selectedProduct.unit || '').toLowerCase().includes('kg')) {
        els.price.value = selectedProduct.price;
      } else if (selectedProduct.price != null && String(selectedProduct.unit || '').toLowerCase().includes('ton')) {
        els.price.value = Math.round((selectedProduct.price / 1000) * 100) / 100;
      }
    }

    function update() {
      const res = calcSteel({
        diameterMm: Number(els.dia.value),
        lengthM: Number(els.len.value),
        barsCount: Number(els.bars.value),
        pricePerKg: els.price.value !== '' ? Number(els.price.value) : null
      });
      if (res.error) {
        els.error.textContent = res.error;
        els.error.hidden = false;
        els.body.innerHTML = '<p class="calc-empty-note">Enter valid bar dimensions.</p>';
        last = null;
        return;
      }
      els.error.hidden = true;
      last = res;

      const pName = selectedProduct ? selectedProduct.name : `${els.dia.value} mm TMT Bar`;
      els.body.innerHTML = `
        <div class="calc-stat-grid">
          <div class="calc-stat"><span>Approx. Weight / Meter</span><strong>${formatNumber(res.weightPerMeter)} Kg/m</strong></div>
          <div class="calc-stat"><span>Approx. Weight / Bar (${els.len.value}m)</span><strong>${formatNumber(res.weightPerBar)} Kg</strong></div>
          <div class="calc-stat"><span>Number of Bars</span><strong>${res.barsCount} Bars</strong></div>
          <div class="calc-stat highlight"><span>Total Estimated Weight</span><strong>${formatNumber(res.totalWeightKg)} Kg</strong><small>${formatNumber(res.totalWeightKg / 1000, 3)} Metric Tons</small></div>
          <div class="calc-stat cost"><span>Indicative Cost</span><strong>${formatINR(res.cost)}</strong></div>
        </div>
      `;
      els.addCartBtn.hidden = !selectedProduct;

      const lines = [
        'Hello Sahu Traders,',
        '',
        'I calculated my Steel (Sariya) weight using your website.',
        `Calculator: Steel Weight Calculator`,
        `Product: ${pName}`,
        `Diameter: ${els.dia.value} mm | Length: ${els.len.value} m | Bars: ${res.barsCount}`,
        `Total Estimated Weight: ${res.totalWeightKg} Kg`,
        `Indicative Cost: ${formatINR(res.cost)}`,
        '',
        'Please confirm actual batch weight, rate and availability.'
      ];
      els.waBtn.href = buildWhatsAppUrl(lines);
      els.waBtn.dataset.copyText = lines.join('\n');
    }

    syncProductDiaAndPrice();

    els.product.addEventListener('change', () => {
      selectedProduct = steelProducts.find(p => p.id === els.product.value) || null;
      syncProductDiaAndPrice();
      update();
    });

    els.form.addEventListener('input', update);
    els.form.addEventListener('submit', e => { e.preventDefault(); update(); });
    mount.querySelector('#stcReset').addEventListener('click', () => {
      els.dia.value = '12';
      els.len.value = 12;
      els.bars.value = 10;
      els.price.value = '';
      update();
    });

    els.addCartBtn.addEventListener('click', () => {
      if (!selectedProduct || !last || typeof CartManager === 'undefined') return;
      const isTon = String(selectedProduct.unit || '').toLowerCase().includes('ton');
      const qty = isTon ? Math.max(0.01, Math.round((last.totalWeightKg / 1000) * 100) / 100) : Math.max(1, Math.round(last.totalWeightKg));
      CartManager.addItem(selectedProduct.id, qty);
    });

    mount.querySelector('#stcPrintBtn').addEventListener('click', () => {
      if (!last) return;
      const pName = selectedProduct ? selectedProduct.name : `${els.dia.value} mm TMT Steel`;
      root.SahuEstimateDoc.openPrintableEstimate({
        calculatorName: 'Steel Weight Calculator',
        dimensions: [`Diameter: ${els.dia.value} mm`, `Bar Length: ${els.len.value} m`, `Bars: ${last.barsCount}`],
        items: [{ name: pName, quantity: last.totalWeightKg, unit: 'Kg', rate: els.price.value ? Number(els.price.value) : null, subtotal: last.cost }],
        totalCost: last.cost,
        incomplete: last.cost === null
      });
    });

    mount.querySelector('#stcCopyBtn').addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(els.waBtn.dataset.copyText || '');
      if (typeof showToast === 'function') showToast('Steel estimate copied to clipboard.');
    });

    update();
  }

  root.SahuCalcSteel = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
