(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SahuSmartSearch = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const HISTORY_KEY = 'sahu_recent_searches';
  const HISTORY_PREF_KEY = 'sahu_search_history_enabled';
  const MAX_HISTORY = 8;

  const DEFAULT_ALIASES = {
    balu: ['sand'], baloo: ['sand'], ret: ['sand'], reta: ['sand'], 'बालू': ['sand'], 'रेत': ['sand'],
    gitti: ['aggregate'], 'गिट्टी': ['aggregate'],
    sariya: ['steel', 'tmt'], saria: ['steel', 'tmt'], 'सरिया': ['steel', 'tmt'],
    eent: ['bricks'], int: ['bricks'], 'ईंट': ['bricks'],
    simant: ['cement'], 'सीमेंट': ['cement'], 'टाइल्स': ['tiles'],
    nal: ['tap', 'faucet', 'plumbing'], 'नल': ['tap', 'faucet'],
    pipe: ['pipes', 'pvc', 'cpvc', 'plumbing'], 'पाइप': ['pipes', 'plumbing'],
    taar: ['wire', 'wires', 'electrical'], tar: ['wire', 'wires'], 'तार': ['wire', 'wires'],
    switch: ['switches', 'electrical'], 'स्विच': ['switches'],
    basin: ['wash basin', 'bathware'], 'बेसिन': ['wash basin'],
    sink: ['kitchen sink', 'basin'], marbal: ['marble', 'tiles'], tuti: ['tap', 'faucet']
  };

  const DICTIONARY = [
    'cement', 'tiles', 'simpolo', 'ultratech', 'ambuja', 'dalmia', 'bangur', 'nuvoco',
    'bricks', 'sand', 'aggregate', 'steel', 'plumbing', 'sanitaryware', 'electrical',
    'jindal', 'supreme', 'havells', 'polycab', 'varmora', 'bathware', 'vitrified',
    'marble', 'bathroom', 'kitchen', 'floor', 'wall', 'basin', 'closet', 'tmt'
  ];

  let aliasMap = { ...DEFAULT_ALIASES };
  let aliasPromise = null;
  const indexedSet = typeof WeakSet === 'function' ? new WeakSet() : null;

  function loadAliases() {
    if (aliasPromise) return aliasPromise;
    if (typeof fetch !== 'function') return Promise.resolve(aliasMap);
    aliasPromise = fetch('/data/search-aliases.json')
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (d && d.aliases) aliasMap = { ...DEFAULT_ALIASES, ...d.aliases };
        return aliasMap;
      })
      .catch(() => aliasMap);
    return aliasPromise;
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[-_/]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function singularize(word) {
    if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y';
    if (word.length > 3 && word.endsWith('es')) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith('s')) return word.slice(0, -1);
    return word;
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    const al = a.length, bl = b.length;
    if (Math.abs(al - bl) > 2) return 99;
    const dp = Array.from({ length: al + 1 }, (_, i) => i);
    for (let j = 1; j <= bl; j++) {
      let prev = dp[0];
      dp[0] = j;
      for (let i = 1; i <= al; i++) {
        const tmp = dp[i];
        dp[i] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[i], dp[i - 1]);
        prev = tmp;
      }
    }
    return dp[al];
  }

  function expandTokens(rawQuery) {
    const norm = normalizeText(rawQuery);
    const rawTokens = norm.split(' ').filter(Boolean);
    const expanded = rawTokens.map(tok => {
      const variants = new Set([tok, singularize(tok)]);
      if (aliasMap[tok]) aliasMap[tok].forEach(a => variants.add(normalizeText(a)));
      const sing = singularize(tok);
      if (aliasMap[sing]) aliasMap[sing].forEach(a => variants.add(normalizeText(a)));
      return [...variants];
    });
    return { norm, rawTokens, expanded };
  }

  function suggestCorrection(rawQuery) {
    const norm = normalizeText(rawQuery);
    if (norm.length < 4) return null;
    const tokens = norm.split(' ').filter(Boolean);
    let changed = false;
    const fixed = tokens.map(tok => {
      if (tok.length < 4 || aliasMap[tok] || DICTIONARY.includes(tok)) return tok;
      let best = null;
      let bestDist = 3;
      for (const word of DICTIONARY) {
        const d = levenshtein(tok, word);
        if (d > 0 && d <= 2 && d < bestDist) {
          bestDist = d;
          best = word;
        }
      }
      if (best) { changed = true; return best; }
      return tok;
    });
    if (!changed) return null;
    const suggestion = fixed.join(' ');
    return suggestion.charAt(0).toUpperCase() + suggestion.slice(1);
  }

  function indexOne(p) {
    if (p._ss || (indexedSet && indexedSet.has(p))) return p;
    const specsStr = p.specifications ? Object.values(p.specifications).join(' ') : '';
    p._ss = {
      name: normalizeText(p.name),
      id: normalizeText(p.id),
      model: normalizeText(p.modelCode),
      brand: normalizeText(p.brand),
      cat: normalizeText(`${p.category || ''} ${p.subcategory || ''}`),
      col: normalizeText(p.collection),
      full: normalizeText([
        p.name, p.id, p.modelCode, p.brand, p.category, p.subcategory,
        p.collection, p.description, specsStr,
        ...(p.sizes || []), ...(p.colors || []), ...(p.finishes || []),
        ...(p.applications || []), ...(p.searchKeywords || [])
      ].filter(Boolean).join(' '))
    };
    if (indexedSet) indexedSet.add(p);
    return p;
  }

  function prepareIndex(products) {
    return (products || []).map(indexOne);
  }

  function scoreProduct(p, queryInfo) {
    const ss = (p._ss || indexOne(p)._ss);
    const { norm, rawTokens, expanded } = queryInfo;
    if (!norm) return 1;

    // Every token group must match at least one variant in full text
    for (const group of expanded) {
      const hit = group.some(v => ss.full.includes(v));
      if (!hit) return 0;
    }

    let score = 10;
    if (ss.name === norm) score += 1000;
    if (ss.id === norm || (ss.model && ss.model === norm)) score += 900;
    if (ss.brand === norm || ss.cat === norm) score += 500;
    if (ss.name.startsWith(norm)) score += 350;
    if (rawTokens.every(t => ss.name.includes(t) || ss.name.includes(singularize(t)))) score += 200;
    if (rawTokens.some(t => ss.brand.includes(t) || ss.col.includes(t))) score += 120;
    if (rawTokens.some(t => aliasMap[t] || aliasMap[singularize(t)])) score += 80;
    return score;
  }

  function searchProducts(products, rawQuery) {
    const queryInfo = expandTokens(rawQuery);
    if (!queryInfo.norm) return [];
    const results = [];
    for (const p of products) {
      if (p.catalogueHidden) continue;
      const s = scoreProduct(p, queryInfo);
      if (s > 0) results.push({ item: p, score: s });
    }
    results.sort((a, b) => b.score - a.score);
    return results.map(r => r.item);
  }

  function isHistoryEnabled() {
    try {
      return localStorage.getItem(HISTORY_PREF_KEY) !== 'false';
    } catch { return true; }
  }

  function setHistoryEnabled(enabled) {
    try {
      localStorage.setItem(HISTORY_PREF_KEY, enabled ? 'true' : 'false');
    } catch {}
  }

  function getRecentSearches() {
    if (!isHistoryEnabled()) return [];
    try {
      const arr = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(arr) ? arr.filter(x => typeof x === 'string' && x.trim()) : [];
    } catch { return []; }
  }

  function addRecentSearch(query) {
    if (!isHistoryEnabled()) return;
    const clean = String(query || '').trim();
    if (clean.length < 2 || /\d{10}/.test(clean)) return; // avoid phone numbers
    try {
      const next = [clean, ...getRecentSearches().filter(q => q.toLowerCase() !== clean.toLowerCase())].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {}
  }

  function removeRecentSearch(query) {
    try {
      const next = getRecentSearches().filter(q => q !== query);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {}
  }

  function clearRecentSearches() {
    try { localStorage.removeItem(HISTORY_KEY); } catch {}
  }

  return {
    loadAliases,
    normalizeText,
    suggestCorrection,
    prepareIndex,
    scoreProduct,
    searchProducts,
    expandTokens,
    isHistoryEnabled,
    setHistoryEnabled,
    getRecentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches
  };
});
