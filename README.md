# DSX Production — Website

Static website for DSX Production, built with plain HTML, CSS and vanilla JavaScript.
No backend, no database, no paid APIs, no build framework needed to host it.
Works on GitHub Pages and Netlify.

## Folder layout

| Path | What it is |
| --- | --- |
| `index.html`, `about.html`, `services.html`, `projects.html`, `pricing.html`, `contact.html`, `collaborate.html` | Built pages served to visitors (generated, do not edit by hand) |
| `src/pages/*.html` | Page sources: edit these, then run the build |
| `src/partials/` | Shared header, footer and assistant markup |
| `tools/build.mjs` | Builds `src/` into the root pages and checks internal links |
| `assets/js/config.js` | **Central settings**: contact details, UPI, social links, projects, pricing, email and form settings |
| `assets/js/assistant-content.js` | **Assistant questions, replies and menu**, all editable text |
| `assets/js/assistant.js` | Assistant behaviour (typing, bubbles, timestamps, summary, submit) |
| `assets/js/forms.js` | Contact and collaboration forms |
| `assets/js/support.js` | UPI ID copy button, UPI QR code, Buy Me a Coffee state (Support section) |
| `assets/js/dock.js` | Draggable DSX AI and Instagram buttons (position remembered in the browser only) |
| `assets/js/cinematic.js` | Scroll progress, pointer light, card tilt and magnetic buttons (skipped on touch and reduced motion) |
| `assets/css/cinematic.css` | Latest design layer: cinematic hero, typography motion, marquee, cards, phone and desktop layout |
| `assets/img/uploads/` | Your own project and service photos (see the README.txt inside) |
| `assets/js/render.js` | Services, projects, pricing and stats cards built from `config.js` |
| `assets/js/lib/` | Pure helpers: validation, form-service client, Gmail link builder, QR encoder |
| `assets/css/styles.css` | Design system (dark palette, glass cards, neon glow, responsive layout, reduced-motion rules) |
| `tests/` | Unit tests and headless browser check |
| `DEPLOY.md`, `EMAIL-SETUP.md`, `VERIFICATION.md` | Deployment, email setup and verification status |

## Editing content

* **Contact details, UPI, Instagram, WhatsApp message, pricing, projects**: `assets/js/config.js`.
* **Buy me a coffee** (Support section on the home page): the amount (`support.coffeeAmount`, ₹19) and the note (`support.coffeeNote`) in `config.js`. The button opens the UPI app with the UPI ID from the same file.
* **Your photos**: put images in `assets/img/uploads/projects/` and `assets/img/uploads/services/` using the names listed in `assets/img/uploads/README.txt`. Each project and service in `config.js` has an `image` path. A missing file falls back to the built-in artwork.
* **DSX AI chat**: the guided helper's wording is in `assets/js/assistant-content.js`. The floating AI face and Instagram button are in `src/partials/assistant.html`; visitors can drag them anywhere on screen. Any element with `data-open-assistant` opens the chat.
* **Assistant wording and questions**: `assets/js/assistant-content.js`.
* **Page text**: edit `src/pages/<page>.html`, then run `node tools/build.mjs`.
* Do not put invented clients, testimonials, awards or URLs in the site. Testimonials are off until real, permitted quotes are added and `testimonials.enabled` is set to `true`.

## Running locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Contact, DSX AI and collaboration enquiries are sent automatically through a Formspree endpoint, described in `EMAIL-SETUP.md`. Until it is connected, a pre-filled Gmail draft is offered instead. The site never claims a message was sent unless the form service confirms it.

## Tests

```bash
npm test          # unit tests for validation, UPI and WhatsApp links, Gmail links, form-service client, QR encoder
npm run check     # builds in memory and verifies every internal link and anchor
```

The headless browser check (`tests/browser-check.mjs`) needs a running local server and Playwright. See `VERIFICATION.md`.

## Placeholders to replace before going live

| Where | Placeholder | Why |
| --- | --- | --- |
| `config.js` → `brand.siteUrl` | `https://YOUR-DOMAIN-HERE` | Site address |
| `robots.txt`, `sitemap.xml` | `YOUR-DOMAIN-HERE` | Replace with the live domain |
| `config.js` → `testimonials` | disabled | Add real, permitted quotes only |

## Security and privacy notes

* The site holds no secret keys. The form endpoint is public by design. Never put a password or private key in the site.
* No `eval()`, no inline scripts, no inline `style` attributes. Content security policy is set in each page and in `netlify.toml`.
* Application details are not written to localStorage or cookies.
* The forms do not ask for passwords, ID documents, bank details, exact home addresses or date of birth.
* A hidden honeypot field silently rejects simple bots. Double submission is blocked while sending and for 30 seconds after a success.
