// Single entry point loaded by every page (type="module").
// Order matters: content is rendered first so the reveal and counter
// observers pick up the new elements inside initPage().

import { CONFIG, whatsappLink } from './config.js';
import { buildGmailComposeUrl, buildUpiUri } from './lib/validate.js';
import { initPage } from './main.js';
import {
  renderServices,
  renderProjects,
  renderPricing,
  renderStats,
  renderTestimonials,
  renderFooterSocials,
  renderProcess,
  renderFaq,
  renderSupportProjects,
} from './render.js';
import { initContactForm, initApplicationForm } from './forms.js';
import { initSupport } from './support.js';
import { initAssistant } from './assistant.js';
import { initSliders } from './slider.js';
import { initDock } from './dock.js';
import { initTypography } from './typography.js';
import { initCinematic } from './cinematic.js';
import { initFeatures } from './features.js';
import { initI18n } from './i18n.js';
import { initIntro } from './intro.js';

// Resolve "brand.heroHeading" style paths against CONFIG.
function valueAt(path) {
  return path.split('.').reduce((obj, key) => (obj == null ? undefined : obj[key]), CONFIG);
}

// Any element with data-config="path" gets its text from CONFIG (no HTML injection).
function bindConfigText() {
  document.querySelectorAll('[data-config]').forEach((node) => {
    const value = valueAt(node.dataset.config);
    if (typeof value === 'string') node.textContent = value;
  });
}

// Contact links: built from CONFIG so there is one place to edit them.
function bindLinks() {
  const c = CONFIG.contact;
  const set = (sel, fn) => document.querySelectorAll(sel).forEach(fn);

  set('[data-link="whatsapp"]', (a) => {
    a.setAttribute('href', whatsappLink());
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');
  });
  set('[data-link="email"]', (a) => {
    a.setAttribute('href', buildGmailComposeUrl({
      to: c.email,
      subject: 'Project enquiry from DSX Production website',
      body: 'Hello Dev,\n\nI visited the DSX Production website and would like to discuss:\n\n',
    }));
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');
  });
  set('[data-link="ig-pro"]', (a) => {
    a.setAttribute('href', c.instagramProUrl);
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');
  });
  set('[data-link="ig-personal"]', (a) => {
    a.setAttribute('href', c.instagramPersonalUrl);
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');
  });
  // Support section (home page): buy me a coffee opens the UPI app with the amount filled in.
  set('[data-link="coffee"]', (a) => {
    a.setAttribute('href', buildUpiUri({
      upiId: CONFIG.support.upiId,
      payeeName: CONFIG.support.payeeName,
      currency: CONFIG.support.currency,
      amount: CONFIG.support.coffeeAmount,
      note: CONFIG.support.coffeeNote,
    }));
  });
  set('[data-text="email"]', (n) => { n.textContent = c.email; });
  set('[data-text="whatsapp"]', (n) => { n.textContent = `+${c.whatsappNumber}`; });
  set('[data-text="ig-pro"]', (n) => { n.textContent = c.instagramProHandle; });
  set('[data-text="ig-personal"]', (n) => { n.textContent = c.instagramPersonalHandle; });
}

// Service select on the contact page, built from CONFIG.services.
function populateServiceSelect() {
  const select = document.getElementById('contact-service');
  if (!select) return;
  for (const s of CONFIG.services) {
    const opt = document.createElement('option');
    opt.value = s.key;
    opt.textContent = s.name;
    select.append(opt);
  }
  const other = document.createElement('option');
  other.value = 'other';
  other.textContent = 'Other / not sure yet';
  select.append(other);
}

function renderAll() {
  renderServices(document.getElementById('home-services'), { limit: 4 });
  renderServices(document.getElementById('services-grid'));
  renderProjects(document.getElementById('home-projects'), { limit: 4 });
  renderProjects(document.getElementById('projects-grid'));
  renderPricing(document.getElementById('pricing-grid'));
  renderStats(document.getElementById('stats'));
  renderTestimonials(document.getElementById('testimonials'));
  renderFooterSocials(document.getElementById('footer-socials'));
  renderProcess(document.getElementById('process'));
  renderFaq(document.getElementById('faq'));
  renderSupportProjects(document.getElementById('support-projects'));

  const note = document.getElementById('pricing-note');
  if (note) note.textContent = CONFIG.pricing.eligibilityNote;
}

function start() {
  // Language and loader first: text direction must be set before typography splits headings.
  initI18n();
  initIntro();
  bindConfigText();
  bindLinks();
  populateServiceSelect();
  renderAll();
  initTypography();
  initCinematic(); // scroll progress, pointer light, tilt and magnetic buttons
  initSliders(); // after cards are rendered, before reveal observers
  initPage(); // header, menu, reveal, counters, cursor, transitions, year
  initAssistant();
  initContactForm();
  initApplicationForm();
  initSupport();
  initDock();
  initFeatures(); // project filters, copy email, back to top
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
