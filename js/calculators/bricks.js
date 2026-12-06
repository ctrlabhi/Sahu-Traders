(function (root) {
  'use strict';

  const BRICK_PRESETS = [
    { label: 'Standard Indian Red Brick (9 × 4.5 × 3 inch)', l: 9, w: 4.5, h: 3, u: 'inch' },
    { label: 'Modular Metric Brick (190 × 90 × 90 mm)', l: 190, w: 90, h: 90, u: 'mm' },
    { label: 'Fly Ash Brick (230 × 110 × 75 mm)', l: 230, w: 110, h: 75, u: 'mm' },
    { label: 'AAC Block (600 × 200 × 150 mm)', l: 600, w: 200, h: 150, u: 'mm' },
    { label: 'Custom Brick / Block Size', l: '', w: '', h: '', u: 'inch' }
  ];

  function buildWallSvg(len, height, lenUnit, openSqft) {
    return `
      <svg viewBox="0 0 240 155" class="calc-diagram-svg" role="img" aria-label="Illustrative masonry wall diagram">
        <rect x="24" y="24" width="192" height="100" fill="#FFF7ED" stroke="#061A2B" stroke-width="2" rx="2"/>
        <line x1="24" y1="49" x2="216" y2="49" stroke="#FDBA74" stroke-width="1"/>
        <line x1="24" y1="74" x2="216" y2="74" stroke="#FDBA74" stroke-width="1"/>
        <line x1="24" y1="99" x2="216" y2="99" stroke="#FDBA74" stroke-width="1"/>
        ${openSqft > 0 ? '<rect x="135" y="45" width="46" height="50" fill="#FFFFFF" stroke="#FF7900" stroke-width="1.5" stroke-dasharray="3,2"/><text x="158" y="73" text-anchor="middle" font-size="8" fill="#C2410C">Opening</text>' : ''}
        <text x="120" y="16" text-anchor="middle" font-size="10" fill="#061A2B" font-weight="700">Wall Length: ${len} ${lenUnit}</text>
        <text x="12" y="76" text-anchor="middle" font-size="10" fill="#FF7900" font-weight="700" transform="rotate(-90 12 76)">H: ${height} ${lenUnit}</text>
        <text x="120" y="144" text-anchor="middle" font-size="9" fill="#64748B">Illustrative non-structural masonry diagram</text>
      </svg>
    `;
  }

  function render(mount, ctx) {
    const { calcBricks, formatINR, formatNumber, escapeHtml, buildWhatsAppUrl } = root.SahuCalcCore;
    const brickProducts = ctx.products.filter(p => p.categorySlug === 'bricks');
    let selectedProduct = null;

    mount.innerHTML = `
      <div class="calc-workspace-grid">
        <form class="calc-form-card" id="bricksCalcForm" novalidate>
          <div class="calc-card-header">
            <h2>Bricks &amp; Blocks Calculator</h2>
            <span class="calc-badge-pill">Non-Structural Estimate</span>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field calc-field-full">
              <span>Select Brick / Block from Catalogue (Optional)</span>
              <select id="bcProduct">
                <option value="">-- Custom / Manual Specification --</option>
                ${brickProducts.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}${p.price ? ` (₹${p.price}/${p.unit})` : ''}</option>`).join('')}
              </select>
            </label>
            <label class="calc-field">
              <span>Wall Length</span>
              <input type="number" id="bcLen" value="20" min="0.1" step="0.1" inputmode="decimal" required>
            </label>
            <label class="calc-field">
              <span>Wall Height</span>
              <input type="number" id="bcHeight" value="10" min="0.1" step="0.1" inputmode="decimal" required>
            </label>
            <label class="calc-field">
              <span>Length &amp; Height Unit</span>
              <select id="bcLenUnit">
                <option value="ft" selected>Feet</option>
                <option value="m">Meter</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Wall Thickness</span>
              <input type="number" id="bcThick" value="9" min="1" step="0.5" inputmode="decimal" required>
            </label>
            <label class="calc-field">
              <span>Thickness Unit</span>
              <select id="bcThickUnit">
                <option value="inch" selected>Inches (e.g. 4.5 / 9)</option>
                <option value="mm">Millimeter (mm)</option>
                <option value="ft">Feet</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Door/Window Opening Area (Sq. Ft.)</span>
              <input type="number" id="bcOpening" value="0" min="0" step="0.5" inputmode="decimal">
            </label>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field calc-field-full">
              <span>Brick / Block Size Preset</span>
              <select id="bcPreset">
                ${BRICK_PRESETS.map((b, i) => `<option value="${i}">${escapeHtml(b.label)}</option>`).join('')}
              </select>
            </label>
            <label class="calc-field">
              <span>Brick Length</span>
              <input type="number" id="bcBL" value="9" min="1" step="0.1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Brick Width</span>
              <input type="number" id="bcBW" value="4.5" min="1" step="0.1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Brick Height</span>
              <input type="number" id="bcBH" value="3" min="1" step="0.1" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Brick Unit</span>
              <select id="bcBrickUnit">
                <option value="inch" selected>Inch</option>
                <option value="mm">mm</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Mortar Joint (mm)</span>
              <input type="number" id="bcMortar" value="10" min="0" max="30" step="1" inputmode="numeric">
            </label>
            <label class="calc-field">
              <span>Wastage %</span>
              <input type="number" id="bcWastage" value="5" min="0" max="30" step="0.5" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Indicative Rate / Brick (₹)</span>
              <input type="number" id="bcPrice" value="" min="0" step="0.1" inputmode="decimal" placeholder="Optional">
            </label>
          </div>

          <p class="calc-validation-msg" id="bcError" role="alert" hidden></p>
          <div class="calc-btn-row">
            <button type="submit" class="calc-btn-primary">Calculate</button>
            <button type="button" class="calc-btn-secondary" id="bcReset">Reset</button>
            <a href="products.html?category=bricks" class="calc-btn-link">Browse Bricks &amp; Blocks &rarr;</a>
          </div>
        </form>

        <div class="calc-result-card">
          <h3>Brick Requirement Summary</h3>
          <div id="bcResultsBody"></div>
          <div id="bcDiagramWrap" class="calc-diagram-wrap"></div>
          <div class="calc-result-actions">
            <button type="button" class="calc-btn-navy" id="bcAddCartBtn" hidden>Add Requirement to Cart</button>
            <button type="button" class="calc-btn-outline" id="bcPrintBtn">Download Estimate</button>
            <button type="button" class="calc-btn-outline" id="bcCopyBtn">Copy Estimate</button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="calc-btn-whatsapp" id="bcWaBtn">Enquire on WhatsApp</a>
          </div>
          <p class="calc-disclaimer">Uses nominal brick-and-mortar volume method. This is a purchasing estimate, not a structural or load-bearing safety guarantee. Consult a qualified engineer for structural wall decisions.</p>
        </div>
      </div>
    `;

    const els = {
      form: mount.querySelector('#bricksCalcForm'),
      product: mount.querySelector('#bcProduct'),
      len: mount.querySelector('#bcLen'),
      height: mount.querySelector('#bcHeight'),
      lenUnit: mount.querySelector('#bcLenUnit'),
      thick: mount.querySelector('#bcThick'),
      thickUnit: mount.querySelector('#bcThickUnit'),
      opening: mount.querySelector('#bcOpening'),
      preset: mount.querySelector('#bcPreset'),
      bL: mount.querySelector('#bcBL'),
      bW: mount.querySelector('#bcBW'),
      bH: mount.querySelector('#bcBH'),
      bUnit: mount.querySelector('#bcBrickUnit'),
      mortar: mount.querySelector('#bcMortar'),
      wastage: mount.querySelector('#bcWastage'),
      price: mount.querySelector('#bcPrice'),
      error: mount.querySelector('#bcError'),
      body: mount.querySelector('#bcResultsBody'),
      diagram: mount.querySelector('#bcDiagramWrap'),
      addCartBtn: mount.querySelector('#bcAddCartBtn'),
      waBtn: mount.querySelector('#bcWaBtn')
    };

    let last = null;

    function update() {
      const res = calcBricks({
        wallLen: Number(els.len.value),
        wallHeight: Number(els.height.value),
        wallThick: Number(els.thick.value),
        lenUnit: els.lenUnit.value,
        thickUnit: els.thickUnit.value,
        brickLen: Number(els.bL.value),
        brickWidth: Number(els.bW.value),
        brickHeight: Number(els.bH.value),
        brickUnit: els.bUnit.value,
        mortarMm: Number(els.mortar.value || 10),
        openingAreaSqft: Number(els.opening.value || 0),
        wastagePct: Number(els.wastage.value || 0),
        pricePerBrick: els.price.value !== '' ? Number(els.price.value) : null
      });

      if (res.error) {
        els.error.textContent = res.error;
        els.error.hidden = false;
        els.body.innerHTML = '<p class="calc-empty-note">Adjust inputs to view brick estimate.</p>';
        last = null;
        return;
      }
      els.error.hidden = true;
      last = res;
      els.body.innerHTML = `
        <div class="calc-stat-grid">
          <div class="calc-stat"><span>Gross Wall Area</span><strong>${formatNumber(res.grossAreaSqft)} Sq. Ft.</strong></div>
          <div class="calc-stat"><span>Opening Area</span><strong>${formatNumber(res.openingAreaSqft)} Sq. Ft.</strong></div>
          <div class="calc-stat"><span>Net Wall Area</span><strong>${formatNumber(res.netAreaSqft)} Sq. Ft.</strong></div>
          <div class="calc-stat"><span>Approx. Wall Volume</span><strong>${formatNumber(res.wallVolumeCft)} CFT</strong><small>${formatNumber(res.wallVolumeCbm)} m³</small></div>
          <div class="calc-stat"><span>Bricks (Before Wastage)</span><strong>${res.bricksBeforeWastage.toLocaleString('en-IN')}</strong></div>
          <div class="calc-stat highlight"><span>Total Bricks (incl. ${els.wastage.value}% wastage)</span><strong>${res.bricksWithWastage.toLocaleString('en-IN')} Nos.</strong></div>
          <div class="calc-stat cost"><span>Indicative Material Cost</span><strong>${formatINR(res.cost)}</strong></div>
        </div>
      `;
      els.diagram.innerHTML = buildWallSvg(els.len.value, els.height.value, els.lenUnit.value, Number(els.opening.value || 0));
      els.addCartBtn.hidden = !selectedProduct;

      const name = selectedProduct ? selectedProduct.name : 'Bricks / Blocks';
      const lines = [
        'Hello Sahu Traders,',
        '',
        'I calculated my brick requirement using your website.',
        `Calculator: Bricks Calculator`,
        `Wall Size: ${els.len.value} x ${els.height.value} ${els.lenUnit.value} (Thickness: ${els.thick.value} ${els.thickUnit.value})`,
        `Net Wall Area: ${res.netAreaSqft} Sq. Ft.`,
        `Estimated Bricks (incl. wastage): ${res.bricksWithWastage} Nos.`,
        `Product: ${name}`,
        `Estimated Material Cost: ${formatINR(res.cost)}`,
        '',
        'Please confirm the final quantity, price, availability and delivery charges.'
      ];
      els.waBtn.href = buildWhatsAppUrl(lines);
      els.waBtn.dataset.copyText = lines.join('\n');
    }

    els.product.addEventListener('change', () => {
      selectedProduct = brickProducts.find(p => p.id === els.product.value) || null;
      if (selectedProduct && selectedProduct.price != null) els.price.value = selectedProduct.price;
      update();
    });

    els.preset.addEventListener('change', () => {
      const p = BRICK_PRESETS[Number(els.preset.value)];
      if (p && p.l) {
        els.bL.value = p.l;
        els.bW.value = p.w;
        els.bH.value = p.h;
        els.bUnit.value = p.u;
        update();
      }
    });

    els.form.addEventListener('input', update);
    els.form.addEventListener('submit', e => { e.preventDefault(); update(); });
    mount.querySelector('#bcReset').addEventListener('click', () => {
      els.form.reset();
      selectedProduct = null;
      update();
    });

    els.addCartBtn.addEventListener('click', () => {
      if (!selectedProduct || !last || typeof CartManager === 'undefined') return;
      CartManager.addItem(selectedProduct.id, Math.max(selectedProduct.minimumQuantity || 1, last.bricksWithWastage));
    });

    mount.querySelector('#bcPrintBtn').addEventListener('click', () => {
      if (!last) return;
      root.SahuEstimateDoc.openPrintableEstimate({
        calculatorName: 'Bricks & Blocks Calculator',
        dimensions: [`Wall: ${els.len.value} x ${els.height.value} ${els.lenUnit.value}`, `Thickness: ${els.thick.value} ${els.thickUnit.value}`, `Openings: ${els.opening.value} Sq. Ft.`],
        items: [{ name: selectedProduct ? selectedProduct.name : 'Bricks / Blocks', quantity: last.bricksWithWastage, unit: 'Pieces', rate: els.price.value ? Number(els.price.value) : null, subtotal: last.cost }],
        totalCost: last.cost,
        incomplete: last.cost === null
      });
    });

    mount.querySelector('#bcCopyBtn').addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(els.waBtn.dataset.copyText || '');
      if (typeof showToast === 'function') showToast('Brick estimate copied to clipboard.');
    });

    update();
  }

  root.SahuCalcBricks = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
