// Small interactive helpers used across pages:
// - project filter buttons (any element with data-filter-group)
// - copy-email buttons (data-copy="email"), with a clear status message
// - a back-to-top button that appears after scrolling down
// Nothing here stores data or sends anything.

import { CONFIG } from './config.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initFilters() {
  const group = document.querySelector('[data-filter-group]');
  if (!group) return;
  const buttons = Array.from(group.querySelectorAll('[data-filter]'));
  const cards = Array.from(document.querySelectorAll('[data-kind]'));

  const apply = (filter) => {
    for (const b of buttons) {
      const on = b.dataset.filter === filter;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    }
    for (const card of cards) {
      card.hidden = filter !== 'all' && card.dataset.kind !== filter;
    }
  };

  for (const b of buttons) b.addEventListener('click', () => apply(b.dataset.filter));
}

function initCopy() {
  for (const btn of document.querySelectorAll('[data-copy]')) {
    const status = btn.parentElement?.querySelector('.copy-status');
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy === 'email' ? CONFIG.contact.email : '';
      let ok = false;
      try {
        await navigator.clipboard.writeText(value);
        ok = true;
      } catch {
        ok = false; // clipboard blocked: show the address so it can be copied by hand
      }
      if (status) {
        status.textContent = ok ? 'Email address copied to your clipboard.' : `Copy was blocked. Address: ${value}`;
      }
    });
  }
}

function initToTop() {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'to-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.title = 'Back to top';
  btn.textContent = '↑';
  document.body.append(btn);
  const update = () => btn.classList.toggle('is-visible', window.scrollY > 700);
  window.addEventListener('scroll', update, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
  update();
}

export function initFeatures() {
  initFilters();
  initCopy();
  initToTop();
}
