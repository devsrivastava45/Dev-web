// Editable content for the DSX Production assistant.
// This is a guided enquiry helper, not an AI. Every question, reply and option
// lives here so it can be changed without touching the logic in assistant.js.
// Text is always inserted with textContent, so plain text is safe to edit.

export const ASSISTANT = {
  name: 'DSX AI',
  subtitle: 'Your guided helper · tap an option',
  openLabel: 'Open the DSX AI chat',
  closeLabel: 'Close assistant',
  inputPlaceholder: 'Type your answer…',
  sendLabel: 'Send',

  welcome: 'Hey! I’m DSX AI, the helper for DSX Production. How can I help you today?',

  // Main menu, shown after the welcome message. Keep ids stable.
  menu: [
    { id: 'website', label: 'Build a website' },
    { id: 'services', label: 'Ask about services' },
    { id: 'pricing', label: 'Check pricing' },
    { id: 'projects', label: 'See projects' },
    { id: 'collab', label: 'Collaborate with DSX' },
    { id: 'support', label: 'Support the creator' },
    { id: 'human', label: 'Talk to Dev directly' },
  ],

  replies: {
    services:
      'We offer: business websites, portfolio sites, school websites, e-commerce, landing pages, redesigns, UI/UX design and custom web solutions. Each one has a Get a Quote button on the Services page.',
    pricing:
      'Our Starter package begins at ₹49 for eligible basic websites only. Business and Custom packages are priced after we understand your requirements. You can see all packages on the Pricing page.',
    projects:
      'Live demos: DSX Music, Story Bot, DSX Studio and DSX Batamiz AI are on the Projects page. A new project is in development and details will be shared when it is ready.',
    collab:
      'Have skills, creativity or ideas? Visit the Collaborate page to send an application. Collaboration is not a guaranteed job offer.',
    support:
      'Thank you for thinking about it! The Support section on the home page has a UPI ID you can copy and a UPI QR code.',
    human:
      'You can reach Dev by email at dsxproduction45@gmail.com or on WhatsApp. Both options are on the Contact page.',
    fallback:
      'I can help with a website enquiry, services, pricing, projects, collaboration or support. Pick an option below.',
  },

  // Website enquiry: each step is asked in order. Choice steps list their options.
  // "key" is the answer name used in the summary. Text steps may define validate(value)
  // that returns an error message, or an empty string when the value is acceptable.
  websiteSteps: [
    {
      key: 'type',
      label: 'Website type',
      prompt: 'What kind of website do you need?',
      kind: 'choice',
      options: [
        'Business website',
        'Portfolio',
        'School or college',
        'E-commerce',
        'Landing page',
        'Redesign of an existing site',
        'UI/UX design',
        'Something else',
      ],
    },
    {
      key: 'name',
      label: 'Business or project name',
      prompt: 'What is your business or project name?',
      kind: 'text',
      validate: (v) => (v.length < 2 ? 'Please enter a name with at least 2 characters.' : ''),
    },
    {
      key: 'features',
      label: 'Features',
      prompt: 'Which features do you need? For example: contact form, gallery, booking, online payments.',
      kind: 'text',
      validate: (v) => (v.length < 3 ? 'Please describe the features in a few words.' : ''),
    },
    {
      key: 'budget',
      label: 'Approximate budget',
      prompt: 'What is your approximate budget?',
      kind: 'choice',
      options: ['Under ₹5,000', '₹5,000 – ₹20,000', '₹20,000 – ₹50,000', 'Above ₹50,000', 'Not decided yet'],
    },
    {
      key: 'timeline',
      label: 'Timeline',
      prompt: 'When would you like the website finished?',
      kind: 'choice',
      options: ['Within 1 week', '2 – 4 weeks', '1 – 2 months', 'No fixed deadline'],
    },
    {
      key: 'phone',
      label: 'Phone or WhatsApp',
      prompt: 'Optional: your phone or WhatsApp number, so Dev can contact you quickly. Type "skip" to leave it out.',
      kind: 'text',
      optional: true,
      validate: (v) => (/^\+?[0-9 ()-]{7,20}$/.test(v) ? '' : 'Please enter 7 to 20 digits, or type skip.'),
    },
    {
      key: 'email',
      label: 'Reply email',
      prompt: 'Finally, which email address should Dev reply to?',
      kind: 'text',
      validate: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'That does not look like a valid email address.'),
    },
  ],

  summaryIntro: 'Here is your enquiry. Tap “Send automatically” and it is delivered to DSX Production by email. You can also edit it or continue on WhatsApp.',
  sendingIntro: 'Sending your enquiry to DSX Production…',
  sentIntro: 'Sent! Your enquiry was delivered to DSX Production. Dev will reply to the email address you gave.',
  sendFailed: 'Your enquiry was not sent. Please try again, or use Gmail or WhatsApp instead.',
  notConfigured: 'Automatic sending is not connected on this site yet. You can open the enquiry in Gmail or continue on WhatsApp.',
  cooldown: 'You just sent an enquiry. Please wait a moment before sending another.',
  editPrompt: 'Which answer would you like to change?',
  gmailIntro:
    'Gmail is opening with your enquiry filled in. Press Send in Gmail to deliver it. I cannot see whether it was sent, so check your Gmail Sent folder.',
  whatsappIntro: 'Opening WhatsApp with your summary. Tap send there to finish.',

  // Chip labels for the summary step.
  summaryActions: {
    send: 'Send automatically',
    gmail: 'Open in Gmail instead',
    edit: 'Edit answers',
    whatsapp: 'Continue on WhatsApp',
    menu: 'Back to menu',
  },
  backLabel: 'Back to menu',
};
