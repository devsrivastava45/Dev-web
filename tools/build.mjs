// Builds the static site from src/ into the project root.
//   node tools/build.mjs          -> writes the pages, sitemap.xml and robots.txt
//   node tools/build.mjs --check  -> builds in memory, fails on broken internal links,
//                                    and warns about SEO text that is too long or too short
//
// Each page source (src/pages/<name>.html) starts with front matter comments:
//   <!-- title: ... -->            (required)
//   <!-- description: ... -->      (required)
//   <!-- keywords: a, b, c -->     (optional, merged with config seo.keywords)
//   <!-- robots: noindex -->       (optional, keeps the page out of search)
// and uses placeholders <!--@header-->, <!--@footer--> and <!--@assistant-->.
// Only Node built-ins are used, plus config.js, which is plain data.

import { readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../assets/js/config.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const CHECK_ONLY = process.argv.includes('--check');

const SEO = CONFIG.seo;
const SITE = CONFIG.brand.siteUrl.replace(/\/+$/, '');
// Absolute URLs (canonical, sitemap, Open Graph) are only written once a real domain is set.
const SITE_READY = /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(SITE) && !SITE.includes('YOUR-DOMAIN');
const absolute = (file) => (file === 'index.html' ? `${SITE}/` : `${SITE}/${file}`);
const today = new Date().toISOString().slice(0, 10);

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://formspree.io",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Schema.org data. Escaping "<" keeps the JSON safe inside a script tag.
function structuredData(file, pageTitle, hasFaq, noindex) {
  const org = {
    '@type': 'ProfessionalService',
    '@id': `${SITE}/#organization`,
    name: CONFIG.brand.name,
    alternateName: ['DSX', 'DSX Production Siwan', 'DSX Production Bihar'],
    description: CONFIG.brand.statement,
    email: CONFIG.contact.email,
    telephone: `+${CONFIG.contact.whatsappNumber}`,
    founder: { '@id': `${SITE}/#founder` },
    address: { '@type': 'PostalAddress', addressLocality: 'Siwan', addressRegion: 'Bihar', addressCountry: 'IN' },
    areaServed: [{ '@type': 'City', name: 'Siwan' }, { '@type': 'State', name: 'Bihar' }, { '@type': 'Country', name: 'India' }],
    sameAs: [CONFIG.contact.instagramProUrl],
    makesOffer: CONFIG.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.summary } })),
  };
  const founder = {
    '@type': 'Person',
    '@id': `${SITE}/#founder`,
    name: CONFIG.brand.founder,
    jobTitle: CONFIG.brand.role,
    worksFor: { '@id': `${SITE}/#organization` },
    address: { '@type': 'PostalAddress', addressLocality: 'Siwan', addressRegion: 'Bihar', addressCountry: 'IN' },
    knowsAbout: ['Web development', 'UI/UX design', 'Website design', 'Custom web applications'],
    sameAs: [CONFIG.contact.instagramPersonalUrl],
  };
  const website = {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    name: CONFIG.brand.name,
    inLanguage: 'en-IN',
    publisher: { '@id': `${SITE}/#organization` },
  };
  if (SITE_READY) {
    org.url = `${SITE}/`;
    org.logo = `${SITE}/assets/img/logo-512.png`;
    founder.url = `${SITE}/about.html`;
    website.url = `${SITE}/`;
  }
  const graph = [org, founder, website];
  if (SITE_READY && !noindex && file !== 'index.html') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: pageTitle.split(' | ')[0], item: absolute(file) },
      ],
    });
  }
  if (hasFaq) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: CONFIG.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

// Front matter from a page source. Missing title or description is a build error.
function frontMatter(source, file) {
  const get = (name) => {
    const m = source.match(new RegExp(`<!--\\s*${name}:\\s*([\\s\\S]*?)\\s*-->`));
    return m ? m[1].trim() : '';
  };
  const title = get('title');
  const description = get('description');
  if (!title || !description) throw new Error(`${file}: missing title/description comments`);
  const keywords = get('keywords').split(',').map((k) => k.trim()).filter(Boolean);
  const noindex = /<!--\s*robots:\s*noindex\s*-->/.test(source);
  return { title, description, keywords, noindex };
}

// Adds aria-current="page" to the nav link for this page and removes build-only attributes.
function markCurrent(partial, page) {
  return partial.replace(/<a ([^>]*?)data-page="([a-z]+)"([^>]*)>/g, (_m, before, name, after) => {
    const current = name === page ? ' aria-current="page"' : '';
    return `<a ${before.trim()}${after}${current}>`.replace(/\s+>/, '>');
  });
}

function headFor({ title, description, keywords, noindex, file, page, hasFaq }) {
  const allKeywords = [...new Set([...keywords, ...SEO.keywords])].slice(0, 40).join(', ');
  const image = SITE_READY ? absolute(SEO.ogImage) : null;
  const lines = [
    '<!doctype html>',
    '<html lang="en-IN">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <meta http-equiv="Content-Security-Policy" content="${CSP}">`,
    `  <title>${escapeHtml(title)}</title>`,
    `  <meta name="description" content="${escapeHtml(description)}">`,
    `  <meta name="keywords" content="${escapeHtml(allKeywords)}">`,
    `  <meta name="author" content="${escapeHtml(SEO.author)}">`,
    `  <meta name="publisher" content="${escapeHtml(CONFIG.brand.name)}">`,
    `  <meta name="application-name" content="${escapeHtml(CONFIG.brand.name)}">`,
    `  <meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}">`,
    '  <meta name="googlebot" content="' + (noindex ? 'noindex, nofollow' : 'index, follow') + '">',
    `  <meta name="geo.region" content="${SEO.geo.region}">`,
    `  <meta name="geo.placename" content="${escapeHtml(SEO.geo.placename)}">`,
    `  <meta name="geo.position" content="${SEO.geo.position}">`,
    `  <meta name="ICBM" content="${SEO.geo.position.replace(';', ', ')}">`,
    '  <meta name="theme-color" content="#080812">',
    '  <meta name="referrer" content="strict-origin-when-cross-origin">',
    `  <meta property="og:title" content="${escapeHtml(title)}">`,
    `  <meta property="og:description" content="${escapeHtml(description)}">`,
    '  <meta property="og:type" content="website">',
    `  <meta property="og:site_name" content="${escapeHtml(CONFIG.brand.name)}">`,
    '  <meta property="og:locale" content="en_IN">',
    `  <meta name="twitter:card" content="summary_large_image">`,
    `  <meta name="twitter:title" content="${escapeHtml(title)}">`,
    `  <meta name="twitter:description" content="${escapeHtml(description)}">`,
  ];
  if (SITE_READY && !noindex) {
    lines.push(`  <link rel="canonical" href="${absolute(file)}">`);
    lines.push(`  <meta property="og:url" content="${absolute(file)}">`);
    lines.push(`  <meta property="og:image" content="${image}">`);
    lines.push('  <meta property="og:image:width" content="1200">');
    lines.push('  <meta property="og:image:height" content="630">');
    lines.push(`  <meta name="twitter:image" content="${image}">`);
  }
  if (SEO.googleSiteVerification) {
    lines.push(`  <meta name="google-site-verification" content="${escapeHtml(SEO.googleSiteVerification)}">`);
  }
  lines.push(
    '  <link rel="icon" href="favicon.ico" sizes="any">',
    '  <link rel="icon" type="image/png" sizes="32x32" href="assets/icons/favicon.png">',
    '  <link rel="apple-touch-icon" sizes="180x180" href="assets/icons/apple-touch-icon.png">',
    '  <link rel="manifest" href="assets/site.webmanifest">',
    '  <link rel="stylesheet" href="assets/css/styles.css">',
    '  <link rel="stylesheet" href="assets/css/cinematic.css">',
    `  <script type="application/ld+json">${structuredData(file, title, hasFaq, noindex)}</script>`,
    '</head>',
    `<body class="page-${page}">`,
    '<noscript><p class="note-box">This site works best with JavaScript turned on. All contact details are also listed on the Contact page.</p></noscript>',
  );
  return lines.join('\n');
}

async function build() {
  const [header, footer, assistant] = await Promise.all(
    ['header.html', 'footer.html', 'assistant.html'].map((f) => readFile(path.join(SRC, 'partials', f), 'utf8')),
  );
  const files = (await readdir(path.join(SRC, 'pages'))).filter((f) => f.endsWith('.html')).sort();
  const outputs = new Map();
  const pages = [];

  for (const file of files) {
    const page = path.basename(file, '.html');
    const source = await readFile(path.join(SRC, 'pages', file), 'utf8');
    const meta = frontMatter(source, file);
    const hasFaq = source.includes('id="faq"');
    const body = source
      .replace(/<!--\s*(title|description|keywords|robots):[\s\S]*?-->\n?/g, '')
      .replace('<!--@header-->', markCurrent(header, page))
      .replace('<!--@footer-->', footer)
      .replace('<!--@assistant-->', assistant);
    const head = headFor({ ...meta, file: `${page}.html`, page, hasFaq });
    const html = `${head}\n${body.trim()}\n<script type="module" src="assets/js/app.js"></script>\n</body>\n</html>\n`;
    outputs.set(`${page}.html`, html);
    pages.push({ file: `${page}.html`, ...meta });
  }
  return { outputs, pages };
}

// Checks every local href/src on built pages points at an existing file or an existing #anchor.
async function checkLinks(outputs) {
  const problems = [];
  const idsByPage = new Map();
  for (const [name, html] of outputs) {
    idsByPage.set(name, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  for (const [name, html] of outputs) {
    for (const m of html.matchAll(/\s(?:href|src)="([^"#]*)(?:#([^"]*))?"/g)) {
      const [, target, hash] = m;
      if (!target || /^(https?:|mailto:|tel:|upi:|data:)/.test(target)) continue;
      if (target.startsWith('#')) continue;
      const clean = target.split('?')[0];
      const exists = outputs.has(clean) || existsSync(path.join(ROOT, clean));
      if (!exists) {
        problems.push(`${name}: missing target ${target}`);
        continue;
      }
      if (hash && outputs.has(clean) && !idsByPage.get(clean)?.has(hash)) {
        problems.push(`${name}: anchor #${hash} not found in ${clean}`);
      }
    }
  }
  return problems;
}

// Search-engine text checks. Warnings only: they do not stop the build.
function seoWarnings(pages) {
  const warnings = [];
  for (const p of pages) {
    if (p.noindex) continue;
    if (p.title.length < 30 || p.title.length > 60) warnings.push(`${p.file}: title is ${p.title.length} characters (aim 30-60)`);
    if (p.description.length < 120 || p.description.length > 160) warnings.push(`${p.file}: description is ${p.description.length} characters (aim 120-160)`);
  }
  if (!SITE_READY) warnings.push(`brand.siteUrl is not set to a real domain yet: canonical, Open Graph, sitemap.xml and robots.txt use placeholders until it is`);
  if (!SEO.googleSiteVerification) warnings.push('seo.googleSiteVerification is empty: add the Search Console value, or the verification file in the root');
  return warnings;
}

function sitemapXml(pages) {
  const urls = pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${absolute(p.file)}</loc><lastmod>${today}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function robotsTxt() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
}

const { outputs, pages } = await build();
const problems = await checkLinks(outputs);
const warnings = seoWarnings(pages);

if (CHECK_ONLY) {
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log(`Link check passed for ${outputs.size} pages.`);
  if (warnings.length) console.warn(`SEO notes:\n- ${warnings.join('\n- ')}`);
} else {
  for (const [name, html] of outputs) {
    await writeFile(path.join(ROOT, name), html, 'utf8');
  }
  if (SITE_READY) {
    await writeFile(path.join(ROOT, 'sitemap.xml'), sitemapXml(pages), 'utf8');
    await writeFile(path.join(ROOT, 'robots.txt'), robotsTxt(), 'utf8');
  }
  if (problems.length) console.warn(`Warnings:\n${problems.join('\n')}`);
  if (warnings.length) console.warn(`SEO notes:\n- ${warnings.join('\n- ')}`);
  console.log(`Built ${outputs.size} pages: ${[...outputs.keys()].join(', ')}`);
}
