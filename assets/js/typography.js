// Typography motion: headings split into words that rise in one by one as they
// enter the screen, and grid items reveal with a short stagger. Headings are
// announced to screen readers from their original text (aria-label), so the
// split words are hidden from assistive tech.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function splitWords(el) {
  if (el.dataset.split || el.children.length) return;
  const text = el.textContent.trim();
  if (!text) return;
  const words = text.split(/\s+/);
  const isHero = el.classList.contains('hero-title');
  el.dataset.split = '1';
  el.setAttribute('aria-label', text);
  el.classList.add('split');
  const nodes = [];
  words.forEach((w, i) => {
    const span = document.createElement('span');
    span.className = 'word' + (isHero && i === words.length - 1 ? ' accent' : '');
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--i', String(i));
    // Hero: plain words are split into letters that rise in turn. The gradient
    // accent word stays whole, because gradient text cannot be split safely.
    if (isHero && i < words.length - 1) {
      let c = 0;
      for (const ch of Array.from(w)) {
        const letter = document.createElement('span');
        letter.className = 'ch';
        letter.textContent = ch;
        letter.style.setProperty('--c', String(c++));
        span.append(letter);
      }
    } else {
      span.textContent = w;
    }
    nodes.push(span);
    if (i < words.length - 1) nodes.push(document.createTextNode(' '));
  });
  el.replaceChildren(...nodes);
  if (isHero || reduceMotion || !('IntersectionObserver' in window)) {
    el.classList.add('in');
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        el.classList.add('in');
        io.unobserve(el);
      }
    }
  }, { threshold: 0.4 });
  io.observe(el);
}

function staggerGroups() {
  document.querySelectorAll('.grid, .slider-track, .stats').forEach((group) => {
    Array.from(group.children).forEach((child, i) => {
      if (child.hasAttribute('data-reveal')) child.style.setProperty('--delay', `${Math.min(i, 6) * 90}ms`);
    });
  });
}

export function initTypography() {
  document.querySelectorAll('h1.hero-title, .page-hero h1, main h2').forEach(splitWords);
  staggerGroups();
}
