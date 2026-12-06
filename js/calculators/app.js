document.addEventListener('DOMContentLoaded', async () => {
  const TOOLS = [
    { id: 'tiles', title: 'Tiles Calculator', short: 'Floor & wall tiles, boxes & wastage', cat: 'tiles' },
    { id: 'bricks', title: 'Bricks Calculator', short: 'Bricks & blocks with mortar & openings', cat: 'bricks' },
    { id: 'cement', title: 'Cement Calculator', short: 'Cement bags & weight cost estimator', cat: 'cement' },
    { id: 'sand', title: 'Sand Calculator', short: 'Sand (Balu) volume in CFT & m³', cat: 'sand' },
    { id: 'aggregate', title: 'Aggregate Calculator', short: 'Aggregate (Gitti) volume & loads', cat: 'aggregate' },
    { id: 'steel', title: 'Steel Calculator', short: 'TMT bar (Sariya) weight & cost', cat: 'steel' },
    { id: 'area', title: 'Area Calculator', short: 'Sq. Ft., m² & Sq. Yd. by shape', cat: 'tiles' },
    { id: 'converter', title: 'Unit Converter', short: 'Length, Area, Volume & Weight', cat: '' },
    { id: 'budget', title: 'Material Budget Calculator', short: 'Combined multi-material budget list', cat: '' }
  ];

  const selectorGrid = document.getElementById('calcSelectorGrid');
  const workspace = document.getElementById('calcWorkspace');
  const relatedSection = document.getElementById('calcRelatedSection');
  const relatedGrid = document.getElementById('calcRelatedGrid');

  const products = (await loadGlobalCatalog()).filter(p => !p.catalogueHidden);

  function readToolFromUrl() {
    const t = new URLSearchParams(window.location.search).get('tool') || 'tiles';
    return TOOLS.some(x => x.id === t) ? t : 'tiles';
  }

  let activeTool = readToolFromUrl();

  function renderSelector() {
    selectorGrid.innerHTML = TOOLS.map(t => `
      <button type="button" class="calc-tab-card${t.id === activeTool ? ' active' : ''}" data-tool="${t.id}" aria-pressed="${t.id === activeTool}">
        <strong>${t.title}</strong>
        <span>${t.short}</span>
      </button>
    `).join('');
  }

  function renderRelatedProducts(catSlug) {
    if (!catSlug || !relatedGrid || typeof renderProductCard !== 'function') {
      if (relatedSection) relatedSection.hidden = true;
      return;
    }
    const items = products.filter(p => p.categorySlug === catSlug).slice(0, 4);
    if (!items.length) {
      relatedSection.hidden = true;
      return;
    }
    relatedSection.hidden = false;
    relatedGrid.innerHTML = items.map(renderProductCard).join('');
    if (typeof initProductCardControls === 'function') initProductCardControls(relatedGrid);
  }

  function renderActiveTool(extra = {}) {
    const toolMeta = TOOLS.find(t => t.id === activeTool) || TOOLS[0];
    document.title = `${toolMeta.title} | Construction Calculators - Sahu Traders`;

    const ctx = {
      products,
      prefillAreaSqft: extra.prefillAreaSqft || null,
      switchTool
    };

    const renderers = {
      tiles: window.SahuCalcTiles,
      bricks: window.SahuCalcBricks,
      cement: window.SahuCalcCement,
      sand: window.SahuCalcSand,
      aggregate: window.SahuCalcAggregate,
      steel: window.SahuCalcSteel,
      area: window.SahuCalcArea,
      converter: window.SahuCalcConverter,
      budget: window.SahuCalcBudget
    };

    const mod = renderers[activeTool];
    if (mod && typeof mod.render === 'function') {
      mod.render(workspace, ctx);
    }
    renderSelector();
    renderRelatedProducts(toolMeta.cat);
  }

  function switchTool(toolId, extra = {}, pushUrl = true) {
    if (!TOOLS.some(t => t.id === toolId)) return;
    activeTool = toolId;
    if (pushUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set('tool', toolId);
      try { window.history.pushState({ tool: toolId }, '', url.toString()); } catch (e) {}
    }
    renderActiveTool(extra);
    workspace.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  selectorGrid.addEventListener('click', e => {
    const btn = e.target.closest('[data-tool]');
    if (btn) switchTool(btn.dataset.tool);
  });

  window.addEventListener('popstate', () => {
    activeTool = readToolFromUrl();
    renderActiveTool();
  });

  renderActiveTool();
});
