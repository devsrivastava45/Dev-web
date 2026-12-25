// Floating quick buttons (DSX AI face and Instagram). Each button can be dragged
// to any spot on screen, with mouse, pen or touch. Its position is remembered in
// this browser only (a per-viewer convenience, never sent anywhere). A short tap
// still works as a normal click; a drag never opens the link or the chat.
// Keyboard users can nudge a focused button with the arrow keys.

const KEY = 'dsx-dock-offsets-v1';
const DRAG_THRESHOLD = 6; // px before a press counts as a drag
const EDGE = 8; // keep at least this many px from the screen edge
const NUDGE = 12; // px per arrow-key press

function readOffsets() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {}; // storage blocked or unavailable: the default position is used
  }
}

function writeOffsets(offsets) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(offsets));
  } catch {
    // storage blocked: positions simply are not remembered
  }
}

// Moves the element by (dx, dy) relative to its default place, but never off screen.
function place(el, x, y) {
  const r = el.getBoundingClientRect();
  const base = { left: r.left - (el._dx || 0), top: r.top - (el._dy || 0) };
  const maxX = window.innerWidth - EDGE - (base.left + r.width);
  const minX = EDGE - base.left;
  const maxY = window.innerHeight - EDGE - (base.top + r.height);
  const minY = EDGE - base.top;
  el._dx = Math.min(Math.max(x, minX), maxX);
  el._dy = Math.min(Math.max(y, minY), maxY);
  el.style.setProperty('--dx', `${el._dx}px`);
  el.style.setProperty('--dy', `${el._dy}px`);
}

export function initDock() {
  const buttons = Array.from(document.querySelectorAll('.dock [data-drag]'));
  if (!buttons.length) return;
  const saved = readOffsets();

  const save = () => {
    const out = {};
    for (const el of buttons) out[el.dataset.drag] = { x: el._dx || 0, y: el._dy || 0 };
    writeOffsets(out);
  };

  for (const el of buttons) {
    el._dx = 0;
    el._dy = 0;
    let press = null;
    let suppressClick = false;

    // While a press is held, follow the pointer on the window so a quick
    // flick that leaves the small button does not lose the drag.
    const move = (e) => {
      if (!press) return;
      const dx = e.clientX - press.x;
      const dy = e.clientY - press.y;
      if (!press.dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      press.dragging = true;
      el.classList.add('is-dragging');
      place(el, press.startX + dx, press.startY + dy);
    };

    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      if (!press) return;
      if (press.dragging) {
        suppressClick = true;
        save();
      }
      press = null;
      el.classList.remove('is-dragging');
    };

    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      press = { x: e.clientX, y: e.clientY, startX: el._dx, startY: el._dy, dragging: false };
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    });

    // A drag must not also count as a tap: swallow the click that follows it.
    el.addEventListener('click', (e) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);

    el.addEventListener('keydown', (e) => {
      const steps = { ArrowLeft: [-NUDGE, 0], ArrowRight: [NUDGE, 0], ArrowUp: [0, -NUDGE], ArrowDown: [0, NUDGE] };
      const step = steps[e.key];
      if (!step) return;
      e.preventDefault();
      place(el, el._dx + step[0], el._dy + step[1]);
      save();
    });
  }

  // Restore saved positions now that every button has its starting state.
  for (const el of buttons) {
    const o = saved[el.dataset.drag];
    place(el, o && Number.isFinite(o.x) ? o.x : 0, o && Number.isFinite(o.y) ? o.y : 0);
  }

  // Keep buttons on screen when the window or phone rotates.
  window.addEventListener('resize', () => {
    for (const el of buttons) place(el, el._dx, el._dy);
  }, { passive: true });
}
