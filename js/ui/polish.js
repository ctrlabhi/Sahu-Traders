(function (root) {
  'use strict';

  function initOfflineMonitor() {
    let bar = document.getElementById('sahuOfflineBar');
    function update(online) {
      if (!online) {
        if (!bar) {
          bar = document.createElement('div');
          bar.id = 'sahuOfflineBar';
          bar.className = 'sahu-offline-bar';
          bar.setAttribute('role', 'status');
          bar.textContent = 'You appear to be offline. Some website features may be unavailable.';
          document.body.prepend(bar);
        }
        bar.hidden = false;
      } else if (bar) {
        bar.hidden = true;
        if (typeof showToast === 'function') showToast('Internet connection restored.');
      }
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) update(false);
    window.addEventListener('offline', () => update(false));
    window.addEventListener('online', () => update(true));
  }

  function initBackToTop() {
    if (document.getElementById('sahuBackToTop')) return;
    const btn = document.createElement('button');
    btn.id = 'sahuBackToTop';
    btn.type = 'button';
    btn.className = 'sahu-back-to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="18 15 12 9 6 15"/></svg>';
    document.body.appendChild(btn);

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        btn.classList.toggle('visible', window.scrollY > 420);
        ticking = false;
      });
    }, { passive: true });

    btn.addEventListener('click', () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  function initImageFallback() {
    document.addEventListener('error', event => {
      const img = event.target;
      if (!img || img.tagName !== 'IMG' || img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = '1';
      img.classList.remove('img-skeleton');
      if (img.src && !img.src.includes('photo-unavailable.svg')) {
        img.src = 'assets/images/products/photo-unavailable.svg';
      }
    }, true);
  }

  function openFeedbackModal() {
    let modal = document.getElementById('sahuFeedbackModal');
    if (!modal) {
      modal = document.createElement('dialog');
      modal.id = 'sahuFeedbackModal';
      modal.className = 'smart-modal';
      modal.setAttribute('aria-label', 'Website Feedback');
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div class="smart-modal-header">
        <h2>Help Us Improve Your Experience</h2>
        <button type="button" class="smart-modal-close" data-close aria-label="Close">✕</button>
      </div>
      <div class="smart-modal-body">
        <label style="display:block;font-weight:700;font-size:0.84rem;margin-bottom:6px;">Feedback Topic</label>
        <select id="fbTopic" style="width:100%;padding:9px;border:1px solid #CBD5E1;border-radius:7px;margin-bottom:12px;">
          <option value="Product Information">Product Information</option>
          <option value="Website Navigation">Website Navigation</option>
          <option value="Missing Product">Missing Product</option>
          <option value="Incorrect Information">Incorrect Information</option>
          <option value="Website Performance">Website Performance</option>
          <option value="Other Feedback">Other Feedback</option>
        </select>
        <label style="display:block;font-weight:700;font-size:0.84rem;margin-bottom:6px;">Message (Optional)</label>
        <textarea id="fbMsg" rows="4" maxlength="500" placeholder="Share what we can improve..." style="width:100%;padding:9px;border:1px solid #CBD5E1;border-radius:7px;margin-bottom:12px;"></textarea>
        <p style="font-size:0.78rem;color:#64748B;margin:0 0 12px;">Clicking WhatsApp opens WhatsApp so you can send your feedback manually to Sahu Traders (+91 94300 47804).</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="smart-btn-outline" id="fbCopyBtn">Copy Feedback</button>
          <a href="https://wa.me/919430047804" target="_blank" rel="noopener noreferrer" class="smart-btn-wa" id="fbWaLink">Send Feedback via WhatsApp</a>
        </div>
      </div>
    `;

    const buildText = () => {
      const topic = modal.querySelector('#fbTopic').value;
      const msg = modal.querySelector('#fbMsg').value.trim();
      return `Hello Sahu Traders,\n\nWebsite Feedback (${topic}):\n${msg || 'No additional notes.'}`;
    };

    const syncLink = () => {
      modal.querySelector('#fbWaLink').href = `https://wa.me/919430047804?text=${encodeURIComponent(buildText())}`;
    };

    modal.querySelector('#fbTopic').addEventListener('change', syncLink);
    modal.querySelector('#fbMsg').addEventListener('input', syncLink);
    modal.querySelector('#fbCopyBtn').addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(buildText());
      if (typeof showToast === 'function') showToast('Feedback copied to clipboard.');
    });
    modal.querySelector('[data-close]').addEventListener('click', () => modal.close());
    syncLink();
    if (!modal.open) modal.showModal();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initOfflineMonitor();
    initBackToTop();
    initImageFallback();
  });

  root.SahuPolish = { openFeedbackModal };
})(typeof globalThis !== 'undefined' ? globalThis : this);
