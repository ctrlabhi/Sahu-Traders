(function (root) {
  'use strict';

  const PRESETS = [
    { label: '300 × 300 mm', l: 300, w: 300, u: 'mm' },
    { label: '300 × 450 mm', l: 300, w: 450, u: 'mm' },
    { label: '300 × 600 mm', l: 300, w: 600, u: 'mm' },
    { label: '600 × 600 mm', l: 600, w: 600, u: 'mm' },
    { label: '600 × 1200 mm', l: 600, w: 1200, u: 'mm' },
    { label: '800 × 800 mm', l: 800, w: 800, u: 'mm' },
    { label: '800 × 1600 mm', l: 800, w: 1600, u: 'mm' },
    { label: '1200 × 1200 mm', l: 1200, w: 1200, u: 'mm' },
    { label: 'Custom Size', l: '', w: '', u: 'mm' }
  ];

  function parseTileSizeString(str) {
    const m = String(str || '').match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/i);
    if (!m) return null;
    return { l: Number(m[1]), w: Number(m[2]) };
  }

  function buildSvgFloorDiagram(len, wid, unit, tilesCount) {
    const l = Math.max(1, Number(len) || 1);
    const w = Math.max(1, Number(wid) || 1);
    const ratio = Math.min(2.2, Math.max(0.45, l / w));
    const rectW = ratio >= 1 ? 180 : Math.round(120 * ratio);
    const rectH = ratio >= 1 ? Math.round(180 / ratio) : 120;
    const x0 = Math.round((240 - rectW) / 2);
    const y0 = Math.round((150 - rectH) / 2);
    return `
      <svg viewBox="0 0 240 170" class="calc-diagram-svg" role="img" aria-label="Illustrative room tile layout diagram">
        <defs>
          <pattern id="tileGrid" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="#CBD5E1" stroke-width="0.8"/>
          </pattern>
        </defs>
        <rect x="${x0}" y="${y0}" width="${rectW}" height="${rectH}" fill="url(#tileGrid)" stroke="#061A2B" stroke-width="2" rx="3"/>
        <text x="120" y="${y0 - 6}" text-anchor="middle" font-size="10" fill="#061A2B" font-weight="700">Length: ${len} ${unit}</text>
        <text x="${x0 + rectW + 6}" y="${y0 + rectH / 2}" font-size="10" fill="#FF7900" font-weight="700">${wid} ${unit}</text>
        <text x="120" y="164" text-anchor="middle" font-size="9" fill="#64748B">Illustrative layout (~${tilesCount} tiles)</text>
      </svg>
    `;
  }

  function render(mount, ctx) {
    const { calcTiles, formatINR, formatNumber, escapeHtml, buildWhatsAppUrl, readStorage, writeStorage } = root.SahuCalcCore;
    const tileProducts = ctx.products.filter(p => p.categorySlug === 'tiles').slice(0, 120);
    const saved = readStorage('sahu_calc_tiles', {});
    const prefillArea = ctx.prefillAreaSqft || saved.prefillAreaSqft || null;
    const defaultLen = prefillArea ? Math.round(Math.sqrt(prefillArea) * 100) / 100 : (saved.length || 15);
    const defaultWid = prefillArea ? Math.round((prefillArea / defaultLen) * 100) / 100 : (saved.width || 12);

    let rooms = readStorage('sahu_calc_tiles_rooms', []);

    mount.innerHTML = `
      <div class="calc-workspace-grid">
        <form class="calc-form-card" id="tilesCalcForm" novalidate>
          <div class="calc-card-header">
            <h2>Tiles Calculator</h2>
            <span class="calc-badge-pill">Floor &amp; Wall</span>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field">
              <span>Area Type</span>
              <select id="tcAreaType">
                <option value="Floor">Floor Tiles</option>
                <option value="Wall">Wall Tiles</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Measurement Unit</span>
              <select id="tcAreaUnit">
                <option value="ft"${(saved.areaUnit || 'ft') === 'ft' ? ' selected' : ''}>Feet</option>
                <option value="m"${saved.areaUnit === 'm' ? ' selected' : ''}>Meter</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Room Length</span>
              <input type="number" id="tcLength" value="${defaultLen}" min="0.1" step="0.01" inputmode="decimal" required>
            </label>
            <label class="calc-field">
              <span>Room Width / Wall Height</span>
              <input type="number" id="tcWidth" value="${defaultWid}" min="0.1" step="0.01" inputmode="decimal" required>
            </label>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field calc-field-full">
              <span>Select Tile from Catalogue (Optional)</span>
              <select id="tcProduct">
                <option value="">-- Custom Tile / Manual Dimensions --</option>
                ${tileProducts.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}${p.price ? ` (₹${p.price}/${p.unit})` : ''}</option>`).join('')}
              </select>
            </label>
            <label class="calc-field">
              <span>Tile Size Preset</span>
              <select id="tcPreset">
                ${PRESETS.map((pr, idx) => `<option value="${idx}"${idx === 3 ? ' selected' : ''}>${escapeHtml(pr.label)}</option>`).join('')}
              </select>
            </label>
            <label class="calc-field">
              <span>Tile Dimension Unit</span>
              <select id="tcTileUnit">
                <option value="mm" selected>Millimeter (mm)</option>
                <option value="cm">Centimeter (cm)</option>
                <option value="inch">Inch</option>
                <option value="ft">Feet</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Tile Length</span>
              <input type="number" id="tcTileLen" value="${saved.tileLen || 600}" min="1" step="0.1" inputmode="decimal" required>
            </label>
            <label class="calc-field">
              <span>Tile Width</span>
              <input type="number" id="tcTileWid" value="${saved.tileWid || 600}" min="1" step="0.1" inputmode="decimal" required>
            </label>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field">
              <span>Wastage %</span>
              <select id="tcWastagePreset">
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="10" selected>10% (Recommended)</option>
                <option value="15">15%</option>
                <option value="custom">Custom</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Wastage Value (%)</span>
              <input type="number" id="tcWastage" value="${saved.wastage ?? 10}" min="0" max="50" step="0.5" inputmode="decimal">
            </label>
            <label class="calc-field">
              <span>Tiles per Box (if known)</span>
              <input type="number" id="tcTilesPerBox" value="${saved.tilesPerBox || ''}" min="0" step="1" inputmode="numeric" placeholder="Optional">
            </label>
            <label class="calc-field">
              <span>Indicative Rate (₹)</span>
              <input type="number" id="tcPrice" value="${saved.price || ''}" min="0" step="0.01" inputmode="decimal" placeholder="Optional">
            </label>
            <label class="calc-field">
              <span>Pricing Unit</span>
              <select id="tcPriceUnit">
                <option value="Sq. Ft.">Per Sq. Ft.</option>
                <option value="Box">Per Box</option>
                <option value="Piece">Per Tile / Piece</option>
              </select>
            </label>
          </div>

          <p class="calc-validation-msg" id="tcError" role="alert" hidden></p>

          <div class="calc-btn-row">
            <button type="submit" class="calc-btn-primary">Calculate</button>
            <button type="button" class="calc-btn-secondary" id="tcReset">Reset</button>
            <button type="button" class="calc-btn-outline" id="tcAddRoom">+ Add Room to Multi-Room List</button>
            <a href="products.html?category=tiles" class="calc-btn-link">Browse Tiles &rarr;</a>
          </div>
        </form>

        <div class="calc-result-card" id="tcResultCard">
          <h3>Tile Requirement Summary</h3>
          <div id="tcResultsBody"></div>
          <div id="tcDiagramWrap" class="calc-diagram-wrap"></div>
          <div class="calc-result-actions">
            <button type="button" class="calc-btn-navy" id="tcAddCartBtn" hidden>Add Requirement to Cart</button>
            <button type="button" class="calc-btn-outline" id="tcPrintBtn">Download Estimate</button>
            <button type="button" class="calc-btn-outline" id="tcCopyBtn">Copy Estimate</button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="calc-btn-whatsapp" id="tcWaBtn">Enquire on WhatsApp</a>
          </div>
          <p class="calc-disclaimer">All calculations are approximate estimates. Actual requirements depend on site conditions, material specifications, installation methods and wastage. Consult a qualified professional for structural construction decisions.</p>
        </div>
      </div>

      <section class="calc-multiroom-section" id="tcMultiRoomSection">
        <div class="calc-card-header">
          <h3>Multi-Room Tile Estimate (Optional)</h3>
          <div class="calc-room-add-bar">
            <select id="tcRoomLabel">
              <option value="Living Room">Living Room</option>
              <option value="Bedroom">Bedroom</option>
              <option value="Kitchen">Kitchen</option>
              <option value="Bathroom">Bathroom</option>
              <option value="Balcony">Balcony</option>
              <option value="Custom Room">Custom Room</option>
            </select>
            <button type="button" class="calc-btn-secondary" id="tcClearRooms">Clear Rooms</button>
          </div>
        </div>
        <div id="tcRoomsList"></div>
      </section>
    `;

    const els = {
      form: mount.querySelector('#tilesCalcForm'),
      areaType: mount.querySelector('#tcAreaType'),
      areaUnit: mount.querySelector('#tcAreaUnit'),
      length: mount.querySelector('#tcLength'),
      width: mount.querySelector('#tcWidth'),
      product: mount.querySelector('#tcProduct'),
      preset: mount.querySelector('#tcPreset'),
      tileUnit: mount.querySelector('#tcTileUnit'),
      tileLen: mount.querySelector('#tcTileLen'),
      tileWid: mount.querySelector('#tcTileWid'),
      wastagePreset: mount.querySelector('#tcWastagePreset'),
      wastage: mount.querySelector('#tcWastage'),
      tilesPerBox: mount.querySelector('#tcTilesPerBox'),
      price: mount.querySelector('#tcPrice'),
      priceUnit: mount.querySelector('#tcPriceUnit'),
      error: mount.querySelector('#tcError'),
      resultsBody: mount.querySelector('#tcResultsBody'),
      diagram: mount.querySelector('#tcDiagramWrap'),
      addCartBtn: mount.querySelector('#tcAddCartBtn'),
      waBtn: mount.querySelector('#tcWaBtn'),
      roomsList: mount.querySelector('#tcRoomsList')
    };

    let lastCalc = null;
    let selectedCatalogProduct = null;

    function computeAndRender() {
      const len = Number(els.length.value);
      const wid = Number(els.width.value);
      const areaUnit = els.areaUnit.value;
      const tileLength = Number(els.tileLen.value);
      const tileWidth = Number(els.tileWid.value);
      const tileUnit = els.tileUnit.value;
      const wastagePct = Number(els.wastage.value || 0);
      const tilesPerBox = Number(els.tilesPerBox.value || 0);
      const price = els.price.value !== '' ? Number(els.price.value) : null;
      const priceUnit = els.priceUnit.value;

      const res = calcTiles({ length: len, width: wid, areaUnit, tileLength, tileWidth, tileUnit, wastagePct, tilesPerBox, price, priceUnit });
      if (res.error) {
        els.error.textContent = res.error;
        els.error.hidden = false;
        els.resultsBody.innerHTML = '<p class="calc-empty-note">Enter valid dimensions to view estimate.</p>';
        els.diagram.innerHTML = '';
        lastCalc = null;
        return;
      }
      els.error.hidden = true;
      lastCalc = res;

      writeStorage('sahu_calc_tiles', {
        areaUnit, length: len, width: wid, tileLen: tileLength, tileWid: tileWidth,
        wastage: wastagePct, tilesPerBox: els.tilesPerBox.value, price: els.price.value
      });

      const productName = selectedCatalogProduct ? selectedCatalogProduct.name : `Custom Tile (${tileLength}x${tileWidth} ${tileUnit})`;
      els.resultsBody.innerHTML = `
        <div class="calc-stat-grid">
          <div class="calc-stat"><span>Measured Area</span><strong>${formatNumber(res.measuredSqft)} Sq. Ft.</strong><small>${formatNumber(res.measuredSqm)} m²</small></div>
          <div class="calc-stat"><span>Extra Wastage (${wastagePct}%)</span><strong>${formatNumber(res.extraSqft)} Sq. Ft.</strong></div>
          <div class="calc-stat"><span>Required Coverage</span><strong>${formatNumber(res.requiredSqft)} Sq. Ft.</strong></div>
          <div class="calc-stat"><span>Area per Tile</span><strong>${formatNumber(res.tileAreaSqft)} Sq. Ft.</strong></div>
          <div class="calc-stat highlight"><span>Estimated Tiles</span><strong>${res.tilesCount.toLocaleString('en-IN')} Tiles</strong></div>
          ${res.boxesCount !== null ? `<div class="calc-stat highlight"><span>Boxes Required</span><strong>${res.boxesCount.toLocaleString('en-IN')} Boxes</strong><small>${res.purchasedTiles} tiles (${formatNumber(res.purchasedSqft)} Sq. Ft.)</small></div>` : ''}
          <div class="calc-stat cost"><span>Indicative Material Cost</span><strong>${formatINR(res.cost)}</strong></div>
        </div>
      `;

      els.diagram.innerHTML = buildSvgFloorDiagram(len, wid, areaUnit === 'ft' ? 'ft' : 'm', res.tilesCount);
      els.addCartBtn.hidden = !selectedCatalogProduct;

      const waLines = [
        'Hello Sahu Traders,',
        '',
        'I calculated my material requirement using your website.',
        '',
        `Calculator: Tiles Calculator (${els.areaType.value})`,
        `Room Size: ${len} x ${wid} ${areaUnit === 'ft' ? 'Feet' : 'Meter'}`,
        `Measured Area: ${res.measuredSqft} Sq. Ft.`,
        `Wastage: ${wastagePct}%`,
        `Required Coverage: ${res.requiredSqft} Sq. Ft.`,
        `Estimated Tiles: ${res.tilesCount} Tiles${res.boxesCount !== null ? ` (${res.boxesCount} Boxes)` : ''}`,
        `Selected Product: ${productName}`,
        `Estimated Material Cost: ${formatINR(res.cost)}`,
        '',
        'Please confirm the final quantity, price, availability and delivery charges.',
        'Thank you.'
      ];
      els.waBtn.href = buildWhatsAppUrl(waLines);
      els.waBtn.dataset.copyText = waLines.join('\n');
    }

    function renderRooms() {
      if (!rooms.length) {
        els.roomsList.innerHTML = '<p class="calc-empty-note">No rooms added yet. Use "+ Add Room to Multi-Room List" above to combine estimates for multiple rooms.</p>';
        return;
      }
      let totalSqft = 0;
      let totalCost = 0;
      let missingPrice = false;
      const rowsHtml = rooms.map((r, idx) => {
        totalSqft += r.requiredSqft;
        if (r.cost !== null) totalCost += r.cost;
        else missingPrice = true;
        return `
          <tr>
            <td><strong>${escapeHtml(r.roomName)}</strong></td>
            <td>${escapeHtml(r.dims)}</td>
            <td>${escapeHtml(r.productName)}</td>
            <td>${r.tilesCount} Tiles${r.boxesCount ? ` / ${r.boxesCount} Boxes` : ''}</td>
            <td>${formatINR(r.cost)}</td>
            <td><button type="button" class="calc-btn-remove" data-rm-room="${idx}" aria-label="Remove room">✕</button></td>
          </tr>
        `;
      }).join('');
      els.roomsList.innerHTML = `
        <div class="calc-table-wrap">
          <table class="calc-table">
            <thead><tr><th>Room</th><th>Size</th><th>Tile</th><th>Quantity</th><th>Est. Cost</th><th></th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div class="calc-multi-summary">
          <span>Combined Required Coverage: <strong>${formatNumber(totalSqft)} Sq. Ft.</strong></span>
          <span>Combined Indicative Cost: <strong>${totalCost > 0 ? formatINR(totalCost) : 'Contact for Price'}</strong>${missingPrice ? ' <small>(Partial: some tiles require price confirmation)</small>' : ''}</span>
        </div>
      `;
    }

    els.product.addEventListener('change', () => {
      selectedCatalogProduct = tileProducts.find(p => p.id === els.product.value) || null;
      if (selectedCatalogProduct) {
        const sizeStr = selectedCatalogProduct.sizes?.[0] || selectedCatalogProduct.specifications?.['Tile Size'] || selectedCatalogProduct.specifications?.['Available Sizes'] || '';
        const parsed = parseTileSizeString(sizeStr);
        if (parsed) {
          els.tileUnit.value = 'mm';
          els.tileLen.value = parsed.l;
          els.tileWid.value = parsed.w;
          els.preset.value = String(PRESETS.length - 1);
        }
        els.tilesPerBox.value = selectedCatalogProduct.packaging?.tilesPerBox ? parseInt(selectedCatalogProduct.packaging.tilesPerBox, 10) || '' : '';
        els.price.value = selectedCatalogProduct.price !== null && selectedCatalogProduct.price !== undefined ? selectedCatalogProduct.price : '';
        els.priceUnit.value = (selectedCatalogProduct.unit || '').toLowerCase().includes('box') ? 'Box' : 'Sq. Ft.';
      }
      computeAndRender();
    });

    els.preset.addEventListener('change', () => {
      const p = PRESETS[Number(els.preset.value)];
      if (p && p.l) {
        els.tileLen.value = p.l;
        els.tileWid.value = p.w;
        els.tileUnit.value = p.u;
        computeAndRender();
      }
    });

    els.wastagePreset.addEventListener('change', () => {
      if (els.wastagePreset.value !== 'custom') {
        els.wastage.value = els.wastagePreset.value;
        computeAndRender();
      }
    });

    els.form.addEventListener('input', computeAndRender);
    els.form.addEventListener('submit', e => { e.preventDefault(); computeAndRender(); });
    mount.querySelector('#tcReset').addEventListener('click', () => {
      els.product.value = '';
      selectedCatalogProduct = null;
      els.length.value = 15;
      els.width.value = 12;
      els.areaUnit.value = 'ft';
      els.preset.value = '3';
      els.tileUnit.value = 'mm';
      els.tileLen.value = 600;
      els.tileWid.value = 600;
      els.wastagePreset.value = '10';
      els.wastage.value = 10;
      els.tilesPerBox.value = '';
      els.price.value = '';
      computeAndRender();
    });

    mount.querySelector('#tcAddRoom').addEventListener('click', () => {
      if (!lastCalc) return;
      const roomName = mount.querySelector('#tcRoomLabel').value;
      const productName = selectedCatalogProduct ? selectedCatalogProduct.name : `${els.tileLen.value}x${els.tileWid.value} ${els.tileUnit.value}`;
      rooms.push({
        roomName,
        dims: `${els.length.value} x ${els.width.value} ${els.areaUnit.value}`,
        productName,
        requiredSqft: lastCalc.requiredSqft,
        tilesCount: lastCalc.tilesCount,
        boxesCount: lastCalc.boxesCount,
        cost: lastCalc.cost
      });
      writeStorage('sahu_calc_tiles_rooms', rooms);
      renderRooms();
    });

    els.roomsList.addEventListener('click', e => {
      const btn = e.target.closest('[data-rm-room]');
      if (!btn) return;
      rooms.splice(Number(btn.dataset.rmRoom), 1);
      writeStorage('sahu_calc_tiles_rooms', rooms);
      renderRooms();
    });

    mount.querySelector('#tcClearRooms').addEventListener('click', () => {
      rooms = [];
      writeStorage('sahu_calc_tiles_rooms', rooms);
      renderRooms();
    });

    els.addCartBtn.addEventListener('click', () => {
      if (!selectedCatalogProduct || !lastCalc || typeof CartManager === 'undefined') return;
      const qty = (selectedCatalogProduct.unit || '').toLowerCase().includes('box') && lastCalc.boxesCount
        ? lastCalc.boxesCount
        : Math.max(selectedCatalogProduct.minimumQuantity || 1, Math.ceil(lastCalc.purchasedSqft));
      CartManager.addItem(selectedCatalogProduct.id, qty);
    });

    mount.querySelector('#tcPrintBtn').addEventListener('click', () => {
      if (!lastCalc) return;
      const productName = selectedCatalogProduct ? selectedCatalogProduct.name : `Tile (${els.tileLen.value}x${els.tileWid.value} ${els.tileUnit.value})`;
      const qty = lastCalc.boxesCount !== null && els.priceUnit.value === 'Box' ? lastCalc.boxesCount : lastCalc.purchasedSqft;
      const unit = lastCalc.boxesCount !== null && els.priceUnit.value === 'Box' ? 'Boxes' : 'Sq. Ft.';
      root.SahuEstimateDoc.openPrintableEstimate({
        calculatorName: `Tiles Calculator (${els.areaType.value})`,
        dimensions: [`${els.length.value} x ${els.width.value} ${els.areaUnit.value}`, `Tile: ${els.tileLen.value}x${els.tileWid.value} ${els.tileUnit.value}`, `Wastage: ${els.wastage.value}%`],
        items: [{ name: productName, note: `${lastCalc.tilesCount} Tiles${lastCalc.boxesCount ? ` (${lastCalc.boxesCount} Boxes)` : ''}`, quantity: qty, unit, rate: els.price.value ? Number(els.price.value) : null, subtotal: lastCalc.cost }],
        totalCost: lastCalc.cost,
        incomplete: lastCalc.cost === null
      });
    });

    mount.querySelector('#tcCopyBtn').addEventListener('click', () => {
      const txt = els.waBtn.dataset.copyText || '';
      if (navigator.clipboard) navigator.clipboard.writeText(txt);
      if (typeof showToast === 'function') showToast('Tile estimate copied to clipboard.');
    });

    computeAndRender();
    renderRooms();
  }

  root.SahuCalcTiles = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
