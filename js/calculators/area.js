(function (root) {
  'use strict';

  function buildShapeSvg(shape, a, b, unit) {
    if (shape === 'circle') {
      return `<svg viewBox="0 0 220 150" class="calc-diagram-svg" role="img" aria-label="Circle diagram"><circle cx="110" cy="75" r="52" fill="#FFF7ED" stroke="#061A2B" stroke-width="2"/><line x1="110" y1="75" x2="162" y2="75" stroke="#FF7900" stroke-width="2"/><text x="136" y="69" text-anchor="middle" font-size="10" fill="#061A2B" font-weight="700">r = ${a} ${unit}</text></svg>`;
    }
    if (shape === 'triangle') {
      return `<svg viewBox="0 0 220 150" class="calc-diagram-svg" role="img" aria-label="Triangle diagram"><polygon points="40,125 180,125 110,25" fill="#FFF7ED" stroke="#061A2B" stroke-width="2"/><line x1="110" y1="25" x2="110" y2="125" stroke="#FF7900" stroke-width="1.5" stroke-dasharray="4,3"/><text x="110" y="140" text-anchor="middle" font-size="10" fill="#061A2B" font-weight="700">Base: ${a} ${unit}</text><text x="122" y="80" font-size="10" fill="#FF7900" font-weight="700">H: ${b} ${unit}</text></svg>`;
    }
    const labelB = shape === 'square' ? a : b;
    return `<svg viewBox="0 0 220 150" class="calc-diagram-svg" role="img" aria-label="Rectangle diagram"><rect x="35" y="25" width="150" height="95" fill="#FFF7ED" stroke="#061A2B" stroke-width="2" rx="3"/><text x="110" y="18" text-anchor="middle" font-size="10" fill="#061A2B" font-weight="700">${a} ${unit}</text><text x="195" y="75" font-size="10" fill="#FF7900" font-weight="700">${labelB} ${unit}</text></svg>`;
  }

  function render(mount, ctx) {
    const { calcArea, formatNumber, buildWhatsAppUrl } = root.SahuCalcCore;

    mount.innerHTML = `
      <div class="calc-workspace-grid">
        <form class="calc-form-card" id="areaCalcForm" novalidate>
          <div class="calc-card-header">
            <h2>Area Calculator</h2>
            <span class="calc-badge-pill">4 Shapes</span>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field">
              <span>Shape</span>
              <select id="arcShape">
                <option value="rectangle" selected>Rectangle</option>
                <option value="square">Square</option>
                <option value="triangle">Triangle</option>
                <option value="circle">Circle</option>
              </select>
            </label>
            <label class="calc-field">
              <span>Measurement Unit</span>
              <select id="arcUnit">
                <option value="ft" selected>Feet</option>
                <option value="inch">Inches</option>
                <option value="m">Meter</option>
                <option value="cm">Centimeter</option>
              </select>
            </label>
            <label class="calc-field">
              <span id="arcALabel">Length</span>
              <input type="number" id="arcA" value="15" min="0.01" step="0.01" inputmode="decimal" required>
            </label>
            <label class="calc-field" id="arcBWrap">
              <span id="arcBLabel">Width</span>
              <input type="number" id="arcB" value="12" min="0.01" step="0.01" inputmode="decimal">
            </label>
          </div>

          <p class="calc-validation-msg" id="arcError" role="alert" hidden></p>
          <div class="calc-btn-row">
            <button type="submit" class="calc-btn-primary">Calculate</button>
            <button type="button" class="calc-btn-secondary" id="arcReset">Reset</button>
            <button type="button" class="calc-btn-navy" id="arcSendToTiles">Use Area in Tiles Calculator &rarr;</button>
          </div>
        </form>

        <div class="calc-result-card">
          <h3>Calculated Area</h3>
          <div id="arcResultsBody"></div>
          <div id="arcDiagramWrap" class="calc-diagram-wrap"></div>
          <div class="calc-result-actions">
            <button type="button" class="calc-btn-outline" id="arcCopyBtn">Copy Area</button>
            <a href="#" target="_blank" rel="noopener noreferrer" class="calc-btn-whatsapp" id="arcWaBtn">Enquire on WhatsApp</a>
          </div>
          <p class="calc-disclaimer">All calculations are approximate estimates. Actual requirements depend on site conditions, material specifications, installation methods and wastage.</p>
        </div>
      </div>
    `;

    const els = {
      form: mount.querySelector('#areaCalcForm'),
      shape: mount.querySelector('#arcShape'),
      unit: mount.querySelector('#arcUnit'),
      aLabel: mount.querySelector('#arcALabel'),
      bWrap: mount.querySelector('#arcBWrap'),
      bLabel: mount.querySelector('#arcBLabel'),
      a: mount.querySelector('#arcA'),
      b: mount.querySelector('#arcB'),
      error: mount.querySelector('#arcError'),
      body: mount.querySelector('#arcResultsBody'),
      diagram: mount.querySelector('#arcDiagramWrap'),
      waBtn: mount.querySelector('#arcWaBtn')
    };

    let last = null;

    function update() {
      const shape = els.shape.value;
      els.bWrap.hidden = shape === 'square' || shape === 'circle';
      els.aLabel.textContent = shape === 'circle' ? 'Radius' : shape === 'triangle' ? 'Base' : shape === 'square' ? 'Side Length' : 'Length';
      els.bLabel.textContent = shape === 'triangle' ? 'Height' : 'Width';

      const res = calcArea({ shape, a: Number(els.a.value), b: Number(els.b.value), unit: els.unit.value });
      if (res.error) {
        els.error.textContent = res.error;
        els.error.hidden = false;
        els.body.innerHTML = '<p class="calc-empty-note">Enter positive dimensions.</p>';
        last = null;
        return;
      }
      els.error.hidden = true;
      last = res;

      els.body.innerHTML = `
        <div class="calc-stat-grid">
          <div class="calc-stat highlight"><span>Square Feet</span><strong>${formatNumber(res.sqft)} Sq. Ft.</strong></div>
          <div class="calc-stat highlight"><span>Square Meter</span><strong>${formatNumber(res.sqm)} m²</strong></div>
          <div class="calc-stat"><span>Square Yard</span><strong>${formatNumber(res.sqyd)} Sq. Yd.</strong></div>
        </div>
      `;
      els.diagram.innerHTML = buildShapeSvg(shape, els.a.value, els.b.value, els.unit.value);

      const lines = [
        'Hello Sahu Traders,',
        `Area Calculation (${shape}): ${res.sqft} Sq. Ft. (${res.sqm} m² / ${res.sqyd} Sq. Yd.)`
      ];
      els.waBtn.href = buildWhatsAppUrl(lines);
      els.waBtn.dataset.copyText = lines.join('\n');
    }

    els.shape.addEventListener('change', update);
    els.form.addEventListener('input', update);
    els.form.addEventListener('submit', e => { e.preventDefault(); update(); });
    mount.querySelector('#arcReset').addEventListener('click', () => {
      els.shape.value = 'rectangle';
      els.unit.value = 'ft';
      els.a.value = 15;
      els.b.value = 12;
      update();
    });

    mount.querySelector('#arcSendToTiles').addEventListener('click', () => {
      if (!last) return;
      ctx.switchTool('tiles', { prefillAreaSqft: last.sqft });
    });

    mount.querySelector('#arcCopyBtn').addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(els.waBtn.dataset.copyText || '');
      if (typeof showToast === 'function') showToast('Area result copied to clipboard.');
    });

    update();
  }

  root.SahuCalcArea = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
