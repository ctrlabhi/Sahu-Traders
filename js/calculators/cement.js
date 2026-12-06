(function (root) {
  'use strict';

  function render(mount, ctx) {
    const { calcCement, formatINR, formatNumber, escapeHtml, buildWhatsAppUrl } = root.SahuCalcCore;
    const cementProducts = ctx.products.filter(p => p.categorySlug === 'cement');
    let selectedProduct = cementProducts[0] || null;

    mount.innerHTML = `
      <div class="calc-workspace-grid">
        <form class="calc-form-card" id="cementCalcForm" novalidate>
          <div class="calc-card-header">
            <h2>Cement Calculator</h2>
            <span class="calc-badge-pill">Bags &amp; Weight</span>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field calc-field-full">
              <span>Select Cement Product</span>
              <select id="ccProduct">
                <option value="">-- Custom Cement Bag --</option>
                ${cementProducts.map((p, idx) => `<option value="${escapeHtml(p.id)}"${idx === 0 ? ' selected' : ''}>${escapeHtml(p.name)}${p.price ? ` (₹${p.price}/Bag)` : ' (Contact for Price)'}</option>`).join('')}
              </select>
            </label>
            <label class="calc-field">
              <span>Calculation Mode</span>
              <select id="ccMode">
                <option value="bags">Enter Number of Bags</option>
                <option value="weight">Known Requirement in Kg</option>
              </select>
            </label>
            <label class="calc-field" id="ccBagsWrap">
              <span>Required Number of Bags</span>
              <input type="number" id="ccBags" value="20" min="1" step="1" inputmode="numeric">
            </label>
            <label class="calc-field" id="ccWeightWrap" hidden>
              <span>Required Cement Weight (Kg)</span>
              <input type="number" id="ccReqKg" value="500" min="1" step="1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Bag Weight (Kg)</span>
              <input type="number" id="ccBagWeight" value="${selectedProduct?.cement?.packWeights?.[0] || 50}" min="1" step="1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Additional Quantity (%)</span>
              <input type="number" id="ccExtra" value="0" min="0" max="50" step="1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Indicative Price / Bag (₹)</span>
              <input type="number" id="ccPrice" value="${selectedProduct?.price ?? ''}" min="0" step="1" inputmode="decimal" placeholder="Contact for Price">
            </label>
          </div>

          <p class="calc-validation-msg" id="ccError" role="alert" hidden></p>
          <div class="calc-btn-row">
            <button type="submit" class="calc-btn-primary">Calculate</button>
            <button type="button" class="calc-btn-secondary" id="ccReset">Reset</button>
            <a href="products.html?category=cement" class="calc-btn-link">Browse Cement &rarr;</a>
          </div>
        </form>

        <div class="calc-result-card">
          <h3>Cement Cost &amp; Bag Summary</h3>
          <div id="ccResultsBody"></div>
          <div class="calc-result-actions">
            <button type="button" class="calc-btn-navy" id="ccAddCartBtn" hidden>Add Requirement to Cart</button>
            <button type="button" class="calc-btn-outline" id="ccPrintBtn">Download Estimate</button>
            <button type="button" class="calc-btn-outline" id="ccCopyBtn">Copy Estimate</button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="calc-btn-whatsapp" id="ccWaBtn">Enquire on WhatsApp</a>
          </div>
          <p class="calc-disclaimer">This calculator estimates bag counts and indicative material cost only. It does not recommend cement grades, concrete mix ratios, or structural requirements.</p>
        </div>
      </div>
    `;

    const els = {
      form: mount.querySelector('#cementCalcForm'),
      product: mount.querySelector('#ccProduct'),
      mode: mount.querySelector('#ccMode'),
      bagsWrap: mount.querySelector('#ccBagsWrap'),
      weightWrap: mount.querySelector('#ccWeightWrap'),
      bags: mount.querySelector('#ccBags'),
      reqKg: mount.querySelector('#ccReqKg'),
      bagWeight: mount.querySelector('#ccBagWeight'),
      extra: mount.querySelector('#ccExtra'),
      price: mount.querySelector('#ccPrice'),
      error: mount.querySelector('#ccError'),
      body: mount.querySelector('#ccResultsBody'),
      addCartBtn: mount.querySelector('#ccAddCartBtn'),
      waBtn: mount.querySelector('#ccWaBtn')
    };

    let last = null;

    function update() {
      const mode = els.mode.value;
      els.bagsWrap.hidden = mode !== 'bags';
      els.weightWrap.hidden = mode !== 'weight';

      const res = calcCement({
        mode,
        bags: Number(els.bags.value),
        requiredKg: Number(els.reqKg.value),
        bagWeightKg: Number(els.bagWeight.value),
        extraPct: Number(els.extra.value || 0),
        pricePerBag: els.price.value !== '' ? Number(els.price.value) : null
      });

      if (res.error) {
        els.error.textContent = res.error;
        els.error.hidden = false;
        els.body.innerHTML = '<p class="calc-empty-note">Enter valid bag count or weight.</p>';
        last = null;
        return;
      }
      els.error.hidden = true;
      last = res;

      const pName = selectedProduct ? selectedProduct.name : `Cement (${els.bagWeight.value} Kg Bag)`;
      els.body.innerHTML = `
        <div class="calc-stat-grid">
          <div class="calc-stat"><span>Selected Product</span><strong>${escapeHtml(pName)}</strong></div>
          <div class="calc-stat"><span>Required Weight</span><strong>${formatNumber(res.requiredKg)} Kg</strong></div>
          <div class="calc-stat highlight"><span>Estimated Bags</span><strong>${res.totalBags.toLocaleString('en-IN')} Bags</strong></div>
          <div class="calc-stat"><span>Total Purchasable Weight</span><strong>${formatNumber(res.totalPurchasableKg)} Kg</strong></div>
          <div class="calc-stat cost"><span>Indicative Cost</span><strong>${formatINR(res.cost)}</strong></div>
        </div>
      `;
      els.addCartBtn.hidden = !selectedProduct;

      const lines = [
        'Hello Sahu Traders,',
        '',
        'I calculated my cement requirement using your website.',
        `Calculator: Cement Calculator`,
        `Selected Product: ${pName}`,
        `Bag Weight: ${els.bagWeight.value} Kg`,
        `Estimated Bags: ${res.totalBags} Bags (${res.totalPurchasableKg} Kg)`,
        `Indicative Cost: ${formatINR(res.cost)}`,
        '',
        'Please confirm the final price, availability and delivery charges.'
      ];
      els.waBtn.href = buildWhatsAppUrl(lines);
      els.waBtn.dataset.copyText = lines.join('\n');
    }

    els.product.addEventListener('change', () => {
      selectedProduct = cementProducts.find(p => p.id === els.product.value) || null;
      if (selectedProduct) {
        els.bagWeight.value = selectedProduct.cement?.packWeights?.[0] || 50;
        els.price.value = selectedProduct.price !== null && selectedProduct.price !== undefined ? selectedProduct.price : '';
      }
      update();
    });

    els.mode.addEventListener('change', update);
    els.form.addEventListener('input', update);
    els.form.addEventListener('submit', e => { e.preventDefault(); update(); });
    mount.querySelector('#ccReset').addEventListener('click', () => {
      els.mode.value = 'bags';
      els.bags.value = 20;
      els.reqKg.value = 500;
      els.extra.value = 0;
      update();
    });

    els.addCartBtn.addEventListener('click', () => {
      if (!selectedProduct || !last || typeof CartManager === 'undefined') return;
      CartManager.addItem(selectedProduct.id, Math.max(selectedProduct.minimumQuantity || 1, last.totalBags));
    });

    mount.querySelector('#ccPrintBtn').addEventListener('click', () => {
      if (!last) return;
      const pName = selectedProduct ? selectedProduct.name : `Cement (${els.bagWeight.value} Kg Bag)`;
      root.SahuEstimateDoc.openPrintableEstimate({
        calculatorName: 'Cement Calculator',
        dimensions: [`Bag Capacity: ${els.bagWeight.value} Kg`, `Extra: ${els.extra.value}%`],
        items: [{ name: pName, quantity: last.totalBags, unit: 'Bags', rate: els.price.value ? Number(els.price.value) : null, subtotal: last.cost }],
        totalCost: last.cost,
        incomplete: last.cost === null
      });
    });

    mount.querySelector('#ccCopyBtn').addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(els.waBtn.dataset.copyText || '');
      if (typeof showToast === 'function') showToast('Cement estimate copied to clipboard.');
    });

    update();
  }

  root.SahuCalcCement = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
