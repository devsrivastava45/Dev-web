// Pure helpers: validation, sanitising, link builders and summaries.
// No DOM access, so every function here is unit-tested in Node (tests/unit.mjs).

export const LIMITS = {
  name: 100,
  email: 254,
  place: 80,
  zip: 12,
  skills: 300,
  intro: 1000,
  why: 1000,
  message: 1200,
  url: 300,
  quick: 300,
};

export const APPLICATION_OPTIONS = {
  interest: [
    'Web Development Collaboration',
    'UI/UX Design',
    'Frontend Development',
    'Creative Projects',
    'Project-Based Contributions',
    'Other Opportunities',
  ],
  experience: ['Student / learning', '0-2 years', '3-5 years', '5+ years'],
  availability: ['Part-time (a few hours a week)', 'Project-based / flexible', 'Full-time (limited)', 'Not sure yet'],
  collabType: ['Freelance project', 'One-time task', 'Ongoing collaboration', 'Idea discussion', 'Not sure yet'],
};

// Removes control characters (keeps line breaks), trims, and caps length.
export function sanitizeText(value, max = 500) {
  if (typeof value !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  const cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\r\n?/g, '\n');
  return cleaned.trim().slice(0, max);
}

export function isValidEmail(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > LIMITS.email) return false;
  return /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/.test(value);
}

// Empty is allowed (optional field). Otherwise must be a valid http(s) URL.
export function isOptionalHttpUrl(value) {
  if (!value) return true;
  if (value.length > LIMITS.url) return false;
  try {
    const u = new URL(value);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.');
  } catch {
    return false;
  }
}

/**
 * Validates the collaboration application.
 * @param {Record<string, unknown>} raw  values read from the form
 * @returns {{ ok: boolean, values: Record<string, string|boolean>, errors: Record<string, string>, bot: boolean }}
 */
export function validateApplication(raw) {
  const errors = {};
  const v = {
    fullName: sanitizeText(raw.fullName, LIMITS.name),
    email: sanitizeText(raw.email, LIMITS.email),
    country: sanitizeText(raw.country, LIMITS.place),
    city: sanitizeText(raw.city, LIMITS.place),
    zip: sanitizeText(raw.zip, LIMITS.zip),
    interest: sanitizeText(raw.interest, 80),
    skills: sanitizeText(raw.skills, LIMITS.skills),
    experience: sanitizeText(raw.experience, 40),
    intro: sanitizeText(raw.intro, LIMITS.intro),
    why: sanitizeText(raw.why, LIMITS.why),
    portfolio: sanitizeText(raw.portfolio, LIMITS.url),
    github: sanitizeText(raw.github, LIMITS.url),
    social: sanitizeText(raw.social, LIMITS.url),
    availability: sanitizeText(raw.availability, 60),
    collabType: sanitizeText(raw.collabType, 60),
    message: sanitizeText(raw.message, LIMITS.message),
    consent: raw.consent === true || raw.consent === 'on',
  };
  const bot = sanitizeText(raw.website, 100).length > 0; // honeypot: humans never fill this

  const required = (key, label, min = 1) => {
    if (v[key].length < min) errors[key] = `${label} is required.`;
  };
  required('fullName', 'Full name', 2);
  if (!isValidEmail(v.email)) errors.email = 'Enter a valid email address.';
  required('country', 'Country', 2);
  required('city', 'City', 2);
  if (!/^[A-Za-z0-9][A-Za-z0-9 -]{1,10}[A-Za-z0-9]$/.test(v.zip)) errors.zip = 'Enter a valid ZIP or postal code.';
  if (!APPLICATION_OPTIONS.interest.includes(v.interest)) errors.interest = 'Choose an area of interest.';
  required('skills', 'Skills', 2);
  if (!APPLICATION_OPTIONS.experience.includes(v.experience)) errors.experience = 'Choose your experience level.';
  if (v.intro.length < 20) errors.intro = 'Short introduction needs at least 20 characters.';
  if (v.why.length < 20) errors.why = 'Please explain why in at least 20 characters.';
  if (!APPLICATION_OPTIONS.availability.includes(v.availability)) errors.availability = 'Choose your availability.';
  if (!APPLICATION_OPTIONS.collabType.includes(v.collabType)) errors.collabType = 'Choose a preferred collaboration type.';
  if (!isOptionalHttpUrl(v.portfolio)) errors.portfolio = 'Portfolio must be a valid http or https link.';
  if (!isOptionalHttpUrl(v.github)) errors.github = 'GitHub must be a valid http or https link.';
  if (!isOptionalHttpUrl(v.social)) errors.social = 'Social link must be a valid http or https link.';
  if (!v.consent) errors.consent = 'Please agree to the privacy notice to continue.';

  return { ok: Object.keys(errors).length === 0 && !bot, values: v, errors, bot };
}

// Plain-text application summary, sent as one email field and easy to read.
export function buildApplicationSummary(v) {
  const lines = [
    'NEW COLLABORATION APPLICATION',
    '==============================',
    '',
    'APPLICANT',
    `Full name: ${v.fullName}`,
    `Email: ${v.email}`,
    `Country: ${v.country}`,
    `City: ${v.city}`,
    `ZIP / Postal code: ${v.zip}`,
    '',
    'COLLABORATION',
    `Area of interest: ${v.interest}`,
    `Preferred collaboration type: ${v.collabType}`,
    `Availability: ${v.availability}`,
    '',
    'SKILLS AND EXPERIENCE',
    `Skills: ${v.skills}`,
    `Experience level: ${v.experience}`,
    '',
    'LINKS (optional)',
    `Portfolio: ${v.portfolio || 'Not provided'}`,
    `GitHub: ${v.github || 'Not provided'}`,
    `Instagram / LinkedIn: ${v.social || 'Not provided'}`,
    '',
    'INTRODUCTION',
    v.intro,
    '',
    'WHY COLLABORATE WITH DSX PRODUCTION',
    v.why,
    '',
    'ADDITIONAL MESSAGE',
    v.message || 'None',
    '',
    'Note: this is a collaboration or project-based enquiry, not a formal job offer.',
  ];
  return lines.join('\n');
}

// Short, validated enquiry from the assistant or the contact form.
export function buildEnquirySummary(type, answers) {
  const lines = [`ENQUIRY: ${sanitizeText(type, 80)}`, '=========================='];
  for (const [label, value] of Object.entries(answers)) {
    lines.push(`${sanitizeText(label, 120)}: ${sanitizeText(String(value), LIMITS.message)}`);
  }
  return lines.join('\n');
}

// UPI deep link. Payee address must look like name@bank; the URI is also what the QR encodes.
export function buildUpiUri({ upiId, payeeName, currency = 'INR', amount, note }) {
  if (!/^[A-Za-z0-9._-]{2,64}@[A-Za-z]{2,32}$/.test(upiId)) {
    throw new Error('Invalid UPI ID');
  }
  const pn = encodeURIComponent(sanitizeText(payeeName, 60));
  let uri = `upi://pay?pa=${upiId}&pn=${pn}&cu=${encodeURIComponent(currency)}`;
  if (amount !== undefined) {
    const am = String(amount);
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(am)) throw new Error('Invalid amount');
    uri += `&am=${am}`;
  }
  if (note) uri += `&tn=${encodeURIComponent(sanitizeText(note, 80))}`;
  return uri;
}

export function buildMailto({ to, subject, body }) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppUrl(number, message) {
  if (!/^\d{8,15}$/.test(number)) throw new Error('Invalid WhatsApp number');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Prevents accidental double submissions. Keeps only a timestamp in memory,
 * never any application data. Clock is injectable for tests.
 */
export function createSubmitGuard({ cooldownMs, now = () => Date.now() }) {
  let lastSubmit = 0;
  let inFlight = false;
  return {
    begin() {
      if (inFlight) return { ok: false, reason: 'busy' };
      const elapsed = now() - lastSubmit;
      if (lastSubmit && elapsed < cooldownMs) {
        return { ok: false, reason: 'cooldown', waitMs: cooldownMs - elapsed };
      }
      inFlight = true;
      return { ok: true };
    },
    finish(succeeded) {
      inFlight = false;
      if (succeeded) lastSubmit = now();
    },
    get busy() {
      return inFlight;
    },
  };
}

// Opens a pre-filled Gmail draft. The visitor presses Send in their own Gmail.
// Works on phones (Gmail app or Gmail in the browser) and on desktops.
export function buildGmailComposeUrl({ to, subject = '', body = '' }) {
  const enc = encodeURIComponent; // %20 for spaces, which Gmail reads reliably
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(to)}&su=${enc(subject)}&body=${enc(body)}`;
}
