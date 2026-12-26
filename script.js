// Dev Srivastava portfolio. Edit the PROJECTS list and the constants below.
(function () {
  'use strict';

  // ---- Edit these ----
  const UPI_ID = '8368283753@fam';
  const UPI_NAME = 'Dev Srivastava';
  const COFFEE_AMOUNT = '19';
  const COFFEE_NOTE = 'A coffee from me and upward';
  const CONTACT_EMAIL = 'dsxproduction45@gmail.com';
  const GALLERY_COUNT = 10; // photo-01.jpg ... photo-10.jpg (in this folder)

  // url: live site. Leave '' to show "Link coming soon". shot: screenshot file in this folder.
  const PROJECTS = [
    { name: 'DSX Music', category: 'Music web app', status: 'live', url: 'https://dsx-music.netlify.app', shot: 'dsx-music.jpg', desc: 'A music web project by DSX Production, built to be fast and simple to use on any phone.' },
    { name: 'Story Bot', category: 'Storytelling web app', status: 'live', url: 'https://storyrobot.netlify.app', shot: 'story-bot.jpg', desc: 'A storytelling web project that turns ideas into readable, shareable stories.' },
    { name: 'DSX Studio', category: 'Creative web project', status: 'live', url: 'https://dsxstudio.netlify.app', shot: 'dsx-studio.jpg', desc: 'A creative web project showcasing layout, motion and clean visual design.' },
    { name: 'DSX Batamiz AI', category: 'AI web project', status: 'live', url: 'https://dbcbot.netlify.app', shot: 'dsx-batamiz-ai.jpg', desc: 'An AI-themed web project with a guided chat experience.' },
    { name: 'BDS Public School', category: 'School website', status: 'processing', url: '', shot: null, desc: 'A school website with admissions, notices and gallery sections.' },
    { name: 'DSX Open', category: 'Link generator', status: 'dev', url: '', shot: 'dsx-open.jpg', desc: 'A link generator that opens your links outside the Instagram in-app browser, through a redirect page.' },
  ];

  window.PORTFOLIO_PROJECTS = PROJECTS; // shared with assistant.js

  const root = document.documentElement;
  root.classList.add('js');

  // ---- Helpers ----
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
  const safely = (fn) => { try { return fn(); } catch (e) { return undefined; } };

  // ---- Stats ----
  const liveCount = PROJECTS.filter((p) => p.status === 'live').length;
  const statLive = $('#stat-live');
  if (statLive) statLive.textContent = String(liveCount);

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

  // Hide an image that failed to load, so the placeholder text shows instead.
  function hideOnError(img) {
    img.addEventListener('error', () => img.setAttribute('data-missing', ''));
  }

  // ---- Projects ----
  const grid = $('#project-grid');
  if (grid) {
    PROJECTS.forEach((p) => {
      if (p.status === 'processing') {
        // No screenshot or link while the project is in processing: blurred card with a note.
        grid.append(el('article', { class: 'card project reveal is-processing' }, [
          el('div', { class: 'project-body' }, [
            el('div', { class: 'meta' }, [el('span', { class: 'tag soon', text: 'In processing' })]),
            el('h3', { text: p.name }),
            el('p', { text: p.desc }),
          ]),
          el('div', { class: 'processing-note', text: 'Coming soon' }),
        ]));
        return;
      }
      const tagClass = p.status === 'live' ? 'tag' : 'tag soon';
      const tagText = p.status === 'live' ? 'Live' : p.status === 'soon' ? 'Coming soon' : 'In development';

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
        actions.append(el('span', { class: 'btn btn-small', 'aria-disabled': 'true', text: p.status === 'dev' ? 'Coming soon' : 'Link coming soon' }));
      }
      const viewBtn = el('button', { class: 'btn btn-small', type: 'button', text: 'View screenshot' });
      viewBtn.addEventListener('click', () => openLightbox(p.shot, p.name));
      actions.append(viewBtn);

      const card = el('article', { class: 'card project reveal' }, [
        shotBtn,
        el('div', { class: 'project-body' }, [
          el('div', { class: 'meta' }, [el('span', { class: tagClass, text: tagText }), el('span', { class: 'tag', text: p.category, style: 'background:none;border-color:var(--line);color:var(--muted)' })]),
          el('h3', { text: p.name }),
          el('p', { text: p.desc }),
          actions,
        ]),
      ]);
      grid.append(card);
    });
  }

  // ---- Gallery page ----
  const galleryView = $('#gallery-view');
  const homeView = $('#home-view');
  const galleryGrid = $('#gallery-grid');
  if (galleryGrid) {
    for (let i = 1; i <= GALLERY_COUNT; i++) {
      const num = String(i).padStart(2, '0');
      const src = 'photo-' + num + '.jpg';
      const img = el('img', { src, alt: 'Photo ' + i, loading: 'lazy' });
      const tile = el('button', { class: 'gallery-tile', type: 'button', 'aria-label': 'Open photo ' + i }, [img]);
      // Empty slots disappear, so the gallery only shows photos that exist.
      img.addEventListener('error', () => { tile.hidden = true; });
      tile.addEventListener('click', () => openLightbox(src, 'Photo ' + i));
      galleryGrid.append(tile);
    }
  }

  function route() {
    const onGallery = location.hash === '#gallery';
    if (galleryView) galleryView.hidden = !onGallery;
    if (homeView) homeView.hidden = onGallery;
    document.body.classList.toggle('on-gallery', onGallery);
    if (onGallery) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      const back = galleryView.querySelector('[data-back]');
      if (back) back.focus({ preventScroll: true });
    }
  }
  window.addEventListener('hashchange', route);

  // Profile photo opens the gallery as its own page.
  const dpBtn = $('#dp-btn');
  const tapHint = $('#tap-hint');
  if (dpBtn) {
    dpBtn.addEventListener('click', () => { location.hash = '#gallery'; });
    // The "Tap to view gallery" hint shows for 5 seconds on every visit, then leaves.
    if (tapHint) {
      setTimeout(() => {
        tapHint.classList.add('is-leaving');
        setTimeout(() => tapHint.remove(), 600);
      }, 5000);
    }
  }
  // Profile photo: slowly rotates through photo-01.jpg to photo-10.jpg.
  // Missing photos are skipped; with no photos the "DS" monogram stays.
  const slidesEl = $('#dp-slides');
  if (slidesEl) {
    const slides = [];
    for (let i = 1; i <= GALLERY_COUNT; i++) {
      const img = el('img', { src: 'photo-' + String(i).padStart(2, '0') + '.jpg', alt: '' });
      hideOnError(img);
      slidesEl.append(img);
      slides.push(img);
    }
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let index = -1;
    let timer = null;
    const show = () => {
      const usable = slides.filter((s) => !s.hasAttribute('data-missing'));
      if (!usable.length) return;
      index = (index + 1) % usable.length;
      slides.forEach((s) => s.classList.remove('is-active'));
      usable[index].classList.add('is-active');
    };
    const start = () => { if (!timer && !reduce) timer = setInterval(show, 3400); };
    const stop = () => { clearInterval(timer); timer = null; };
    show();
    start();
    const host = $('#dp-btn');
    if (host) {
      host.addEventListener('mouseenter', stop);
      host.addEventListener('mouseleave', start);
      host.addEventListener('focus', stop);
      host.addEventListener('blur', start);
    }
  }
  route();

  // ---- Support: opens UPI app with the amount filled in ----
  const coffee = $('#coffee-btn');
  if (coffee) {
    const params = [
      'pa=' + UPI_ID,
      'pn=' + encodeURIComponent(UPI_NAME),
      'am=' + COFFEE_AMOUNT,
      'cu=INR',
      'tn=' + encodeURIComponent(COFFEE_NOTE),
    ];
    coffee.setAttribute('href', 'upi://pay?' + params.join('&'));
  }
  const copyBtn = $('#copy-upi');
  const copyStatus = $('#copy-status');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = UPI_ID;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
        const ta = el('textarea', { style: 'position:fixed;opacity:0' });
        ta.value = text; document.body.append(ta); ta.select();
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
      const body = [
        'Name: ' + name,
        'Email: ' + email,
        'Role: ' + data.role,
        'Portfolio / GitHub: ' + (data.portfolio || 'Not provided'),
        '',
        (data.message || '').trim(),
      ].join('\n');
      location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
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

  // ---- Reveal on scroll ----
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    reveals.forEach((n) => io.observe(n));
  } else {
    reveals.forEach((n) => n.classList.add('is-in'));
  }
})();
