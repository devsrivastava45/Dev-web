// Opening loader: shows the DSX lockup once per browser session.
// Click or tap anywhere to skip. Without JavaScript the loader is hidden by CSS.
export function initIntro() {
  const el = document.getElementById('intro');
  if (!el) return;
  let seen = false;
  try { seen = sessionStorage.getItem('dsx-intro') === '1'; } catch { /* ignore */ }
  if (seen) { el.remove(); return; }
  try { sessionStorage.setItem('dsx-intro', '1'); } catch { /* ignore */ }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    el.classList.add('is-done');
    setTimeout(() => el.remove(), 700);
  };
  el.addEventListener('click', finish, { once: true });
  setTimeout(finish, reduce ? 400 : 1700);
}
