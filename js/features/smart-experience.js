(function (root) {
  'use strict';

  const RECENT_KEY = 'sahu_recently_viewed';
  const SAVED_KEY = 'sahu_saved_products';
  const MAX_RECENT = 12;
  const SCHEMA_VERSION = 1;

  function readJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch { return fallback; }
  }

  function writeJsonStorage(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch { return false; }
  }

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  // ---- Recently Viewed ----
  function getRecentlyViewed() {
    const arr = readJsonStorage(RECENT_KEY, []);
    return Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : [];
  }

  function trackRecentlyViewed(id) {
    if (!id) return;
    const next = [id, ...getRecentlyViewed().filter(x => x !== id)].slice(0, MAX_RECENT);
    writeJsonStorage(RECENT_KEY, next);
  }

  function clearRecentlyViewed() {
    try { localStorage.removeItem(RECENT_KEY); } catch {}
  }

  // ---- Saved Products / Shortlist ----
  function getSavedIds() {
    const arr = readJsonStorage(SAVED_KEY, []);
    return Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : [];
  }

  function isSaved(id) {
    return getSavedIds().includes(id);
  }

  function toggleSaved(id) {
    if (!id) return false;
    const cur = getSavedIds();
    const exists = cur.includes(id);
    const next = exists ? cur.filter(x => x !== id) : [id, ...cur];
    writeJsonStorage(SAVED_KEY, next);
    syncSavedButtons();
    if (typeof showToast === 'function') {
      showToast(exists ? 'Product removed from saved list.' : 'Product saved to your shortlist.');
    }
    return !exists;
  }

  function syncSavedButtons() {
    const saved = new Set(getSavedIds());
    document.querySelectorAll('[data-save-id]').forEach(btn => {
      const active = saved.has(btn.dataset.saveId);
      btn.classList.toggle('is-saved', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.title = active ? 'Remove from Saved' : 'Save Product';
    });
    document.querySelectorAll('.saved-count-badge').forEach(el => {
      el.textContent = saved.size;
      el.hidden = saved.size === 0;
    });
  }

  // ---- Export / Import Validation ----
  function validateImportedList(jsonText, catalog) {
    if (!jsonText || jsonText.length > 250000) throw new Error('File is empty or exceeds 250 KB limit.');
    let data;
    try { data = JSON.parse(jsonText); } catch { throw new Error('Invalid JSON file format.'); }
    if (!data || typeof data !== 'object' || data.schemaVersion !== SCHEMA_VERSION || !Array.isArray(data.items)) {
      throw new Error('Unsupported or invalid material list schema.');
    }
    const validIds = new Set(catalog.map(p => p.id));
    const cleanItems = [];
    for (const row of data.items.slice(0, 100)) {
      if (!row || typeof row.id !== 'string' || !validIds.has(row.id)) continue;
      const qty = Number(row.quantity) || 1;
      if (!Number.isFinite(qty) || qty <= 0 || qty > 99999) continue;
      cleanItems.push({ id: row.id, quantity: Math.round(qty * 100) / 100 });
    }
    if (!cleanItems.length) throw new Error('No valid Sahu Traders catalogue items found in file.');
    return cleanItems;
  }

  // ---- Shortlist & Import/Export Modal ----
  function openShortlistModal(catalog) {
    let modal = document.getElementById('sahuShortlistModal');
    if (!modal) {
      modal = document.createElement('dialog');
      modal.id = 'sahuShortlistModal';
      modal.className = 'smart-modal';
      modal.setAttribute('aria-label', 'Saved Products & Material List');
      document.body.appendChild(modal);
    }

    function renderModal() {
      const savedIds = getSavedIds();
      const savedItems = savedIds.map(id => catalog.find(p => p.id === id)).filter(Boolean);
      const shareUrl = `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, 'products.html')}?shortlist=${encodeURIComponent(savedIds.slice(0, 25).join(','))}`;
      const listText = savedItems.map((p, i) => `${i + 1}. ${p.name} (${p.price ? `₹${p.price}/${p.unit}` : 'Contact for Price'})`).join('\n');

      modal.innerHTML = `
        <div class="smart-modal-header">
          <h2>Saved Products &amp; Shortlist (${savedItems.length})</h2>
          <button type="button" class="smart-modal-close" data-close aria-label="Close">✕</button>
        </div>
        <div class="smart-modal-body">
          ${savedItems.length ? `
            <div class="shortlist-items">
              ${savedItems.map(p => `
                <div class="shortlist-row">
                  <img src="${esc(p.thumbnail || p.images?.[0] || p.image || 'assets/images/products/photo-unavailable.svg')}" alt="" width="52" height="52">
                  <div class="shortlist-info">
                    <a href="product-details.html?id=${esc(p.id)}"><strong>${esc(p.name)}</strong></a>
                    <span>${p.price ? `₹${p.price.toLocaleString('en-IN')} / ${esc(p.unit)}` : 'Contact for Price'}</span>
                  </div>
                  <div class="shortlist-row-actions">
                    <button type="button" class="smart-btn-sm" data-sl-cart="${esc(p.id)}">+ Cart</button>
                    <button type="button" class="smart-btn-rm" data-sl-rm="${esc(p.id)}" aria-label="Remove">✕</button>
                  </div>
                </div>
              `).join('')}
            </div>
            <div class="shortlist-actions-bar">
              <button type="button" class="smart-btn-navy" id="slAddAllCart">Add All to Cart</button>
              <button type="button" class="smart-btn-outline" id="slCopyLink">Copy Share Link</button>
              <button type="button" class="smart-btn-outline" id="slCopyList">Copy Formatted List</button>
              <a href="https://wa.me/919430047804?text=${encodeURIComponent('Hello Sahu Traders, here is my product shortlist:\n' + listText)}" target="_blank" rel="noopener noreferrer" class="smart-btn-wa">Share on WhatsApp</a>
              <button type="button" class="smart-btn-outline" id="slExportJson">Export JSON</button>
            </div>
          ` : `
            <div class="smart-empty-state">
              <p><strong>No Saved Products Yet</strong></p>
              <p>Tap the heart icon on any product to save it here for quick comparison or sharing.</p>
              <a href="products.html" class="smart-btn-primary">Explore Products</a>
            </div>
          `}
          <div class="shortlist-io-box">
            <h3>Import Material List (JSON)</h3>
            <input type="file" id="slImportFile" accept=".json,application/json">
            <div id="slImportPreview" hidden></div>
          </div>
        </div>
      `;

      modal.querySelector('[data-close]').addEventListener('click', () => modal.close());
      modal.querySelectorAll('[data-sl-cart]').forEach(b => b.addEventListener('click', () => {
        const p = catalog.find(x => x.id === b.dataset.slCart);
        if (p && typeof CartManager !== 'undefined') CartManager.addItem(p.id, p.minimumQuantity || 1);
      }));
      modal.querySelectorAll('[data-sl-rm]').forEach(b => b.addEventListener('click', () => {
        toggleSaved(b.dataset.slRm);
        renderModal();
      }));
      modal.querySelector('#slAddAllCart')?.addEventListener('click', () => {
        if (typeof CartManager === 'undefined') return;
        savedItems.forEach(p => CartManager.addItem(p.id, p.minimumQuantity || 1));
      });
      modal.querySelector('#slCopyLink')?.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(shareUrl);
        if (typeof showToast === 'function') showToast('Shareable shortlist link copied.');
      });
      modal.querySelector('#slCopyList')?.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(listText);
        if (typeof showToast === 'function') showToast('Formatted product list copied.');
      });
      modal.querySelector('#slExportJson')?.addEventListener('click', () => {
        const payload = { schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), items: savedItems.map(p => ({ id: p.id, name: p.name, quantity: p.minimumQuantity || 1, unit: p.unit || 'Unit' })) };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'sahu-traders-material-list.json';
        a.click();
        URL.revokeObjectURL(a.href);
      });

      const fileInput = modal.querySelector('#slImportFile');
      const preview = modal.querySelector('#slImportPreview');
      fileInput?.addEventListener('change', () => {
        const f = fileInput.files?.[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const valid = validateImportedList(String(reader.result || ''), catalog);
            preview.hidden = false;
            preview.innerHTML = `
              <p style="color:#078447;font-weight:700;">Preview: ${valid.length} valid catalogue item(s) ready to import.</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
                <button type="button" class="smart-btn-navy" id="slMergeBtn">Merge with Saved</button>
                <button type="button" class="smart-btn-outline" id="slReplaceBtn">Replace Saved List</button>
              </div>
            `;
            preview.querySelector('#slMergeBtn').addEventListener('click', () => {
              const merged = [...new Set([...getSavedIds(), ...valid.map(v => v.id)])];
              writeJsonStorage(SAVED_KEY, merged);
              syncSavedButtons();
              if (typeof showToast === 'function') showToast('Material list imported and merged.');
              renderModal();
            });
            preview.querySelector('#slReplaceBtn').addEventListener('click', () => {
              writeJsonStorage(SAVED_KEY, valid.map(v => v.id));
              syncSavedButtons();
              if (typeof showToast === 'function') showToast('Saved list replaced from imported file.');
              renderModal();
            });
          } catch (err) {
            preview.hidden = false;
            preview.innerHTML = `<p style="color:#B91C1C;font-weight:700;">${esc(err.message)}</p>`;
          }
        };
        reader.readAsText(f);
      });
    }

    renderModal();
    if (!modal.open) modal.showModal();
  }

  // ---- Guided Product Finder (5-Step Non-AI Wizard) ----
  function openProductFinder(catalog) {
    let modal = document.getElementById('sahuFinderModal');
    if (!modal) {
      modal = document.createElement('dialog');
      modal.id = 'sahuFinderModal';
      modal.className = 'smart-modal';
      modal.setAttribute('aria-label', 'Guided Product Finder');
      document.body.appendChild(modal);
    }

    const state = { step: 1, category: '', application: '', brand: '', budget: '' };

    function getMatches() {
      return catalog.filter(p => {
        if (p.catalogueHidden) return false;
        if (state.category && p.categorySlug !== state.category) return false;
        if (state.application) {
          const apps = [...(p.applications || []), p.subcategory || ''].join(' ').toLowerCase();
          if (!apps.includes(state.application.toLowerCase())) return false;
        }
        if (state.brand && (p.brand || '').toLowerCase() !== state.brand.toLowerCase()) return false;
        if (state.budget === 'under-100' && (p.price == null || p.price > 100)) return false;
        if (state.budget === '100-500' && (p.price == null || p.price < 100 || p.price > 500)) return false;
        if (state.budget === 'above-500' && (p.price == null || p.price <= 500)) return false;
        return true;
      });
    }

    function renderStep() {
      const matches = getMatches();
      const brands = [...new Set(catalog.filter(p => !state.category || p.categorySlug === state.category).map(p => p.brand).filter(Boolean))].slice(0, 12);
      let body = '';
      if (state.step === 1) {
        const cats = [['tiles', 'Tiles & Wall Tiles'], ['cement', 'Cement'], ['plumbing', 'Plumbing & Bathware'], ['sand', 'Sand (Balu)'], ['aggregate', 'Aggregate (Gitti)'], ['bricks', 'Bricks & Blocks'], ['steel', 'Steel & TMT']];
        body = `<h3>Step 1 of 5: What are you looking for?</h3>
          <div class="finder-options">${cats.map(([k, l]) => `<button type="button" class="finder-opt${state.category === k ? ' active' : ''}" data-f-cat="${k}">${l}</button>`).join('')}</div>`;
      } else if (state.step === 2) {
        const apps = ['Floor', 'Wall', 'Bathroom', 'Kitchen', 'Livingroom', 'Elevation', 'Outdoor'];
        body = `<h3>Step 2 of 5: Where will you use it?</h3>
          <div class="finder-options">${apps.map(a => `<button type="button" class="finder-opt${state.application === a ? ' active' : ''}" data-f-app="${a}">${a}</button>`).join('')}</div>`;
      } else if (state.step === 3) {
        body = `<h3>Step 3 of 5: Preferred Brand?</h3>
          <div class="finder-options">${brands.map(b => `<button type="button" class="finder-opt${state.brand === b ? ' active' : ''}" data-f-brand="${esc(b)}">${esc(b)}</button>`).join('')}</div>`;
      } else if (state.step === 4) {
        const budgets = [['', 'Any / Contact for Price'], ['under-100', 'Under ₹100 / unit'], ['100-500', '₹100 – ₹500 / unit'], ['above-500', 'Above ₹500 / unit']];
        body = `<h3>Step 4 of 5: Indicative Budget Range</h3>
          <div class="finder-options">${budgets.map(([k, l]) => `<button type="button" class="finder-opt${state.budget === k ? ' active' : ''}" data-f-budget="${k}">${l}</button>`).join('')}</div>`;
      } else {
        const shown = matches.slice(0, 6);
        body = `<h3>Step 5 of 5: Matching Products (${matches.length})</h3>
          ${shown.length ? `<div class="finder-results">${shown.map(p => `
            <a href="product-details.html?id=${esc(p.id)}" class="finder-result-item">
              <img src="${esc(p.thumbnail || p.images?.[0] || p.image || 'assets/images/products/photo-unavailable.svg')}" alt="" width="56" height="56">
              <div><strong>${esc(p.name)}</strong><span>${p.price ? `₹${p.price}/${esc(p.unit)}` : 'Contact for Price'}</span></div>
            </a>
          `).join('')}</div>` : '<p>No exact matches found for this combination. Try skipping a preference or browsing the full category.</p>'}
          <div style="margin-top:12px;"><a href="products.html${state.category ? `?category=${encodeURIComponent(state.category)}` : ''}" class="smart-btn-primary">Browse Matching Products &rarr;</a></div>`;
      }

      modal.innerHTML = `
        <div class="smart-modal-header">
          <h2>Guided Product Finder</h2>
          <button type="button" class="smart-modal-close" data-close aria-label="Close">✕</button>
        </div>
        <div class="smart-modal-body">
          <div class="finder-progress"><div class="finder-progress-bar" style="width:${(state.step / 5) * 100}%"></div></div>
          <p class="finder-count">Matching catalogue products: <strong>${matches.length}</strong></p>
          ${body}
          <div class="finder-nav">
            ${state.step > 1 ? '<button type="button" class="smart-btn-outline" id="fBack">← Back</button>' : '<span></span>'}
            <div style="display:flex;gap:8px;">
              ${state.step < 5 ? '<button type="button" class="smart-btn-outline" id="fSkip">Skip</button><button type="button" class="smart-btn-navy" id="fNext">Next →</button>' : '<button type="button" class="smart-btn-outline" id="fRestart">Restart</button>'}
            </div>
          </div>
        </div>
      `;

      modal.querySelector('[data-close]').addEventListener('click', () => modal.close());
      modal.querySelectorAll('[data-f-cat]').forEach(b => b.addEventListener('click', () => { state.category = state.category === b.dataset.fCat ? '' : b.dataset.fCat; renderStep(); }));
      modal.querySelectorAll('[data-f-app]').forEach(b => b.addEventListener('click', () => { state.application = state.application === b.dataset.fApp ? '' : b.dataset.fApp; renderStep(); }));
      modal.querySelectorAll('[data-f-brand]').forEach(b => b.addEventListener('click', () => { state.brand = state.brand === b.dataset.fBrand ? '' : b.dataset.fBrand; renderStep(); }));
      modal.querySelectorAll('[data-f-budget]').forEach(b => b.addEventListener('click', () => { state.budget = b.dataset.fBudget; renderStep(); }));
      modal.querySelector('#fBack')?.addEventListener('click', () => { state.step--; renderStep(); });
      modal.querySelector('#fNext')?.addEventListener('click', () => { state.step++; renderStep(); });
      modal.querySelector('#fSkip')?.addEventListener('click', () => { state.step++; renderStep(); });
      modal.querySelector('#fRestart')?.addEventListener('click', () => { Object.assign(state, { step: 1, category: '', application: '', brand: '', budget: '' }); renderStep(); });
    }

    renderStep();
    if (!modal.open) modal.showModal();
  }

  // ---- Recently Viewed Section Renderer ----
  function renderRecentlyViewedSection(containerId, catalog, excludeId = '') {
    const mount = document.getElementById(containerId);
    if (!mount) return;
    const ids = getRecentlyViewed().filter(id => id !== excludeId);
    const items = ids.map(id => catalog.find(p => p.id === id && !p.catalogueHidden)).filter(Boolean).slice(0, 6);
    if (!items.length) {
      mount.hidden = true;
      return;
    }
    mount.hidden = false;
    mount.innerHTML = `
      <div class="smart-section-head">
        <h2>Recently Viewed Products</h2>
        <button type="button" class="smart-link-btn" id="btnClearRecentlyViewed">Clear History</button>
      </div>
      <div class="products-grid smart-compact-grid">
        ${items.map(renderProductCard).join('')}
      </div>
    `;
    if (typeof initProductCardControls === 'function') initProductCardControls(mount);
    syncSavedButtons();
    mount.querySelector('#btnClearRecentlyViewed')?.addEventListener('click', () => {
      clearRecentlyViewed();
      mount.hidden = true;
    });
  }

  root.SahuSmartExp = {
    getRecentlyViewed,
    trackRecentlyViewed,
    clearRecentlyViewed,
    getSavedIds,
    isSaved,
    toggleSaved,
    syncSavedButtons,
    openShortlistModal,
    openProductFinder,
    renderRecentlyViewedSection,
    validateImportedList
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
