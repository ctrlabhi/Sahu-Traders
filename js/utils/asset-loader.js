(function (root) {
  'use strict';

  const MAX_TRACKED = 250;
  const MAX_PREFETCH_PAGES = 12;
  const loadedUrls = new Set();
  const inFlight = new Map();
  const prefetchedPages = new Set();
  const queue = [];
  let activeCount = 0;

  function getNetworkProfile() {
    if (document.hidden) return { mode: 'paused', concurrency: 0, allowSpeculative: false };
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn) {
      if (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') {
        return { mode: 'minimal', concurrency: 0, allowSpeculative: false };
      }
      if (conn.effectiveType === '3g') {
        return { mode: 'limited', concurrency: 2, allowSpeculative: true };
      }
    }
    return { mode: 'fast', concurrency: 4, allowSpeculative: true };
  }

  function rememberUrl(url) {
    if (loadedUrls.size >= MAX_TRACKED) {
      const oldest = loadedUrls.values().next().value;
      if (oldest) loadedUrls.delete(oldest);
    }
    loadedUrls.add(url);
  }

  function normalizeAssetUrl(url) {
    if (!url || typeof url !== 'string') return '';
    if (url.startsWith('/') || url.startsWith('http') || url.startsWith('data:')) return url;
    return '/' + url;
  }

  function pump() {
    const profile = getNetworkProfile();
    const limit = profile.concurrency || 1;
    while (activeCount < limit && queue.length) {
      queue.sort((a, b) => a.priority - b.priority);
      const task = queue.shift();
      if (!task || task.cancelled) continue;
      if (loadedUrls.has(task.url)) { task.resolve(true); continue; }
      activeCount++;
      const img = new Image();
      img.decoding = 'async';
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        activeCount = Math.max(0, activeCount - 1);
        inFlight.delete(task.url);
        if (ok) rememberUrl(task.url);
        task.resolve(ok);
        pump();
      };
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(() => finish(true)).catch(() => finish(true));
        } else {
          finish(true);
        }
      };
      img.onerror = () => finish(false);
      img.src = task.url;
    }
  }

  function prepareImage(rawUrl, { priority = 3, speculative = true } = {}) {
    const url = normalizeAssetUrl(rawUrl);
    if (!url) return Promise.resolve(false);
    if (loadedUrls.has(url)) return Promise.resolve(true);
    const profile = getNetworkProfile();
    if (speculative && !profile.allowSpeculative) return Promise.resolve(false);
    if (inFlight.has(url)) return inFlight.get(url);

    let cancelFn = () => {};
    const promise = new Promise(resolve => {
      const task = { url, priority, cancelled: false, resolve };
      cancelFn = () => { task.cancelled = true; resolve(false); };
      queue.push(task);
      pump();
    });
    promise.cancel = cancelFn;
    inFlight.set(url, promise);
    return promise;
  }

  function observePrefetch(elements, getUrlsFn, rootMargin) {
    const nodes = [...(elements || [])];
    if (!nodes.length || typeof IntersectionObserver !== 'function') return;
    const profile = getNetworkProfile();
    if (!profile.allowSpeculative) return;
    const margin = rootMargin || (profile.mode === 'fast' ? '450px 0px' : '220px 0px');
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        const urls = getUrlsFn(entry.target) || [];
        urls.forEach(u => prepareImage(u, { priority: 3, speculative: true }));
      });
    }, { rootMargin: margin });
    nodes.forEach(n => io.observe(n));
  }

  function prefetchPage(href) {
    const profile = getNetworkProfile();
    if (!profile.allowSpeculative || prefetchedPages.size >= MAX_PREFETCH_PAGES) return;
    try {
      const u = new URL(href, window.location.origin);
      if (u.origin !== window.location.origin) return;
      if (/\/(cart|checkout)/.test(u.pathname)) return;
      const key = u.pathname + u.search;
      if (prefetchedPages.has(key)) return;
      prefetchedPages.add(key);
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'document';
      link.href = key;
      document.head.appendChild(link);
    } catch {}
  }

  function initIntentPrefetch() {
    let hoverTimer = null;
    const onIntent = e => {
      const a = e.target.closest?.('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!/(product-details|\/categories\/|\/products\/|construction-calculators|products\.html)/.test(href)) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        prefetchPage(href);
        const cardImg = a.closest('.product-item-card, .featured-product-card')?.querySelector('img[src], img[data-src]');
        if (cardImg) prepareImage(cardImg.currentSrc || cardImg.src || cardImg.dataset.src, { priority: 2 });
      }, 65);
    };
    document.addEventListener('pointerenter', onIntent, true);
    document.addEventListener('focusin', onIntent, true);
    document.addEventListener('pointerleave', () => clearTimeout(hoverTimer), true);
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden) pump(); });
  document.addEventListener('DOMContentLoaded', initIntentPrefetch);

  root.SahuAssetLoader = {
    getNetworkProfile,
    prepareImage,
    observePrefetch,
    prefetchPage,
    normalizeAssetUrl
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
