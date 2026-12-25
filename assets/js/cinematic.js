// Cinematic touches, all optional and CSS-driven where possible:
// - a thin scroll progress bar at the top of the page
// - a soft light that follows the pointer across the hero
// - cards tilt in 3D and show a sheen under a mouse or pen
// - buttons lean gently toward the pointer
// Everything here is skipped for reduced-motion users and for touch screens,
// where the page simply stays calm and fast. Only CSS custom properties are set,
// so the strict Content Security Policy is respected.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function scrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  let frame = 0;
  const paint = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${p})`;
  };
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(paint); }, { passive: true });
  window.addEventListener('resize', paint, { passive: true });
  paint();
}

function heroSpotlight() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--sx', `${e.clientX - r.left}px`);
    hero.style.setProperty('--sy', `${e.clientY - r.top}px`);
  }, { passive: true });
}

function cardTilt() {
  // Event delegation: one listener covers cards rendered later too.
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const card = e.target.closest && e.target.closest('.card-hover');
    if (!card) return;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    card.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
    card.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const card = e.target.closest && e.target.closest('.card-hover');
    if (!card || (e.relatedTarget && card.contains(e.relatedTarget))) return;
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
}

function magneticButtons() {
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const btn = e.target.closest && e.target.closest('.btn:not(:disabled)');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    btn.style.setProperty('--mgx', `${(dx * 0.12).toFixed(1)}px`);
    btn.style.setProperty('--mgy', `${(dy * 0.18).toFixed(1)}px`);
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const btn = e.target.closest && e.target.closest('.btn');
    if (!btn || (e.relatedTarget && btn.contains(e.relatedTarget))) return;
    btn.style.setProperty('--mgx', '0px');
    btn.style.setProperty('--mgy', '0px');
  });
}

export function initCinematic() {
  if (reduceMotion) return;
  scrollProgress();
  if (fine) {
    heroSpotlight();
    cardTilt();
    magneticButtons();
  }
}
