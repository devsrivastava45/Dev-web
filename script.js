// Dev Srivastava portfolio, v5. Edit the constants and the PROJECTS list below.
(function () {
  'use strict';

  // ---- Edit these ----
  const OFFICIAL_URL = 'https://dsxproduction.netlify.app';
  const UPI_ID = '8368283753@fam';
  const UPI_NAME = 'Dev Srivastava';
  const COFFEE_AMOUNT = '19';
  const COFFEE_NOTE = 'A coffee from me and upward';
  const CONTACT_EMAIL = 'dsxproduction45@gmail.com';
  const GALLERY_COUNT = 10; // photo-01.jpg ... photo-10.jpg in this folder

  // status: 'live' (has url), 'processing' (blurred, no screenshot), 'dev' (in development)
  const PROJECTS = [
    { name: 'DSX Music', category: 'Music web app', status: 'live', url: 'https://dsx-music.netlify.app', shot: 'dsx-music.jpg', desc: 'A music web project by DSX Production, built to be fast and simple to use on any phone.' },
    { name: 'Story Bot', category: 'Storytelling web app', status: 'live', url: 'https://storyrobot.netlify.app', shot: 'story-bot.jpg', desc: 'A storytelling web project that turns ideas into readable, shareable stories.' },
    { name: 'DSX Studio', category: 'Creative web project', status: 'live', url: 'https://dsxstudio.netlify.app', shot: 'dsx-studio.jpg', desc: 'A creative web project showcasing layout, motion and clean visual design.' },
    { name: 'DSX Batamiz AI', category: 'AI web project', status: 'live', url: 'https://dbcbot.netlify.app', shot: 'dsx-batamiz-ai.jpg', desc: 'An AI-themed web project with a guided chat experience.' },
    { name: 'BDS Public School', category: 'School website', status: 'processing', url: '', shot: null, desc: 'A school website with admissions, notices and gallery sections.' },
    { name: 'DSX Open', category: 'Link generator', status: 'dev', url: '', shot: 'dsx-open.jpg', desc: 'A link generator that opens your links outside the Instagram in-app browser, through a redirect page.' },
  ];
  window.PORTFOLIO_PROJECTS = PROJECTS; // read by assistant.js

  const root = document.documentElement;
  const body = document.body;
  root.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel) => document.querySelector(sel);
  const el = (tag, attrs = {}, children = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else n.setAttribute(k, v);
    }
    children.forEach((c) => n.append(c));
    return n;
  };
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  };

  // ---- Loader: shows once per visit, tap to skip ----
  function initLoader() {
    const loader = $('#loader');
    if (!loader) return;
    let seen = false;
    try { seen = sessionStorage.getItem('dev-intro') === '1'; } catch (e) { /* ignore */ }
    if (seen) { loader.remove(); return; }
    try { sessionStorage.setItem('dev-intro', '1'); } catch (e) { /* ignore */ }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      loader.classList.add('is-done');
      setTimeout(() => loader.remove(), 800);
    };
    loader.addEventListener('click', finish, { once: true });
    const started = Date.now();
    const minTime = reduceMotion ? 300 : 1900;
    const ready = () => setTimeout(finish, Math.max(0, minTime - (Date.now() - started)));
    if (document.readyState === 'complete') ready();
    else window.addEventListener('load', ready, { once: true });
    setTimeout(finish, 5000); // safety net
  }

  // ---- Scroll progress bar ----
  function initProgress() {
    const bar = $('#progress');
    if (!bar) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, p)) + ')';
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // ---- Reveal animations with a stagger inside each group ----
  function countUp(node) {
    const target = Number(node.dataset.count);
    if (!Number.isFinite(target) || reduceMotion) { node.textContent = String(target); return; }
    const start = performance.now();
    const dur = 1200;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      node.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function initReveals() {
    const items = document.querySelectorAll('.reveal');
    const groups = new Map();
    items.forEach((n) => {
      const parent = n.parentElement;
      const i = groups.get(parent) || 0;
      n.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms');
      groups.set(parent, i + 1);
    });
    if (!('IntersectionObserver' in window) || reduceMotion) {
      items.forEach((n) => n.classList.add('is-in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add('is-in');
          en.target.querySelectorAll('[data-count]').forEach(countUp);
          if (en.target.matches('[data-count]')) countUp(en.target);
          io.unobserve(en.target);
        });
      }, { threshold: 0.14 });
      items.forEach((n) => io.observe(n));
    }
    // Stat numbers outside a reveal count up too.
    document.querySelectorAll('.stats [data-count]').forEach((n) => { if (!n.closest('.reveal')) countUp(n); });
  }

  // ---- Lightbox ----
  const lb = $('#lightbox');
  const lbImg = $('#lb-img');
  const lbCaption = $('#lb-caption');
  function openLightbox(src, caption) {
    lbImg.src = src;
    lbImg.alt = caption || '';
    lbCaption.textContent = caption || '';
    lb.hidden = false;
    lb.querySelector('.lb-close').focus();
  }
  function closeLightbox() {
    lb.hidden = true;
    lbImg.removeAttribute('src');
  }
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.lb-close')) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) closeLightbox(); });
  function hideOnError(img) { img.addEventListener('error', () => img.setAttribute('data-missing', '')); }

  // ---- Projects ----
  const grid = $('#project-grid');
  if (grid) {
    PROJECTS.forEach((p) => {
      if (p.status === 'processing') {
        grid.append(el('article', { class: 'card project reveal is-processing', 'data-anim': 'zoom' }, [
          el('div', { class: 'project-body' }, [
            el('div', { class: 'meta' }, [el('span', { class: 'tag soon', text: 'In processing' }), el('span', { class: 'tag plain', text: p.category })]),
            el('h3', { text: p.name }),
            el('p', { text: p.desc }),
          ]),
          el('div', { class: 'processing-note', text: 'Coming soon' }),
        ]));
        return;
      }
      const isLive = p.status === 'live';
      const img = el('img', { src: p.shot, alt: p.name + ' screenshot', loading: 'lazy' });
      hideOnError(img);
      const shotBtn = el('button', { class: 'shot', type: 'button', 'aria-label': 'View ' + p.name + ' screenshot larger' }, [
        img,
        el('span', { class: 'shot-empty', text: 'Screenshot coming soon' }),
      ]);
      shotBtn.addEventListener('click', () => openLightbox(p.shot, p.name));

      const actions = el('div', { class: 'project-actions' });
      if (p.url) {
        actions.append(el('a', { class: 'btn btn-primary btn-small', href: p.url, target: '_blank', rel: 'noopener noreferrer', text: 'Open live site \u2192' }));
      } else {
        actions.append(el('span', { class: 'btn btn-small', 'aria-disabled': 'true', text: p.status === 'dev' ? 'Link coming soon' : 'Coming soon' }));
      }
      const viewBtn = el('button', { class: 'btn btn-small', type: 'button', text: 'View screenshot' });
      viewBtn.addEventListener('click', () => openLightbox(p.shot, p.name));
      actions.append(viewBtn);

      grid.append(el('article', { class: 'card project reveal', 'data-anim': isLive ? 'pop' : 'slide-right' }, [
        shotBtn,
        el('div', { class: 'project-body' }, [
          el('div', { class: 'meta' }, [
            el('span', { class: isLive ? 'tag' : 'tag soon', text: isLive ? 'Live' : 'In development' }),
            el('span', { class: 'tag plain', text: p.category }),
          ]),
          el('h3', { text: p.name }),
          el('p', { text: p.desc }),
          actions,
        ]),
      ]));
    });
  }

  // ---- Gallery ----
  const galleryGrid = $('#gallery-grid');
  if (galleryGrid) {
    for (let i = 1; i <= GALLERY_COUNT; i++) {
      const num = String(i).padStart(2, '0');
      const src = 'photo-' + num + '.jpg';
      const img = el('img', { src, alt: 'Photo ' + i, loading: 'lazy' });
      const tile = el('button', { class: 'gallery-tile', type: 'button', 'aria-label': 'Open photo ' + i }, [img]);
      img.addEventListener('error', () => { tile.hidden = true; }); // empty slots disappear
      tile.addEventListener('click', () => openLightbox(src, 'Photo ' + i));
      galleryGrid.append(tile);
    }
  }

  // ---- Page routing: home, #gallery, #ai (Browser AI page) ----
  const homeView = $('#home-view');
  const galleryView = $('#gallery-view');
  const aiView = $('#ai-panel');
  function route() {
    const h = location.hash;
    const onGallery = h === '#gallery';
    const onAi = h === '#ai';
    if (homeView) homeView.hidden = onGallery || onAi;
    if (galleryView) galleryView.hidden = !onGallery;
    if (aiView) aiView.hidden = !onAi;
    body.classList.toggle('on-gallery', onGallery);
    body.classList.toggle('on-ai', onAi);
    if (onGallery || onAi) {
      window.scrollTo(0, 0);
      const first = (onGallery ? galleryView : aiView).querySelector('a, button, input');
      if (first && onGallery) first.focus({ preventScroll: true });
      return;
    }
    // In-page anchors such as #work: show home, then scroll to the section.
    const id = decodeURIComponent(h.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    else if (!id) window.scrollTo({ top: 0, behavior: 'auto' });
  }
  window.addEventListener('hashchange', route);

  // ---- Profile photo: slideshow through the gallery photos, tap to open the gallery ----
  const dpBtn = $('#dp-btn');
  const tapHint = $('#tap-hint');
  const slidesEl = $('#dp-slides');
  if (slidesEl) {
    const slides = [];
    for (let i = 1; i <= GALLERY_COUNT; i++) {
      const img = el('img', { src: 'photo-' + String(i).padStart(2, '0') + '.jpg', alt: '' });
      hideOnError(img);
      slidesEl.append(img);
      slides.push(img);
    }
    let index = -1;
    let timer = null;
    const show = () => {
      const usable = slides.filter((s) => !s.hasAttribute('data-missing'));
      if (!usable.length) return;
      index = (index + 1) % usable.length;
      slides.forEach((s) => s.classList.remove('is-active'));
      usable[index].classList.add('is-active');
    };
    const start = () => { if (!timer && !reduceMotion) timer = setInterval(show, 3400); };
    const stop = () => { clearInterval(timer); timer = null; };
    show();
    start();
    if (dpBtn) {
      dpBtn.addEventListener('mouseenter', stop);
      dpBtn.addEventListener('mouseleave', start);
      dpBtn.addEventListener('focus', stop);
      dpBtn.addEventListener('blur', start);
      dpBtn.addEventListener('click', () => { location.hash = '#gallery'; });
    }
  }
  // "Tap to view gallery" shows for 5 seconds on every visit, then leaves.
  if (tapHint) {
    setTimeout(() => {
      tapHint.classList.add('is-leaving');
      setTimeout(() => tapHint.remove(), 600);
    }, 5000);
  }

  // ---- Support: opens the UPI app with the amount filled in ----
  const coffee = $('#coffee-btn');
  if (coffee) {
    const params = ['pa=' + UPI_ID, 'pn=' + encodeURIComponent(UPI_NAME), 'am=' + COFFEE_AMOUNT, 'cu=INR', 'tn=' + encodeURIComponent(COFFEE_NOTE)];
    coffee.setAttribute('href', 'upi://pay?' + params.join('&'));
  }
  const copyBtn = $('#copy-upi');
  const copyStatus = $('#copy-status');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(UPI_ID); ok = true; } catch (e) {
        const ta = el('textarea', { style: 'position:fixed;opacity:0' });
        ta.value = UPI_ID; document.body.append(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        ta.remove();
      }
      if (copyStatus) copyStatus.textContent = ok ? 'UPI ID copied.' : 'Copy failed. Select the UPI ID and copy it manually.';
    });
  }

  // ---- Hiring form: opens the email app with the application filled in ----
  const form = $('#apply');
  if (form) {
    const roleSelect = $('#role-select');
    document.querySelectorAll('[data-role]').forEach((a) => {
      a.addEventListener('click', () => { if (roleSelect) roleSelect.value = a.dataset.role; });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('#form-error');
      const data = Object.fromEntries(new FormData(form).entries());
      const name = (data.name || '').trim();
      const email = (data.email || '').trim();
      if (!name || !email) { err.textContent = 'Please enter your name and email.'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please enter a valid email address.'; return; }
      err.textContent = '';
      const subject = 'Part-time application: ' + data.role + ' (' + name + ')';
      const bodyText = ['Name: ' + name, 'Email: ' + email, 'Role: ' + data.role, 'Portfolio / GitHub: ' + (data.portfolio || 'Not provided'), '', (data.message || '').trim()].join('\n');
      location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(bodyText);
    });
  }

  // ---- Mobile menu ----
  const toggle = document.querySelector('.nav-toggle');
  const nav = $('#nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // ---- Gentle 3D tilt on cards (mouse only) ----
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
    document.querySelectorAll('.card, .official, .browser-ai-copy').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(900px) rotateX(' + (-y * 4) + 'deg) rotateY(' + (x * 4) + 'deg) translateY(-4px)';
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  // ---- Start ----
  initLoader();
  initProgress();
  initReveals();
  route();
})();
