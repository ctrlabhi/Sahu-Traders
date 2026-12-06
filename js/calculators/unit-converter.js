(function (root) {
  'use strict';

  function render(mount) {
    const { UNIT_GROUPS, convertUnit, formatNumber, escapeHtml } = root.SahuCalcCore;

    mount.innerHTML = `
      <div class="calc-workspace-grid">
        <form class="calc-form-card" id="ucForm" novalidate>
          <div class="calc-card-header">
            <h2>Construction Unit Converter</h2>
            <span class="calc-badge-pill">Length · Area · Volume · Weight</span>
          </div>

          <div class="calc-field-grid">
            <label class="calc-field calc-field-full">
              <span>Measurement Category</span>
              <select id="ucCategory">
                ${Object.entries(UNIT_GROUPS).map(([k, g]) => `<option value="${k}">${escapeHtml(g.label)}</option>`).join('')}
              </select>
            </label>
            <label class="calc-field calc-field-full">
              <span>Input Value</span>
              <input type="number" id="ucVal" value="1" min="0" step="any" inputmode="decimal" required>
            </label>
            <label class="calc-field">
              <span>From Unit</span>
              <select id="ucFrom"></select>
            </label>
            <label class="calc-field">
              <span>To Unit</span>
              <select id="ucTo"></select>
            </label>
          </div>

          <p class="calc-validation-msg" id="ucError" role="alert" hidden></p>
          <div class="calc-btn-row">
            <button type="button" class="calc-btn-primary" id="ucSwap">Swap Units ⇄</button>
            <button type="button" class="calc-btn-secondary" id="ucReset">Reset</button>
          </div>
        </form>

        <div class="calc-result-card">
          <h3>Converted Result</h3>
          <div id="ucResultBody"></div>
          <div class="calc-result-actions">
            <button type="button" class="calc-btn-outline" id="ucCopyBtn">Copy Result</button>
          </div>
          <p class="calc-disclaimer">Only converts between compatible measurement dimensions (e.g., 1 Meter = 3.28084 Feet, 1 m³ = 35.3147 CFT, 1 Quintal = 100 Kg, 1 Metric Ton = 1000 Kg). Mass and volume are not directly converted without density.</p>
        </div>
      </div>
    `;

    const els = {
      cat: mount.querySelector('#ucCategory'),
      val: mount.querySelector('#ucVal'),
      from: mount.querySelector('#ucFrom'),
      to: mount.querySelector('#ucTo'),
      error: mount.querySelector('#ucError'),
      body: mount.querySelector('#ucResultBody')
    };

    let lastText = '';

    function populateUnits() {
      const g = UNIT_GROUPS[els.cat.value];
      const entries = Object.entries(g.names);
      els.from.innerHTML = entries.map(([k, label]) => `<option value="${k}">${escapeHtml(label)}</option>`).join('');
      els.to.innerHTML = entries.map(([k, label], idx) => `<option value="${k}"${idx === 1 ? ' selected' : ''}>${escapeHtml(label)}</option>`).join('');
      if (els.cat.value === 'length') {
        els.from.value = 'm';
        els.to.value = 'ft';
      } else if (els.cat.value === 'volume') {
        els.from.value = 'cbm';
        els.to.value = 'cft';
      }
    }

    function update() {
      const v = els.val.value;
      if (v === '' || Number(v) < 0 || !Number.isFinite(Number(v))) {
        els.error.textContent = 'Enter a valid non-negative number.';
        els.error.hidden = false;
        els.body.innerHTML = '';
        return;
      }
      els.error.hidden = true;
      const out = convertUnit(els.cat.value, Number(v), els.from.value, els.to.value);
      const fromLabel = UNIT_GROUPS[els.cat.value].names[els.from.value];
      const toLabel = UNIT_GROUPS[els.cat.value].names[els.to.value];
      const formatted = formatNumber(out, 5);
      lastText = `${v} ${fromLabel} = ${formatted} ${toLabel}`;
      els.body.innerHTML = `
        <div class="calc-stat-grid">
          <div class="calc-stat highlight">
            <span>${escapeHtml(v)} ${escapeHtml(fromLabel)}</span>
            <strong>${escapeHtml(formatted)} ${escapeHtml(toLabel)}</strong>
          </div>
        </div>
      `;
    }

    els.cat.addEventListener('change', () => { populateUnits(); update(); });
    mount.querySelector('#ucForm').addEventListener('input', update);
    mount.querySelector('#ucSwap').addEventListener('click', () => {
      const f = els.from.value;
      els.from.value = els.to.value;
      els.to.value = f;
      update();
    });
    mount.querySelector('#ucReset').addEventListener('click', () => {
      els.val.value = 1;
      populateUnits();
      update();
    });
    mount.querySelector('#ucCopyBtn').addEventListener('click', () => {
      if (navigator.clipboard && lastText) navigator.clipboard.writeText(lastText);
      if (typeof showToast === 'function') showToast('Converted value copied.');
    });

    populateUnits();
    update();
  }

  root.SahuCalcConverter = { render };
})(typeof globalThis !== 'undefined' ? globalThis : this);
