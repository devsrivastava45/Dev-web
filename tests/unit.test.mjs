// Unit tests for the pure logic in the site. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, isApplicationFormConfigured, whatsappLink } from '../assets/js/config.js';
import {
  sanitizeText,
  isValidEmail,
  isOptionalHttpUrl,
  validateApplication,
  buildUpiUri,
  buildWhatsAppUrl,
  buildMailto,
  createSubmitGuard,
  buildGmailComposeUrl,
} from '../assets/js/lib/validate.js';
import { submitApplication } from '../assets/js/lib/form-submit.js';
import { encodeQr } from '../assets/js/lib/qr.js';

const validApplication = () => ({
  fullName: 'Asha Kumari',
  email: 'asha@example.com',
  country: 'India',
  city: 'Siwan',
  zip: '841226',
  interest: 'UI/UX Design',
  skills: 'Figma, HTML, CSS',
  experience: '0-2 years',
  intro: 'I am a student who enjoys interface design and small web projects.',
  why: 'I want to learn from real client projects and contribute good ideas.',
  portfolio: '',
  github: 'https://github.com/example',
  social: '',
  availability: 'Part-time (a few hours a week)',
  collabType: 'Idea discussion',
  message: '',
  consent: true,
  website: '',
});

test('sanitizeText strips control characters, trims and caps length', () => {
  assert.equal(sanitizeText('  hi\u0007 there  ', 50), 'hi there');
  assert.equal(sanitizeText('abcdef', 3), 'abc');
  assert.equal(sanitizeText(42, 10), '');
  assert.equal(sanitizeText('a\r\nb', 10), 'a\nb');
});

test('isValidEmail accepts normal addresses and rejects malformed ones', () => {
  assert.equal(isValidEmail('dev@example.com'), true);
  assert.equal(isValidEmail('no-at-sign.example.com'), false);
  assert.equal(isValidEmail('a@b'), false);
  assert.equal(isValidEmail(''), false);
});

test('isOptionalHttpUrl allows empty but rejects non-http schemes', () => {
  assert.equal(isOptionalHttpUrl(''), true);
  assert.equal(isOptionalHttpUrl('https://example.com/me'), true);
  assert.equal(isOptionalHttpUrl('javascript:alert(1)'), false);
  assert.equal(isOptionalHttpUrl('https://localhost'), false);
});

test('validateApplication accepts a complete application', () => {
  const r = validateApplication(validApplication());
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  assert.equal(r.bot, false);
});

test('validateApplication flags missing required fields and consent', () => {
  const raw = { ...validApplication(), fullName: '', consent: false, intro: 'short' };
  const r = validateApplication(raw);
  assert.equal(r.ok, false);
  assert.ok(r.errors.fullName);
  assert.ok(r.errors.consent);
  assert.ok(r.errors.intro);
});

test('validateApplication only accepts options from the approved lists', () => {
  const r = validateApplication({ ...validApplication(), interest: 'Something made up' });
  assert.ok(r.errors.interest);
});

test('honeypot filled means bot: rejected silently', () => {
  const r = validateApplication({ ...validApplication(), website: 'http://spam.example' });
  assert.equal(r.ok, false);
  assert.equal(r.bot, true);
});

test('buildUpiUri encodes the configured UPI address and rejects invalid IDs', () => {
  const uri = buildUpiUri({ upiId: CONFIG.support.upiId, payeeName: CONFIG.support.payeeName, currency: 'INR' });
  assert.ok(uri.startsWith('upi://pay?pa=sandipsrivastava5548@okhdfcbank&pn='), uri);
  assert.ok(uri.endsWith('&cu=INR'));
  assert.ok(uri.includes('DSX%20Production'));
  assert.throws(() => buildUpiUri({ upiId: 'not a upi id', payeeName: 'X' }));
});

test('whatsappLink uses the exact approved message', () => {
  const link = whatsappLink();
  assert.equal(
    link,
    'https://wa.me/918368283753?text=' +
      encodeURIComponent('Hello Dev! I visited DSX Production and I am interested in your services.'),
  );
  assert.equal(buildWhatsAppUrl('918368283753', 'Hi'), 'https://wa.me/918368283753?text=Hi');
  assert.throws(() => buildWhatsAppUrl('+91 83682', 'Hi'));
});

test('buildMailto encodes subject and body and keeps the recipient', () => {
  const m = buildMailto({ to: 'dsxproduction45@gmail.com', subject: 'Hi & bye', body: 'Line 1\nLine 2' });
  assert.equal(m, 'mailto:dsxproduction45@gmail.com?subject=Hi%20%26%20bye&body=Line%201%0ALine%202');
});

test('createSubmitGuard blocks overlapping sends and cooldown after success', () => {
  let now = 1_000_000;
  const g = createSubmitGuard({ cooldownMs: 30_000, now: () => now });
  assert.equal(g.begin().ok, true);
  assert.equal(g.begin().reason, 'busy');
  g.finish(true);
  const blocked = g.begin();
  assert.equal(blocked.reason, 'cooldown');
  assert.equal(blocked.waitMs, 30_000);
  now += 30_000;
  assert.equal(g.begin().ok, true);
});

test('createSubmitGuard does not start a cooldown after a failed send', () => {
  const g = createSubmitGuard({ cooldownMs: 30_000, now: () => 5 });
  g.begin();
  g.finish(false);
  assert.equal(g.begin().ok, true);
});

test('buildGmailComposeUrl opens Gmail compose with encoded recipient, subject and body', () => {
  const url = buildGmailComposeUrl({
    to: 'dsxproduction45@gmail.com',
    subject: 'Hi & bye',
    body: 'Line 1\nLine 2',
  });
  assert.equal(
    url,
    'https://mail.google.com/mail/?view=cm&fs=1&to=dsxproduction45%40gmail.com&su=Hi%20%26%20bye&body=Line%201%0ALine%202',
  );
});

test('submitApplication posts JSON to the endpoint and succeeds only on HTTP 200', async () => {
  let seen;
  const ok = await submitApplication({
    endpoint: 'https://formspree.io/f/abc123',
    fields: { _replyto: 'a@b.co', full_name: 'Asha' },
    fetchImpl: async (url, init) => {
      seen = { url, init };
      return { status: 200 };
    },
  });
  assert.equal(ok.ok, true);
  assert.equal(seen.url, 'https://formspree.io/f/abc123');
  assert.equal(seen.init.method, 'POST');
  assert.deepEqual(JSON.parse(seen.init.body), { _replyto: 'a@b.co', full_name: 'Asha' });

  const rejected = await submitApplication({
    endpoint: 'https://formspree.io/f/abc123', fields: {},
    fetchImpl: async () => ({ status: 422 }),
  });
  assert.equal(rejected.ok, false);
  assert.match(rejected.message, /422/);

  const accepted202 = await submitApplication({
    endpoint: 'https://formspree.io/f/abc123', fields: {},
    fetchImpl: async () => ({ status: 202 }),
  });
  assert.equal(accepted202.ok, false, 'only 200 counts as confirmed');
});

test('submitApplication turns network errors and timeouts into friendly failures', async () => {
  const net = await submitApplication({
    endpoint: 'https://formspree.io/f/abc123', fields: {},
    fetchImpl: async () => { throw new TypeError('Failed to fetch'); },
  });
  assert.equal(net.ok, false);
  assert.match(net.message, /Network error/);

  const slow = await submitApplication({
    endpoint: 'https://formspree.io/f/abc123', fields: {}, timeoutMs: 10,
    fetchImpl: (_url, init) => new Promise((_res, rej) => {
      init.signal.addEventListener('abort', () => rej(Object.assign(new Error('aborted'), { name: 'AbortError' })));
    }),
  });
  assert.equal(slow.ok, false);
  assert.match(slow.message, /timed out/);
});

test('isApplicationFormConfigured is true for the live Formspree endpoint', () => {
  assert.equal(CONFIG.delivery.applicationEndpoint, 'https://formspree.io/f/xrppyddj');
  assert.equal(isApplicationFormConfigured(), true);
});

test('isApplicationFormConfigured rejects placeholders and non-https endpoints', () => {
  const original = CONFIG.delivery.applicationEndpoint;
  try {
    CONFIG.delivery.applicationEndpoint = 'https://formspree.io/f/YOUR_FORM_ID';
    assert.equal(isApplicationFormConfigured(), false);
    CONFIG.delivery.applicationEndpoint = 'http://formspree.io/f/abc';
    assert.equal(isApplicationFormConfigured(), false);
  } finally {
    CONFIG.delivery.applicationEndpoint = original;
  }
});

test('applications go to the DSX hiring address', () => {
  assert.equal(CONFIG.delivery.recipient, 'dsxproduction45@gmail.com');
});

test('pricing keeps the ₹49 eligibility wording', () => {
  assert.match(CONFIG.pricing.eligibilityNote, /₹49 is the starting price for eligible basic website services only/);
  assert.equal(CONFIG.pricing.packages.find((p) => p.key === 'starter').priceLabel, '₹49');
});

test('UPI QR encodes the UPI address and fits version 1 to 6 limits', () => {
  const uri = buildUpiUri({ upiId: CONFIG.support.upiId, payeeName: CONFIG.support.payeeName });
  const qr = encodeQr(uri);
  assert.ok(qr.size >= 21 && qr.size <= 41);
  assert.equal(qr.modules.length, qr.size);
  assert.equal(qr.modules[0].length, qr.size);
  assert.throws(() => encodeQr('x'.repeat(400)));
});
