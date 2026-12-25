// Browser check: loads every page in headless Chromium at desktop and phone widths.
// Start a static server first:  python3 -m http.server 8765 --bind 127.0.0.1
// Then run:                     node tests/browser-check.mjs http://127.0.0.1:8765
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://127.0.0.1:8765';
const PAGES = ['index.html', 'about.html', 'services.html', 'projects.html', 'pricing.html', 'contact.html', 'collaborate.html'];
const failures = [];
const notes = [];
const fail = (msg) => failures.push(msg);
const note = (msg) => notes.push(msg);

const browser = await chromium.launch();

async function newPage(viewport) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  // Stub Gmail so a compose tab opens with its real URL, even when offline.
  await context.route('https://mail.google.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Gmail stub</title>' }));
  const page = await context.newPage();
  page._errors = [];
  page.on('console', (m) => { if (m.type() === 'error') page._errors.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => page._errors.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => {
    // Gmail and form-service calls are external and may be unreachable offline; do not fail on them.
    if (!/mail\.google\.com|formspree\.io/.test(r.url())) page._errors.push(`requestfailed: ${r.url()}`);
  });
  return { context, page };
}

// 1) Every page: no console errors, no horizontal scroll, header/footer present.
for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  const label = viewport.width === 390 ? 'mobile 390px' : 'desktop';
  for (const file of PAGES) {
    const { context, page } = await newPage(viewport);
    const res = await page.goto(`${BASE}/${file}`, { waitUntil: 'load' });
    if (!res || res.status() !== 200) fail(`${file} (${label}): HTTP ${res && res.status()}`);
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) fail(`${file} (${label}): horizontal overflow of ${overflow}px`);
    const counts = await page.evaluate(() => ({
      header: !!document.querySelector('.site-header'),
      footer: !!document.querySelector('.site-footer'),
      assistant: !!document.querySelector('#assistant .assistant-fab'),
      h1: document.querySelectorAll('h1').length,
      emptyDataConfig: [...document.querySelectorAll('[data-config]')].filter((n) => !n.textContent.trim()).length,
    }));
    if (!counts.header || !counts.footer || !counts.assistant) fail(`${file} (${label}): missing header/footer/assistant`);
    if (counts.h1 !== 1) fail(`${file} (${label}): expected one h1, found ${counts.h1}`);
    if (counts.emptyDataConfig) fail(`${file} (${label}): ${counts.emptyDataConfig} empty config-bound elements`);
    for (const e of page._errors) fail(`${file} (${label}): ${e}`);
    await context.close();
  }
}

// 2) Services: eight cards, each with a quote link that prefills the contact form.
{
  const { context, page } = await newPage({ width: 1280, height: 800 });
  await page.goto(`${BASE}/services.html`);
  const cards = await page.locator('#services-grid .service-card').count();
  if (cards !== 8) fail(`services: expected 8 cards, found ${cards}`);
  await page.goto(`${BASE}/contact.html?service=business#enquiry`);
  const selected = await page.locator('#contact-service').inputValue();
  if (selected !== 'business') fail(`contact prefill: expected service "business", got "${selected}"`);
  await context.close();
}

// 3) Projects: four cards, three are live demos, the APK Builder card has no demo link.
{
  const { context, page } = await newPage({ width: 1280, height: 800 });
  await page.goto(`${BASE}/projects.html`);
  const live = await page.locator('#projects-grid a.btn[target="_blank"]').count();
  if (live !== 4) fail(`projects: expected 4 live demo links, found ${live}`);
  const teaser = await page.locator('.dev-card').count();
  if (teaser !== 1) fail(`projects: expected 1 development teaser, found ${teaser}`);
  const teaserText = await page.locator('.dev-card').innerText();
  if (/Live Demo/.test(teaserText)) fail('projects: teaser must not have a demo button');
  await context.close();
}

// 4) Support: UPI ID, QR and upi:// link.
{
  const { context, page } = await newPage({ width: 1280, height: 800 });
  await page.goto(`${BASE}/index.html`);
  const upiId = (await page.locator('#upi-id').textContent()).trim();
  if (upiId !== 'sandipsrivastava5548@okhdfcbank') fail(`support: UPI ID shows "${upiId}"`);
  const href = await page.locator('#upi-link').getAttribute('href');
  if (!href.startsWith('upi://pay?pa=sandipsrivastava5548@okhdfcbank')) fail(`support: upi link is ${href}`);
  const qrSvg = await page.locator('#upi-qr svg').count();
  if (qrSvg !== 1) fail('support: QR SVG not rendered');
  await page.locator('#copy-upi').click();
  await page.waitForTimeout(200);
  const copyMsg = await page.locator('#copy-status').textContent();
  note(`copy button status text: "${copyMsg}"`);
  if (await page.locator('#bmc-soon').isHidden()) fail('support: Buy Me a Coffee should show "coming soon" while unset');
  await context.close();
}

// 5) Assistant: walk the website enquiry flow and confirm it does not claim a sent email.
{
  const { context, page } = await newPage({ width: 390, height: 844 });
  await page.goto(`${BASE}/index.html`);
  await page.click('.assistant-fab');
  await page.waitForSelector('.assistant-options .chip', { timeout: 8000 });
  const welcome = await page.locator('.assistant-log .bubble').first().textContent();
  if (!welcome.includes('Hey! Welcome to DSX Production. How can I help you today?')) fail('assistant: welcome text wrong');
  const menuChips = await page.locator('.assistant-options .chip').allTextContents();
  if (menuChips.length !== 7) fail(`assistant: expected 7 menu options, found ${menuChips.length}`);

  await page.click('.assistant-options .chip:has-text("Build a website")');
  await page.waitForSelector('.assistant-options .chip:has-text("Business website")', { timeout: 8000 });
  await page.click('.assistant-options .chip:has-text("Business website")');
  await page.waitForSelector('#assistant-input:not([disabled])', { timeout: 8000 });
  await page.fill('#assistant-input', 'A');
  await page.press('#assistant-input', 'Enter');
  await page.waitForTimeout(800);
  const err = await page.locator('.assistant-log .bubble').last().textContent();
  if (!/at least 2 characters/.test(err)) fail(`assistant: name validation message missing, got "${err}"`);
  await page.waitForSelector('#assistant-input:not([disabled])', { timeout: 8000 });
  await page.fill('#assistant-input', 'Siwan Tailors');
  await page.press('#assistant-input', 'Enter');
  await page.waitForSelector('#assistant-input:not([disabled])', { timeout: 8000 });
  await page.fill('#assistant-input', 'Contact form and gallery');
  await page.press('#assistant-input', 'Enter');
  await page.waitForSelector('.assistant-options .chip:has-text("Under")', { timeout: 8000 });
  await page.click('.assistant-options .chip:has-text("Under")');
  await page.waitForSelector('.assistant-options .chip:has-text("Within 1 week")', { timeout: 8000 });
  await page.click('.assistant-options .chip:has-text("Within 1 week")');
  await page.waitForSelector('#assistant-input:not([disabled])', { timeout: 8000 });
  await page.fill('#assistant-input', 'not-an-email');
  await page.press('#assistant-input', 'Enter');
  await page.waitForSelector('#assistant-input:not([disabled])', { timeout: 8000 });
  await page.fill('#assistant-input', 'client@example.com');
  await page.press('#assistant-input', 'Enter');
  await page.waitForSelector('.summary-box', { timeout: 8000 });
  const summary = await page.locator('.summary-box').textContent();
  if (!summary.includes('Siwan Tailors') || !summary.includes('Within 1 week')) fail('assistant: summary missing answers');
  await page.waitForSelector('.assistant-options .chip:has-text("Open in Gmail")', { timeout: 8000 });
  const popupPromise = context.waitForEvent('page', { timeout: 8000 });
  await page.click('.assistant-options .chip:has-text("Open in Gmail")');
  const popup = await popupPromise;
  const popupUrl = popup.url();
  if (!popupUrl.startsWith('https://mail.google.com/mail/?view=cm')) fail(`assistant: Gmail draft URL wrong: ${popupUrl}`);
  if (!popupUrl.includes('to=dsxproduction45%40gmail.com')) fail('assistant: Gmail draft not addressed to DSX');
  if (!popupUrl.includes('Siwan%20Tailors') && !decodeURIComponent(popupUrl).includes('Siwan Tailors')) fail('assistant: Gmail body missing answers');
  await page.waitForSelector('.assistant-log .bubble:has-text("I cannot see whether it was sent")', { timeout: 8000 });
  const all = await page.locator('.assistant-log').textContent();
  if (/was sent to DSX Production|Thank you! Your enquiry was sent/.test(all)) fail('assistant: claimed a sent enquiry');
  // timestamps present
  const times = await page.locator('.assistant-log time').count();
  if (times < 5) fail(`assistant: expected timestamps on messages, found ${times}`);
  await popup.close();
  await context.close();
}

// 6) Collaboration form: validation, honeypot-safe, and no success claim while unconfigured.
{
  const { context, page } = await newPage({ width: 1280, height: 800 });
  await page.goto(`${BASE}/collaborate.html`);
  await page.click('#application-form button[type="submit"]');
  await page.waitForTimeout(200);
  const invalid = await page.locator('#application-form [aria-invalid="true"]').count();
  if (invalid < 5) fail(`collaborate: expected several invalid fields on empty submit, got ${invalid}`);
  const status = await page.locator('#application-status').textContent();
  if (!/correct the highlighted/i.test(status)) fail('collaborate: missing validation summary message');
  await page.fill('#app-name', 'Asha Kumari');
  await page.fill('#app-email', 'asha@example.com');
  await page.fill('#app-country', 'India');
  await page.fill('#app-city', 'Siwan');
  await page.fill('#app-zip', '841226');
  await page.selectOption('#app-interest', 'UI/UX Design');
  await page.fill('#app-skills', 'Figma, HTML, CSS');
  await page.selectOption('#app-experience', '0-2 years');
  await page.fill('#app-intro', 'I am a student who enjoys interface design and small web projects.');
  await page.fill('#app-why', 'I want to learn from real client projects and contribute good ideas.');
  await page.selectOption('#app-availability', 'Not sure yet');
  await page.selectOption('#app-collab', 'Idea discussion');
  await page.check('#app-consent');
  // Stub the form service: first a rejected send, then a confirmed send.
  let formCalls = 0;
  let respondWith = 500;
  await context.route('https://formspree.io/**', (route) => {
    formCalls += 1;
    route.fulfill({ status: respondWith, contentType: 'application/json', body: '{"ok":' + (respondWith === 200) + '}' });
  });
  await page.click('#application-form button[type="submit"]');
  await page.waitForTimeout(600);
  const failed = await page.locator('#application-status').textContent();
  if (formCalls !== 1) fail(`collaborate: expected one POST to the form service, saw ${formCalls}`);
  if (/Thank you\. Your application was sent/.test(failed)) fail('collaborate: claimed success after a rejected send');
  if (!/was not sent/i.test(failed)) fail(`collaborate: expected failure message, got "${failed}"`);
  // Wait out the cooldown guard is not needed: a failed send does not start the cooldown.
  respondWith = 200;
  await page.evaluate(() => document.getElementById('application-form').requestSubmit());
  await page.waitForSelector('#application-status:has-text("Thank you. Your application was sent")', { timeout: 8000 });
  await context.close();
}

// 7) Contact form: opens a pre-filled Gmail draft and never claims it was sent.
{
  const { context, page } = await newPage({ width: 1280, height: 800 });
  await page.goto(`${BASE}/contact.html`);
  await page.fill('#contact-name', 'Asha Kumari');
  await page.fill('#contact-email', 'asha@example.com');
  await page.selectOption('#contact-service', 'business');
  await page.fill('#contact-message', 'I need a website for my tailoring shop in Siwan.');
  await page.check('#contact-consent');
  const popupPromise = context.waitForEvent('page', { timeout: 8000 });
  await page.click('#contact-form button[type="submit"]');
  const popup = await popupPromise;
  if (!popup.url().includes('to=dsxproduction45%40gmail.com')) fail(`contact: Gmail draft not addressed to DSX (${popup.url()})`);
  const status = await page.locator('#contact-status').textContent();
  if (!/Press Send in Gmail/.test(status) || /Your message was sent|was sent to DSX/i.test(status)) fail(`contact: status text wrong: "${status}"`);
  await popup.close();
  await context.close();
}

// 8) Gmail links on contact and footer point to the DSX address.
{
  const { context, page } = await newPage({ width: 1280, height: 800 });
  await page.goto(`${BASE}/contact.html`);
  const href = await page.locator('[data-link="email"]').first().getAttribute('href');
  if (!href.startsWith('https://mail.google.com/mail/?view=cm') || !href.includes('dsxproduction45%40gmail.com')) fail(`contact: email link is ${href}`);
  await context.close();
}

await browser.close();

for (const n of notes) console.log(`NOTE: ${n}`);
if (failures.length) {
  console.log(`FAILED: ${failures.length} problem(s)`);
  for (const f of failures) console.log(` - ${f}`);
  process.exit(1);
}
console.log('Browser check passed.');
