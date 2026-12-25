/*
 * DSX PRODUCTION - CENTRAL CONFIGURATION
 * ---------------------------------------------------------------
 * Edit this file to change contact details, UPI ID, services, projects,
 * pricing and the email service. Values marked PLACEHOLDER are not yet
 * supplied. The site shows them honestly and never invents them.
 *
 * Public keys below are designed for browser use. Never put private
 * secrets, server keys or passwords in this file.
 */

export const CONFIG = {
  brand: {
    name: 'DSX Production',
    founder: 'Dev Srivastava',
    role: 'Founder & Web Developer',
    location: 'Siwan, Bihar, India',
    statement: 'Building Digital Experiences Beyond Expectations.',
    heroHeading: 'WE BUILD DIGITAL EXPERIENCES.',
    heroSub: 'Transforming ideas into powerful digital experiences through creativity, technology and innovation.',
    footerTagline: 'Proudly Made in Bihar, India.',
    credit: 'Designed & Developed by Dev Srivastava.',
    finalMessage: 'DSX PRODUCTION — IDEAS INTO DIGITAL REALITY.',
    copyright: '© 2026 DSX Production. All Rights Reserved.',
    // PLACEHOLDER: set to the live site address after deployment (used for sitemap and social previews).
    siteUrl: 'https://YOUR-DOMAIN-HERE',
  },

  contact: {
    email: 'dsxproduction45@gmail.com',
    // WhatsApp number: country code and digits only, no +, spaces or dashes.
    whatsappNumber: '918368283753',
    whatsappMessage: 'Hello Dev! I visited DSX Production and I am interested in your services.',
    instagramProHandle: '@dsxproduction45',
    instagramProUrl: 'https://www.instagram.com/dsxproduction45/',
    instagramPersonalHandle: '@srivastava_dev.45',
    instagramPersonalUrl: 'https://www.instagram.com/srivastava_dev.45/',
  },

  support: {
    upiId: 'sandipsrivastava5548@okhdfcbank',
    payeeName: 'DSX Production',
    currency: 'INR',
    // PLACEHOLDER: paste your Buy Me a Coffee profile URL here. Empty = shows a "coming soon" state.
    buyMeACoffeeUrl: '',
    buyMeACoffeeLabel: 'Buy Me a Coffee',
    // Buy me a coffee opens the UPI app with this amount and note already filled in.
    coffeeAmount: 19,
    coffeeNote: 'A coffee from me and upward',
  },

  /*
   * ENQUIRY AND APPLICATION DELIVERY
   * - Contact enquiries, collaboration applications and DSX AI enquiries are POSTed
   *   automatically to a form service (Formspree, free tier), which emails the
   *   recipient below. Success is shown only when the service confirms it.
   *   Setup steps are in EMAIL-SETUP.md.
   * - If the form service is not configured or fails, a pre-filled Gmail draft
   *   is offered as a fallback. The visitor presses Send in their own Gmail.
   */
  delivery: {
    recipient: 'dsxproduction45@gmail.com',
    // Formspree endpoint used by the contact form, the DSX AI chat and collaboration applications.
    applicationEndpoint: 'https://formspree.io/f/xrppyddj',
    requestTimeoutMs: 15000,
    // Minimum gap between two application submissions from the same browser session.
    cooldownMs: 30000,
  },

  /*
   * SEO. Titles, descriptions and keywords for every page come from here and
   * from the front matter in src/pages/. Google ignores the keywords meta tag,
   * so the real work is in the titles, descriptions, page text and structured data.
   * googleSiteVerification: paste the content="" value from Search Console, or
   * add the googleXXXX.html file it gives you to the site root.
   */
  seo: {
    author: 'Dev Srivastava',
    googleSiteVerification: '',
    ogImage: 'assets/img/og-image.png',
    geo: { region: 'IN-BR', placename: 'Siwan, Bihar, India', position: '26.2218;84.3585' },
    keywords: [
      'DSX Production', 'DSX Production Siwan', 'DSX Production Bihar', 'DSX Production India',
      'Dev Srivastava', 'Dev Srivastava Siwan', 'Dev Srivastava Bihar', 'Dev Srivastava web developer',
      'DSX AI', 'web developer Siwan', 'web design Siwan Bihar', 'website developer Bihar',
      'digital agency Bihar', 'web agency made in Bihar', 'responsive website Bihar',
      'mobile-first website India', 'UI UX design Bihar', 'custom web solutions India',
      'website for small business Bihar', 'school website design Bihar',
    ],
  },

  services: [
    {
      key: 'business', name: 'Business Website Development', icon: 'briefcase',
      image: 'uploads/services/business',
      summary: 'A clear, trustworthy website that presents your business and turns visitors into enquiries.',
      features: ['Responsive design for phones and desktops', 'Service and about pages', 'Contact and WhatsApp options', 'Basic search-engine setup'],
    },
    {
      key: 'portfolio', name: 'Portfolio Website Development', icon: 'user',
      image: 'uploads/services/portfolio',
      summary: 'A personal showcase site for your work, skills and story, built to stand out.',
      features: ['Project showcase layout', 'Smooth animations, kept light', 'Easy-to-edit content', 'Contact section'],
    },
    {
      key: 'school', name: 'School Website Development', icon: 'book',
      image: 'uploads/services/school',
      summary: 'An informative website for schools and coaching centres: admissions, notices and gallery.',
      features: ['Admissions and notices pages', 'Photo gallery', 'Downloadable forms', 'Mobile-friendly for parents'],
    },
    {
      key: 'ecommerce', name: 'E-commerce Website Development', icon: 'cart',
      image: 'uploads/services/ecommerce',
      summary: 'Product pages and a clean shopping flow for businesses selling online.',
      features: ['Product catalogue layout', 'Cart and enquiry flow', 'Payment integration (scoped per project)', 'Order-friendly mobile design'],
    },
    {
      key: 'landing', name: 'Landing Page Design', icon: 'rocket',
      image: 'uploads/services/landing',
      summary: 'A focused single page built to explain one offer and capture leads.',
      features: ['Conversion-focused layout', 'Clear call-to-action', 'Fast loading', 'Analytics-ready'],
    },
    {
      key: 'redesign', name: 'Website Redesign', icon: 'refresh',
      image: 'uploads/services/redesign',
      summary: 'Modernise an outdated website while keeping what already works.',
      features: ['Review of current site', 'New visual system', 'Mobile optimisation', 'Content and structure updates'],
    },
    {
      key: 'uiux', name: 'UI/UX Design', icon: 'pen',
      image: 'uploads/services/uiux',
      summary: 'Interface and experience design for websites, apps and product flows.',
      features: ['User flow mapping', 'Wireframes and interactive mockups', 'Design system basics', 'Usability-focused reviews'],
    },
    {
      key: 'custom', name: 'Custom Web Solutions', icon: 'cube',
      image: 'uploads/services/custom',
      summary: 'Tailored web tools and applications for workflows that off-the-shelf software does not cover.',
      features: ['Requirements discussion', 'Custom features and tools', 'Browser-based utilities', 'Handover and guidance'],
    },
  ],

  /*
   * Project details below are intentionally general. Replace them with the
   * confirmed description and technologies for each project. status:
   * 'live' shows a Live demo button; 'development' shows the teaser card.
   */
  projects: [
    {
      key: 'dsx-music', kind: 'web', name: 'DSX Music', category: 'Music Web App', status: 'live',
      url: 'https://dsx-music.netlify.app',
      description: 'A live web project by DSX Production in the music category.',
      tech: ['Web'],
      thumb: 'projects/dsx-music.svg',
      image: 'uploads/projects/dsx-music',
    },
    {
      key: 'story-bot', kind: 'web', name: 'Story Bot', category: 'Storytelling Web App', status: 'live',
      url: 'https://storyrobot.netlify.app',
      description: 'A live storytelling web project by DSX Production.',
      tech: ['Web'],
      thumb: 'projects/story-bot.svg',
      image: 'uploads/projects/story-bot',
    },
    {
      key: 'dsx-studio', kind: 'web', name: 'DSX Studio', category: 'Creative Web Project', status: 'live',
      url: 'https://dsxstudio.netlify.app',
      description: 'A live creative web project by DSX Production.',
      tech: ['Web'],
      thumb: 'projects/dsx-studio.svg',
      image: 'uploads/projects/dsx-studio',
    },
    {
      key: 'dsx-batamiz-ai', kind: 'ai', name: 'DSX Batamiz AI', category: 'AI Web Project', status: 'live',
      url: 'https://dbcbot.netlify.app',
      description: 'A live AI-themed web project by DSX Production.',
      tech: ['Web'],
      thumb: 'projects/dsx-batamiz-ai.svg',
      image: 'uploads/projects/dsx-batamiz-ai',
    },
    {
      key: 'dsx-apk-builder', kind: 'tool', name: 'DSX APK Builder', category: 'Developer Tool', status: 'development',
      thumb: 'projects/dsx-apk-builder.svg',
      image: 'uploads/projects/dsx-apk-builder',
    },
  ],

  // How a project runs. Shown on the Services page.
  process: [
    { step: '01', title: 'Discover', text: 'A short call to understand your goals, your audience and what you already have.' },
    { step: '02', title: 'Plan and quote', text: 'You receive a clear scope and a written quote before any work begins.' },
    { step: '03', title: 'Design', text: 'Layout and visual direction, reviewed with you on a clickable preview.' },
    { step: '04', title: 'Build', text: 'Responsive, fast pages built mobile-first, with your content placed in.' },
    { step: '05', title: 'Launch and hand over', text: 'Tested on phones and desktops, published, and the files handed over to you.' },
  ],

  // Questions shown on the Services and Pricing pages. Check each answer before going live.
  faq: [
    { q: 'How much does a website cost?', a: 'Eligible basic websites start at ₹49. Other projects are quoted after we understand your requirements, and the price is confirmed in writing before work begins.' },
    { q: 'How long does it take?', a: 'A simple site can be ready in about a week once content is supplied. Larger projects take longer, and the timeline is agreed in the quote.' },
    { q: 'Do I own the website and its files?', a: 'Yes. The source files and content are handed over to you at the end of the project.' },
    { q: 'Can you help with hosting and a domain?', a: 'Hosting and domain are arranged separately, and we can guide you through the options and set them up with you.' },
    { q: 'Will my site work on phones?', a: 'Every project is designed mobile-first and checked on phone and desktop screen sizes.' },
    { q: 'Is support available after launch?', a: 'Ongoing maintenance is optional and agreed separately, so you only pay for the support you need.' },
  ],

  pricing: {
    // Shown on the pricing page. The ₹49 figure applies only to eligible basic websites.
    eligibilityNote: '₹49 is the starting price for eligible basic website services only. It is not the price of every website. Final pricing depends on your requirements and is confirmed in writing before work begins.',
    packages: [
      {
        key: 'starter', name: 'Starter', priceLabel: '₹49', priceNote: 'Starting price, eligible basic websites only',
        description: 'A simple one-page or small website to get your business online.',
        features: ['Single responsive page', 'Contact section with WhatsApp and email', 'Basic search-engine setup', 'One round of revisions'],
        limitations: ['Up to 3 sections', 'Standard layout, lightly customised', 'Hosting and domain are arranged separately'],
        featured: false,
      },
      {
        key: 'business', name: 'Business', priceLabel: 'Price on request', priceNote: 'Confirmed after discussing your requirements',
        description: 'A multi-page website for businesses that need services, pages and enquiry flows.',
        features: ['Multi-page website', 'Service and about pages', 'Enquiry forms', 'Mobile-first design', 'Two rounds of revisions'],
        limitations: ['Custom integrations quoted separately', 'Content supplied by the client'],
        featured: true,
      },
      {
        key: 'custom', name: 'Custom', priceLabel: 'Custom quote', priceNote: 'Scoped for each project',
        description: 'Tailored web solutions, custom features and product-level UI/UX work.',
        features: ['Requirements and scope workshop', 'Custom features and tools', 'UI/UX design', 'Handover guidance'],
        limitations: ['Timeline and cost agreed in writing', 'Ongoing maintenance is optional'],
        featured: false,
      },
    ],
  },

  // Set enabled to true only when you have real, permitted testimonials.
  testimonials: {
    enabled: false,
    items: [
      { quote: '[Client testimonial placeholder]', author: '[Client name]', role: '[Client role, company]' },
    ],
  },
};

export function whatsappLink(message = CONFIG.contact.whatsappMessage) {
  return `https://wa.me/${CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function isApplicationFormConfigured() {
  const url = CONFIG.delivery.applicationEndpoint;
  return typeof url === 'string' && url.startsWith('https://') && !url.includes('YOUR_');
}
