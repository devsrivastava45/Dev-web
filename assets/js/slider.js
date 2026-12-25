// Slides: horizontal, swipeable rows of cards with arrows, dots and a live title.
// Markup: [data-slider] > .slider-track (cards are its children), with optional
// [data-slider-prev], [data-slider-next], [data-slider-current], [data-slider-total],
// [data-slider-title] and an empty .slider-dots container. Works without JavaScript
// too: the track still scrolls natively.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n) => String(n).padStart(2, '0');

function setupSlider(root) {
  const track = root.querySelector('.slider-track');
  if (!track) return;
  const prev = root.querySelector('[data-slider-prev]');
  const next = root.querySelector('[data-slider-next]');
  const dotsBox = root.querySelector('.slider-dots');
  const current = root.querySelector('[data-slider-current]');
  const total = root.querySelector('[data-slider-total]');
  const title = root.querySelector('[data-slider-title]');

  const slides = () => Array.from(track.children);
  let activeIndex = 0;
  let frame = 0;

  const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);

  // Index of the slide nearest the left edge of the visible track.
  function indexFromScroll() {
    const list = slides();
    let best = 0;
    let bestDist = Infinity;
    list.forEach((slide, i) => {
      const dist = Math.abs(slide.offsetLeft - track.scrollLeft);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    return best;
  }

  function paint() {
    frame = 0;
    const list = slides();
    const nearest = indexFromScroll();
    // At the far end the last slide is the one being shown, even if it cannot reach the left edge.
    const atEnd = track.scrollLeft >= maxScroll() - 2;
    activeIndex = atEnd ? list.length - 1 : nearest;
    if (current) current.textContent = pad(activeIndex + 1);
    if (total) total.textContent = pad(list.length);
    if (title && list[activeIndex]) {
      const heading = list[activeIndex].querySelector('h3, h4');
      title.textContent = heading ? heading.textContent : '';
    }
    dotsBox?.querySelectorAll('.slider-dot').forEach((dot, i) => {
      dot.setAttribute('aria-current', String(i === activeIndex));
    });
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= maxScroll() - 2;
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };

  function goTo(index) {
    const list = slides();
    const target = list[Math.max(0, Math.min(index, list.length - 1))];
    if (!target) return;
    const left = Math.min(target.offsetLeft - 4, maxScroll());
    track.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function buildDots() {
    if (!dotsBox) return;
    dotsBox.replaceChildren();
    slides().forEach((slide, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot';
      const label = slide.querySelector('h3, h4')?.textContent || `slide ${i + 1}`;
      dot.setAttribute('aria-label', `Show ${label}`);
      dot.addEventListener('click', () => goTo(i));
      dotsBox.append(dot);
    });
  }

  prev?.addEventListener('click', () => goTo(indexFromScroll() - 1));
  next?.addEventListener('click', () => goTo(indexFromScroll() + 1));
  track.addEventListener('scroll', schedule, { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(indexFromScroll() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(indexFromScroll() - 1); }
  });
  window.addEventListener('resize', schedule, { passive: true });

  buildDots();
  paint();
}

export function initSliders() {
  document.querySelectorAll('[data-slider]').forEach(setupSlider);
}
