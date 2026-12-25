// Guided enquiry assistant. It follows scripted steps from assistant-content.js.
// It is not an AI and does not interpret free text: it only validates the
// answers to its own questions. Everything is inserted with textContent.
// Enquiries open a pre-filled Gmail draft; the visitor presses Send in their own Gmail.

import { CONFIG, whatsappLink, isApplicationFormConfigured } from './config.js';
import { submitApplication } from './lib/form-submit.js';
import { ASSISTANT } from './assistant-content.js';
import {
  LIMITS,
  buildEnquirySummary,
  buildGmailComposeUrl,
  createSubmitGuard,
  sanitizeText,
} from './lib/validate.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reduceMotion ? 0 : ms));

// Links offered after an information reply. Each page path is a real file in the site.
const INFO_LINKS = {
  services: [{ label: 'Open Services', href: 'services.html' }],
  pricing: [{ label: 'Open Pricing', href: 'pricing.html' }],
  projects: [{ label: 'Open Projects', href: 'projects.html' }],
  collab: [{ label: 'Open Collaborate', href: 'collaborate.html' }],
  support: [{ label: 'Go to Support', href: 'index.html#support' }],
  human: [{ label: 'Open Contact', href: 'contact.html' }],
};

function timeStamp() {
  const d = new Date();
  return {
    iso: d.toISOString(),
    text: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export function initAssistant() {
  const root = document.getElementById('assistant');
  if (!root) return;
  const fab = root.querySelector('.assistant-fab');
  const panel = root.querySelector('.assistant-panel');
  const closeBtn = root.querySelector('.assistant-close');
  const log = root.querySelector('.assistant-log');
  const typing = root.querySelector('.typing');
  const chipBox = root.querySelector('.assistant-options');
  const form = root.querySelector('.assistant-form');
  const input = form.querySelector('input');
  const sendBtn = form.querySelector('button');

  const sendGuard = createSubmitGuard({ cooldownMs: CONFIG.delivery.cooldownMs });

  const state = {
    started: false,
    busy: false,
    awaiting: null, // the text step currently waiting for input
    answers: {},
    stepIndex: 0,
    editing: false,
  };

  // ---------- rendering helpers ----------

  function scrollEnd() {
    log.scrollTop = log.scrollHeight;
  }

  function addBubble(role, text) {
    const row = document.createElement('div');
    row.className = `msg msg-${role}`;
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = text;
    const t = timeStamp();
    const time = document.createElement('time');
    time.className = 'msg-time';
    time.dateTime = t.iso;
    time.textContent = t.text;
    row.append(bubble, time);
    log.append(row);
    scrollEnd();
    return bubble;
  }

  function setTyping(on) {
    typing.hidden = !on;
    if (on) scrollEnd();
  }

  async function typeInto(bubble, text) {
    if (reduceMotion) {
      bubble.textContent = text;
      return;
    }
    // Reveal a few characters per tick so long replies finish in about a second.
    const chunk = Math.max(1, Math.ceil(text.length / 60));
    for (let i = 0; i < text.length; i += chunk) {
      bubble.textContent = text.slice(0, i + chunk);
      scrollEnd();
      await wait(16);
    }
    bubble.textContent = text;
  }

  function setInputEnabled(step) {
    state.awaiting = step || null;
    input.disabled = !step;
    sendBtn.disabled = !step;
    input.placeholder = step ? ASSISTANT.inputPlaceholder : '';
    input.setAttribute('aria-invalid', 'false');
    if (step && panel.hidden === false) input.focus();
  }

  function clearChips() {
    chipBox.replaceChildren();
  }

  // items: [{ label, onPick } | { label, href }]
  function renderChips(items) {
    clearChips();
    for (const item of items) {
      const node = item.href
        ? Object.assign(document.createElement('a'), { href: item.href, className: 'chip', textContent: item.label })
        : Object.assign(document.createElement('button'), { type: 'button', className: 'chip', textContent: item.label });
      if (!item.href) {
        node.disabled = state.busy;
        node.addEventListener('click', () => {
          if (state.busy) return;
          item.onPick();
        });
      }
      chipBox.append(node);
    }
  }

  // Bot message: typing indicator, short pause, then the text is revealed.
  async function say(text) {
    state.busy = true;
    clearChips();
    setInputEnabled(null);
    setTyping(true);
    await wait(Math.min(1400, 350 + text.length * 14));
    setTyping(false);
    const bubble = addBubble('bot', '');
    await typeInto(bubble, text);
    state.busy = false;
  }

  function userSay(text) {
    addBubble('user', text);
  }

  function summaryAnswers() {
    const out = {};
    for (const step of ASSISTANT.websiteSteps) {
      out[step.label] = state.answers[step.key] || '';
    }
    return out;
  }

  function summaryText() {
    return buildEnquirySummary('Website enquiry (assistant)', summaryAnswers());
  }

  function addSummaryBox() {
    const row = document.createElement('div');
    row.className = 'msg msg-bot';
    const box = document.createElement('div');
    box.className = 'summary-box';
    for (const step of ASSISTANT.websiteSteps) {
      const line = document.createElement('div');
      const label = document.createElement('strong');
      label.textContent = `${step.label}: `;
      line.append(label, document.createTextNode(state.answers[step.key] || '—'));
      box.append(line);
    }
    const t = timeStamp();
    const time = document.createElement('time');
    time.className = 'msg-time';
    time.dateTime = t.iso;
    time.textContent = t.text;
    row.append(box, time);
    log.append(row);
    scrollEnd();
  }

  // ---------- flow ----------

  function showMenu() {
    renderChips(ASSISTANT.menu.map((m) => ({ label: m.label, onPick: () => handleMenu(m) })));
  }

  async function handleMenu(item) {
    userSay(item.label);
    clearChips();
    if (item.id === 'website') {
      startWebsite();
      return;
    }
    await say(ASSISTANT.replies[item.id] || ASSISTANT.replies.fallback);
    renderChips([
      ...(INFO_LINKS[item.id] || []),
      { label: ASSISTANT.backLabel, onPick: showMenu },
    ]);
  }

  function startWebsite() {
    state.answers = {};
    state.stepIndex = 0;
    state.editing = false;
    void askStep();
  }

  async function askStep() {
    const step = ASSISTANT.websiteSteps[state.stepIndex];
    if (!step) {
      await showSummary();
      return;
    }
    await say(step.prompt);
    if (step.kind === 'choice') {
      renderChips(step.options.map((opt) => ({ label: opt, onPick: () => answerChoice(step, opt) })));
    } else {
      setInputEnabled(step);
    }
  }

  function answerChoice(step, value) {
    userSay(value);
    clearChips();
    state.answers[step.key] = value;
    advance();
  }

  function advance() {
    if (state.editing) {
      state.editing = false;
      void showSummary();
      return;
    }
    state.stepIndex += 1;
    void askStep();
  }

  async function showSummary() {
    await say(ASSISTANT.summaryIntro);
    addSummaryBox();
    renderChips([
      { label: ASSISTANT.summaryActions.send, onPick: () => void sendAutomatically() },
      { label: ASSISTANT.summaryActions.edit, onPick: () => void showEditChoices() },
      { label: ASSISTANT.summaryActions.gmail, onPick: () => void openGmailDraft() },
      { label: ASSISTANT.summaryActions.whatsapp, onPick: () => void openWhatsApp() },
      { label: ASSISTANT.summaryActions.menu, onPick: showMenu },
    ]);
  }

  async function showEditChoices() {
    userSay(ASSISTANT.summaryActions.edit);
    clearChips();
    await say(ASSISTANT.editPrompt);
    renderChips([
      ...ASSISTANT.websiteSteps.map((step, i) => ({
        label: step.label,
        onPick: () => void editStep(i),
      })),
      { label: 'Back to summary', onPick: () => void showSummary() },
    ]);
  }

  async function editStep(index) {
    userSay(ASSISTANT.websiteSteps[index].label);
    clearChips();
    state.editing = true;
    state.stepIndex = index;
    await askStep();
  }

  // Sends the enquiry automatically through the form service (Formspree) to the DSX inbox.
  // The chat says "sent" only when the service confirms it; otherwise Gmail and WhatsApp stay available.
  async function sendAutomatically() {
    userSay(ASSISTANT.summaryActions.send);
    clearChips();
    const fallbacks = [
      { label: ASSISTANT.summaryActions.gmail, onPick: () => void openGmailDraft() },
      { label: ASSISTANT.summaryActions.whatsapp, onPick: () => void openWhatsApp() },
    ];
    if (!isApplicationFormConfigured()) {
      await say(ASSISTANT.notConfigured);
      renderChips([...fallbacks, { label: ASSISTANT.backLabel, onPick: showMenu }]);
      return;
    }
    const gate = sendGuard.begin();
    if (!gate.ok) {
      await say(ASSISTANT.cooldown);
      renderChips([...fallbacks, { label: ASSISTANT.backLabel, onPick: showMenu }]);
      return;
    }
    await say(ASSISTANT.sendingIntro);
    const a = state.answers;
    const res = await submitApplication({
      endpoint: CONFIG.delivery.applicationEndpoint,
      timeoutMs: CONFIG.delivery.requestTimeoutMs,
      fields: {
        _subject: `Website enquiry via DSX AI: ${a.name} (${a.type})`,
        _replyto: a.email,
        name: a.name,
        reply_email: a.email,
        phone: a.phone || 'Not given',
        website_type: a.type,
        features: a.features,
        budget: a.budget,
        timeline: a.timeline,
        summary: summaryText(),
      },
    });
    sendGuard.finish(res.ok);
    if (res.ok) {
      await say(ASSISTANT.sentIntro);
      renderChips([{ label: ASSISTANT.backLabel, onPick: showMenu }]);
    } else {
      await say(`${ASSISTANT.sendFailed} ${res.message}`);
      renderChips([
        { label: ASSISTANT.summaryActions.send, onPick: () => void sendAutomatically() },
        ...fallbacks,
        { label: ASSISTANT.backLabel, onPick: showMenu },
      ]);
    }
  }

  // Opens a pre-filled Gmail draft. The visitor presses Send in their own Gmail.
  async function openGmailDraft() {
    userSay(ASSISTANT.summaryActions.gmail);
    clearChips();
    const a = state.answers;
    const url = buildGmailComposeUrl({
      to: CONFIG.delivery.recipient,
      subject: `Website enquiry: ${a.name} (${a.type})`,
      body: summaryText(),
    });
    await say(ASSISTANT.gmailIntro);
    window.open(url, '_blank', 'noopener,noreferrer');
    renderChips([
      { label: ASSISTANT.summaryActions.whatsapp, onPick: () => void openWhatsApp() },
      { label: ASSISTANT.backLabel, onPick: showMenu },
    ]);
  }

  async function openWhatsApp() {
    userSay(ASSISTANT.summaryActions.whatsapp);
    clearChips();
    await say(ASSISTANT.whatsappIntro);
    const message = `Hello Dev! I want to start a website enquiry.\n\n${summaryText()}`;
    window.open(whatsappLink(message), '_blank', 'noopener,noreferrer');
    renderChips([{ label: ASSISTANT.backLabel, onPick: showMenu }]);
  }

  // Free-text answers: validated by the step's own rule, then the flow continues.
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const step = state.awaiting;
    if (!step || state.busy) return;
    const value = sanitizeText(input.value, LIMITS.message);
    if (!value) return;
    input.value = '';
    setInputEnabled(null);
    userSay(value);
    // Optional steps accept "skip": the answer is stored empty and shown as "—".
    const skipped = Boolean(step.optional) && value.toLowerCase() === 'skip';
    const error = skipped ? '' : (step.validate ? step.validate(value) : '');
    if (error) {
      await say(error);
      setInputEnabled(step);
      return;
    }
    state.answers[step.key] = skipped ? '' : value;
    advance();
  });

  // ---------- open / close ----------

  async function start() {
    state.started = true;
    await say(ASSISTANT.welcome);
    showMenu();
  }

  function openPanel() {
    panel.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    panel.classList.add('is-open');
    root.classList.add('is-open');
    if (!state.started) {
      void start();
    } else if (state.awaiting) {
      input.focus();
    }
  }

  function closePanel() {
    panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    panel.classList.remove('is-open');
    root.classList.remove('is-open');
    fab.focus();
  }

  fab.addEventListener('click', () => (panel.hidden ? openPanel() : closePanel()));
  // Header, hero, footer and mobile-menu buttons marked data-open-assistant open this same chat.
  document.querySelectorAll('[data-open-assistant]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelector('.menu-toggle[aria-expanded="true"]')?.click();
      if (panel.hidden) openPanel();
    });
  });
  closeBtn.addEventListener('click', closePanel);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) closePanel();
  });
  // Keep the assistant closed on first paint; it opens only on user action.
  panel.hidden = true;
  fab.setAttribute('aria-expanded', 'false');
}
