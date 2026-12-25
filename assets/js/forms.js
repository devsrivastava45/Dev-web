// Contact form and collaboration application.
// - Contact form: opens a pre-filled Gmail draft to the DSX Gmail address.
//   The visitor presses Send in their own Gmail. The site cannot confirm it was sent.
// - Collaboration application: POSTs to the form service (Formspree) endpoint.
//   Success is shown only when the service answers HTTP 200.
// Rules enforced here: validation, honeypot, duplicate-submission guard,
// no application data written to localStorage.

import { CONFIG, isApplicationFormConfigured } from './config.js';
import { submitApplication } from './lib/form-submit.js';
import {
  buildApplicationSummary,
  buildEnquirySummary,
  buildGmailComposeUrl,
  createSubmitGuard,
  validateApplication,
  sanitizeText,
  isValidEmail,
  LIMITS,
} from './lib/validate.js';

const NOT_CONFIGURED =
  'Applications are not connected to the form service yet. Please use the Email fallback link below to write to DSX Production through your own Gmail.';

const GMAIL_NOTE =
  'Gmail has opened with your message filled in. Press Send in Gmail to deliver it. This page cannot confirm whether it was sent.';

function setStatus(node, kind, message) {
  if (!node) return;
  node.className = `form-status is-visible is-${kind}`;
  node.textContent = message;
  node.setAttribute('role', kind === 'error' ? 'alert' : 'status');
}

function clearStatus(node) {
  if (!node) return;
  node.className = 'form-status';
  node.textContent = '';
}

function setFieldError(form, name, message) {
  const field = form.querySelector(`[name="${name}"]`);
  const wrap = field?.closest('.field');
  const errorNode = wrap?.querySelector('.error');
  if (field) field.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (wrap) wrap.classList.toggle('has-error', Boolean(message));
  if (errorNode) errorNode.textContent = message || '';
}

function readForm(form) {
  const data = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    data[el.name] = el.type === 'checkbox' ? el.checked : el.value;
  }
  return data;
}

function setBusy(button, busy, label) {
  button.disabled = busy;
  button.setAttribute('aria-busy', String(busy));
  button.replaceChildren();
  if (busy) {
    const s = document.createElement('span');
    s.className = 'spinner';
    s.setAttribute('aria-hidden', 'true');
    button.append(s, document.createTextNode(' Sending...'));
  } else {
    button.textContent = label;
  }
}

function guardMessage(gate) {
  if (gate.reason === 'busy') return 'A message is already being sent. Please wait.';
  const secs = Math.ceil((gate.waitMs || 0) / 1000);
  return `You just sent a message. Please wait ${secs} seconds before sending another.`;
}

function openGmail(url) {
  window.open(url, '_blank', 'noopener,noreferrer');
}

// ---------- Contact form (sends automatically; Gmail draft as fallback) ----------

const CONTACT_SENT =
  'Thank you. Your enquiry was sent to DSX Production. Dev will reply to the email address you provided.';

export function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('contact-status');
  const submit = form.querySelector('button[type="submit"]');
  const label = submit.textContent;
  const fallbackLink = document.getElementById('contact-gmail-fallback');
  const guard = createSubmitGuard({ cooldownMs: CONFIG.delivery.cooldownMs });

  // Prefill from links such as contact.html?service=business or ?package=starter
  const params = new URLSearchParams(window.location.search);
  const serviceKey = params.get('service');
  const pkgKey = params.get('package');
  const select = form.querySelector('#contact-service');
  const message = form.querySelector('#contact-message');
  if (select) {
    if (serviceKey && CONFIG.services.some((s) => s.key === serviceKey)) {
      select.value = serviceKey;
      const svc = CONFIG.services.find((s) => s.key === serviceKey);
      if (message && !message.value) {
        message.value = `Hello, I would like a quote for: ${svc.name}.\n\nDetails about my project:\n`;
      }
    } else if (pkgKey && CONFIG.pricing.packages.some((p) => p.key === pkgKey)) {
      const pkg = CONFIG.pricing.packages.find((p) => p.key === pkgKey);
      select.value = 'other';
      if (message && !message.value) {
        message.value = `Hello, I am interested in the ${pkg.name} package.\n\nDetails about my project:\n`;
      }
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearStatus(status);
    if (fallbackLink) fallbackLink.hidden = true;
    const raw = readForm(form);
    const result = validateContact(raw);
    form.querySelectorAll('[name]').forEach((f) => setFieldError(form, f.name, ''));
    if (result.bot) {
      setStatus(status, 'success', CONTACT_SENT); // silent for bots
      return;
    }
    if (!result.ok) {
      for (const [k, msg] of Object.entries(result.errors)) setFieldError(form, k, msg);
      setStatus(status, 'error', 'Please correct the highlighted fields.');
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const v = result.values;
    const serviceName = v.service === 'other' ? 'Other / not sure' : (CONFIG.services.find((s) => s.key === v.service)?.name || v.service);
    const summary = buildEnquirySummary('Contact form', {
      Name: v.name,
      'Reply email': v.email,
      'Phone or WhatsApp': v.phone || 'Not given',
      'Service of interest': serviceName,
      Message: v.message,
    });
    const gmailUrl = buildGmailComposeUrl({
      to: CONFIG.delivery.recipient,
      subject: `DSX Production enquiry: ${serviceName}`,
      body: summary,
    });

    // No form service connected: offer the Gmail draft instead of pretending to send.
    if (!isApplicationFormConfigured()) {
      openGmail(gmailUrl);
      setStatus(status, 'info', GMAIL_NOTE);
      return;
    }
    const gate = guard.begin();
    if (!gate.ok) {
      setStatus(status, 'info', guardMessage(gate));
      return;
    }

    setBusy(submit, true, label);
    setStatus(status, 'info', 'Sending your enquiry...');
    const res = await submitApplication({
      endpoint: CONFIG.delivery.applicationEndpoint,
      timeoutMs: CONFIG.delivery.requestTimeoutMs,
      fields: {
        _subject: `DSX Production enquiry: ${serviceName}`,
        _replyto: v.email,
        name: v.name,
        email: v.email,
        phone: v.phone || 'Not given',
        service: serviceName,
        message: v.message,
        summary,
      },
    });
    guard.finish(res.ok);
    setBusy(submit, false, label);
    if (res.ok) {
      setStatus(status, 'success', CONTACT_SENT);
      form.reset();
    } else {
      setStatus(status, 'error', `Your enquiry was not sent. ${res.message} You can send it with Gmail instead.`);
      if (fallbackLink) {
        fallbackLink.href = gmailUrl;
        fallbackLink.target = '_blank';
        fallbackLink.rel = 'noopener noreferrer';
        fallbackLink.hidden = false;
      }
    }
  });
}

// Shared checks for the contact form (name, email, service, message, consent).
function validateContact(raw) {
  const errors = {};
  const v = {
    name: sanitizeText(raw.name, LIMITS.name),
    email: sanitizeText(raw.email, LIMITS.email),
    phone: sanitizeText(raw.phone, 20),
    service: sanitizeText(raw.service, 60),
    message: sanitizeText(raw.message, LIMITS.message),
    consent: raw.consent === true,
  };
  const bot = sanitizeText(raw.website, 100).length > 0;
  if (v.name.length < 2) errors.name = 'Please enter your name.';
  if (v.phone && !/^\+?[0-9 ()-]{7,20}$/.test(v.phone)) errors.phone = 'Enter a phone number with 7 to 20 digits, or leave it empty.';
  if (!isValidEmail(v.email)) errors.email = 'Enter a valid email address.';
  if (!(v.service === 'other' || CONFIG.services.some((s) => s.key === v.service))) errors.service = 'Choose a service.';
  if (v.message.length < 10) errors.message = 'Please write at least 10 characters.';
  if (!v.consent) errors.consent = 'Please agree to the privacy notice to continue.';
  return { ok: Object.keys(errors).length === 0 && !bot, values: v, errors, bot };
}

// ---------- Collaboration application (form service) ----------

export function initApplicationForm() {
  const form = document.getElementById('application-form');
  if (!form) return;
  const status = document.getElementById('application-status');
  const submit = form.querySelector('button[type="submit"]');
  const label = submit.textContent;
  const fallback = document.getElementById('application-mailto');
  const guard = createSubmitGuard({ cooldownMs: CONFIG.delivery.cooldownMs });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearStatus(status);
    const raw = readForm(form);
    const result = validateApplication(raw);
    form.querySelectorAll('[name]').forEach((f) => setFieldError(form, f.name, ''));

    if (result.bot) {
      setStatus(status, 'success', 'Thank you. Your application has been received.'); // silent for bots
      return;
    }
    if (!result.ok) {
      for (const [k, msg] of Object.entries(result.errors)) setFieldError(form, k, msg);
      setStatus(status, 'error', 'Please correct the highlighted fields. Required fields are marked with *.');
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    if (!isApplicationFormConfigured()) {
      setStatus(status, 'error', NOT_CONFIGURED);
      return;
    }
    const gate = guard.begin();
    if (!gate.ok) {
      setStatus(status, 'info', guardMessage(gate));
      return;
    }

    const v = result.values;
    setBusy(submit, true, label);
    setStatus(status, 'info', 'Sending your application...');
    const res = await submitApplication({
      endpoint: CONFIG.delivery.applicationEndpoint,
      timeoutMs: CONFIG.delivery.requestTimeoutMs,
      fields: {
        _subject: `Collaboration application: ${v.fullName} (${v.interest})`,
        _replyto: v.email,
        full_name: v.fullName,
        applicant_email: v.email,
        country: v.country,
        city: v.city,
        zip: v.zip,
        interest: v.interest,
        skills: v.skills,
        experience: v.experience,
        intro: v.intro,
        why: v.why,
        portfolio: v.portfolio || 'Not provided',
        github: v.github || 'Not provided',
        social: v.social || 'Not provided',
        availability: v.availability,
        collab_type: v.collabType,
        message: v.message || 'None',
        summary: buildApplicationSummary(v),
      },
    });
    guard.finish(res.ok);
    setBusy(submit, false, label);
    if (res.ok) {
      setStatus(status, 'success', 'Thank you. Your application was sent to DSX Production. Dev will reply to the email address you provided. This is a collaboration enquiry, not a guaranteed job offer.');
      form.reset();
    } else {
      setStatus(status, 'error', `Your application was not sent. ${res.message}`);
    }
  });

  // Fallback: a pre-filled Gmail draft. Nothing is sent until the visitor presses Send in Gmail.
  if (fallback) {
    const refresh = () => {
      const raw = readForm(form);
      const v = validateApplication(raw).values;
      fallback.href = buildGmailComposeUrl({
        to: CONFIG.delivery.recipient,
        subject: `Collaboration application: ${v.fullName || 'New applicant'}`,
        body: buildApplicationSummary(v),
      });
      fallback.setAttribute('target', '_blank');
      fallback.setAttribute('rel', 'noopener noreferrer');
    };
    fallback.addEventListener('pointerdown', refresh);
    fallback.addEventListener('focus', refresh);
    refresh();
  }
}
