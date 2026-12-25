# Email setup

The website uses two routes. Neither needs a backend or a secret key.

## How enquiries reach you

Three places send email to `dsxproduction45@gmail.com` automatically, through one Formspree form:

* the **Contact** page form ("Send enquiry"),
* the **DSX AI** chat ("Send automatically" at the end of the enquiry),
* the **Collaborate** page application.

The visitor's own email address is set as the reply address, so replying in Gmail goes straight to them. A phone or WhatsApp number is included when the visitor gives one.

If the form service is not connected yet, or a send fails, the visitor is offered a pre-filled Gmail draft (and WhatsApp in the chat). The site never says a message was sent unless Formspree confirms it.

## One-time setup (Formspree)

### 1. Create the form

1. Sign up at formspree.io with `dsxproduction45@gmail.com`, then confirm the email.
2. Create a new form. Its recipient must be `dsxproduction45@gmail.com`, so all enquiries and applications arrive there.
3. Copy the form endpoint, which looks like `https://formspree.io/f/xxxxxxxx`.

### 2. Put the endpoint in the site

Edit `assets/js/config.js`:

```js
delivery: {
  recipient: 'dsxproduction45@gmail.com',
  applicationEndpoint: 'https://formspree.io/f/xxxxxxxx',   // your endpoint
  ...
}
```

Until the endpoint has no `YOUR_` placeholder, the application form says applications are not yet connected. It never claims a success in that state.

The Content Security Policy already allows `https://formspree.io`. If you use another service, change `connect-src` in `tools/build.mjs` and `netlify.toml`, then run `node tools/build.mjs`.

### 3. Test

1. Submit one test application from the Collaborate page.
2. Confirm the email arrives at `dsxproduction45@gmail.com`, and that Reply-To is the test sender's address.
3. Confirm the page shows the success message only after the email arrives. A failure should show the error message.

## Privacy

* Only the form endpoint URL is in the browser. It is public by design and is not a secret.
* Application details are not stored in localStorage or cookies.
* The form asks for no passwords, ID documents, bank details, exact home addresses or dates of birth.
