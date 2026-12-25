# Deploying the DSX Production website

The site is plain static files. The project root is the published folder.

## Before you deploy

1. Run `node tools/build.mjs` after any change in `src/`.
2. Run `npm test` and `npm run check`.
3. Replace the placeholders listed in `README.md`.
4. Set up the Formspree form for applications (`EMAIL-SETUP.md`).

## GitHub Pages

1. Create a repository (for example `dsx-production`) and push this folder to it.
2. Settings → Pages → Build and deployment → Source: **Deploy from a branch**; Branch: `main`, folder: `/ (root)`.
3. The empty `.nojekyll` file tells GitHub Pages to serve the files as they are.
4. Your site is at `https://<user>.github.io/<repo>/`. For a root domain, add a custom domain under Pages settings.
5. Update `siteUrl` in `config.js`, `robots.txt` and `sitemap.xml`. Asset and page links are relative, so they also work from a sub-path.

## Netlify

1. Netlify → Add new site → Import from Git (or drag and drop the folder).
2. Build command: leave empty. Publish directory: `.` (already set in `netlify.toml`).
3. `netlify.toml` adds security headers and a Content-Security-Policy.
4. Add a custom domain under Domain management, then update `siteUrl`, `robots.txt` and `sitemap.xml`.

## After deploying: manual checks

* Open every page on a phone and on a desktop.
* Press every button and link once, including Live Demo links (they open other sites).
* Send one test enquiry and one test application, and confirm the email arrives with the correct Reply-To address.
* Scan the UPI QR code with a UPI app and check that it shows DSX Production with the right UPI ID. Do not complete a payment to test it.
