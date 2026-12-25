// Builds service, project, pricing, stats and testimonial sections from CONFIG.
// Everything is created with DOM methods and textContent, never innerHTML with
// user-editable text. Icons are fixed SVG strings defined in this file.

import { CONFIG } from './config.js';

const ICONS = {
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h10.2a1 1 0 0 0 1-.8L22 7H6"/>',
  rocket: '<path d="M5 15c-1.5 1.2-2 4-2 4s2.8-.5 4-2c.8-1 .8-2.4 0-3.2S5.8 14.2 5 15z"/><path d="M12 15l-3-3c1-3.5 4-7.5 9-10 .2 5-2.6 8.2-6 9.6z"/><circle cx="15" cy="9" r="1.5"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  cube: '<path d="M12 2l9 5v10l-9 5-9-5V7l9-5z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8"/>',
  coffee: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M7 3v2M11 3v2"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 4l-4 16"/>',
};

// Owner photos: uploads/<kind>/<name>.<ext>. The first extension that loads is used;
// if none exists the image is removed and the built-in artwork stays in place.
const IMAGE_EXTS = ['webp', 'jpg', 'jpeg', 'png'];

function uploadedImage(base, { alt = '', className = '' } = {}) {
  if (!base) return null;
  const img = el('img', { class: className, alt, loading: 'lazy', decoding: 'async' });
  let next = 0;
  const tryNext = () => {
    if (next >= IMAGE_EXTS.length) {
      img.remove();
      return;
    }
    img.src = `assets/img/${base}.${IMAGE_EXTS[next]}`;
    next += 1;
  };
  img.addEventListener('error', tryNext);
  tryNext();
  return img;
}

export function icon(name) {
  const body = ICONS[name] || ICONS.spark;
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of [].concat(children)) {
    if (child === null || child === undefined) continue;
    node.append(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function iconNode(name) {
  const wrap = el('div', { class: 'icon-badge' });
  wrap.innerHTML = icon(name); // static SVG from ICONS only
  return wrap;
}

function quoteHref(serviceKey) {
  return `contact.html?service=${encodeURIComponent(serviceKey)}#enquiry`;
}

export function renderServices(container, { limit = Infinity } = {}) {
  if (!container) return;
  const list = CONFIG.services.slice(0, limit);
  for (const s of list) {
    const card = el('article', { class: 'glass card card-hover service-card', 'data-reveal': true, 'aria-labelledby': `svc-${s.key}` }, [
      iconNode(s.icon),
      el('h3', { id: `svc-${s.key}`, text: s.name }),
      el('p', { text: s.summary }),
      el('ul', { class: 'features-list' }, s.features.map((f) => el('li', { text: f }))),
      el('div', { class: 'card-actions' }, [
        el('a', { class: 'btn btn-ghost btn-sm', href: quoteHref(s.key), text: 'Get a Quote' }),
      ]),
    ]);
    const photo = uploadedImage(s.image, { className: 'service-photo' });
    if (photo) card.prepend(el('div', { class: 'service-media' }, [photo]));
    container.append(card);
  }
}

function projectCard(p) {
  const isLive = p.status === 'live';
  const thumb = el('div', { class: 'project-thumb' }, [
    el('img', { src: `assets/img/${p.thumb}`, alt: '', width: '640', height: '400', loading: 'lazy', decoding: 'async' }),
  ]);

  if (!isLive) {
    // Blurred teaser: no details, no fake demo.
    return el('article', { class: 'glass card-hover dev-card project-card', 'data-reveal': true, dataset: { kind: p.kind || '' }, 'aria-label': 'DSX APK Builder - in development' }, [
      el('div', { class: 'project-thumb' }, [
        el('img', { src: `assets/img/${p.thumb}`, alt: '', width: '640', height: '400', loading: 'lazy', decoding: 'async' }),
        el('div', { class: 'dev-overlay' }, [
          el('span', { class: 'dev-badge', text: 'IN DEVELOPMENT' }),
          el('h4', { text: 'INTERESTING THINGS ARE YET TO COME...' }),
          el('span', { class: 'stay', text: 'STAY TUNED' }),
        ]),
      ]),
      el('div', { class: 'project-body' }, [
        el('div', { class: 'project-category', text: p.category }),
        el('h3', { text: p.name }),
        el('p', { class: 'dev-note', text: 'Details will be shared when the project is ready.' }),
        el('div', { class: 'project-tech' }, [el('span', { class: 'tag tag-magenta', text: 'In development' })]),
      ]),
    ]);
  }

  const photo = uploadedImage(p.image, { className: 'project-photo' });
  if (photo) thumb.append(photo);

  return el('article', { class: 'glass card-hover project-card', 'data-reveal': true, dataset: { kind: p.kind || '' } }, [
    thumb,
    el('div', { class: 'project-body' }, [
      el('div', { class: 'project-category', text: p.category }),
      el('h3', { text: p.name }),
      el('p', { text: p.description }),
      el('div', { class: 'project-tech' }, p.tech.map((t) => el('span', { class: 'tag', text: t }))),
      el('a', {
        class: 'btn btn-sm',
        href: p.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        text: 'Live Demo',
        'aria-label': `Live demo of ${p.name} (opens in a new tab)`,
      }),
    ]),
  ]);
}

export function renderProcess(container) {
  if (!container) return;
  for (const step of CONFIG.process) {
    container.append(el('li', { class: 'process-step', 'data-reveal': true }, [
      el('span', { class: 'process-num', text: step.step }),
      el('h3', { text: step.title }),
      el('p', { text: step.text }),
    ]));
  }
}

export function renderFaq(container) {
  if (!container) return;
  for (const item of CONFIG.faq) {
    container.append(el('details', { class: 'faq-item', 'data-reveal': true }, [
      el('summary', { text: item.q }),
      el('p', { text: item.a }),
    ]));
  }
}

export function renderSupportProjects(container) {
  if (!container) return;
  for (const p of CONFIG.projects.filter((x) => x.status === 'live')) {
    container.append(el('a', {
      class: 'project-chip',
      href: p.url,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': `${p.name}, live demo (opens in a new tab)`,
    }, [el('span', { text: p.name }), el('span', { class: 'chip-arrow', 'aria-hidden': 'true', text: '↗' })]));
  }
  container.append(el('a', { class: 'project-chip project-chip-all', href: 'projects.html' }, [el('span', { text: 'All projects' })]));
}

export function renderProjects(container, { limit = Infinity } = {}) {
  if (!container) return;
  for (const p of CONFIG.projects.slice(0, limit)) container.append(projectCard(p));
}

export function renderPricing(container) {
  if (!container) return;
  for (const p of CONFIG.pricing.packages) {
    const card = el('article', { class: `glass card-hover price-card${p.featured ? ' featured' : ''}`, 'data-reveal': true, 'aria-labelledby': `pkg-${p.key}` }, [
      el('h3', { id: `pkg-${p.key}`, text: p.name }),
      el('p', { text: p.description }),
      el('div', { class: 'price', text: p.priceLabel }),
      el('div', { class: 'price-note', text: p.priceNote }),
      el('h4', { text: 'Includes' }),
      el('ul', { class: 'features-list' }, p.features.map((f) => el('li', { text: f }))),
      el('h4', { text: 'Limitations' }),
      el('ul', { class: 'features-list limitations' }, p.limitations.map((f) => el('li', { text: f }))),
      el('a', { class: `btn${p.featured ? ' btn-magenta' : ''}`, href: `contact.html?package=${encodeURIComponent(p.key)}#enquiry`, text: 'Get Started' }),
    ]);
    container.append(card);
  }
}

export function renderStats(container) {
  if (!container) return;
  const liveCount = CONFIG.projects.filter((p) => p.status === 'live').length;
  const devCount = CONFIG.projects.filter((p) => p.status === 'development').length;
  const items = [
    { value: CONFIG.services.length, label: 'Service categories' },
    { value: liveCount, label: 'Live project demos' },
    { value: devCount, label: 'Project in development' },
    { value: 4, label: 'Core languages: HTML, CSS, JavaScript, Python' },
  ];
  for (const it of items) {
    container.append(el('div', { class: 'glass stat', 'data-reveal': true }, [
      el('div', { class: 'stat-value', 'data-count-to': it.value, text: '0' }),
      el('div', { class: 'stat-label', text: it.label }),
    ]));
  }
}

export function renderTestimonials(container) {
  if (!container) return;
  if (!CONFIG.testimonials.enabled) {
    container.append(el('div', { class: 'glass card', 'data-reveal': true }, [
      el('h3', { text: 'Client testimonials' }),
      el('p', { text: 'Testimonials will appear here once they are approved for publication.' }),
      el('div', { class: 'placeholder-note', text: 'PLACEHOLDER: add real, permitted client quotes in assets/js/config.js and set testimonials.enabled to true.' }),
    ]));
    return;
  }
  for (const t of CONFIG.testimonials.items) {
    container.append(el('figure', { class: 'glass card', 'data-reveal': true }, [
      el('blockquote', { class: 'quote', text: t.quote }),
      el('figcaption', {}, [el('strong', { text: t.author }), el('br'), el('span', { text: t.role })]),
    ]));
  }
}

export function renderFooterSocials(container) {
  if (!container) return;
  const c = CONFIG.contact;
  container.append(
    el('a', { href: c.instagramProUrl, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Professional Instagram ${c.instagramProHandle} (new tab)` }, [
      el('span', { text: `Instagram ${c.instagramProHandle}` }),
    ]),
    el('a', { href: c.instagramPersonalUrl, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Personal Instagram ${c.instagramPersonalHandle} (new tab)` }, [
      el('span', { text: `Personal ${c.instagramPersonalHandle}` }),
    ]),
  );
}
