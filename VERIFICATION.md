# Verification status

Checked in this build environment (headless Chromium, Node 22, Python). Live services were not reachable from the build sandbox, so those items are marked NOT VERIFIED.

## Passed

| Check | How | Result |
| --- | --- | --- |
| Unit tests (validation, honeypot, sanitising, UPI URI, WhatsApp URL, mailto, Gmail compose URL, submit guard, form-service client (success only on HTTP 200), timeouts, network errors, not-configured state, ₹49 wording, UPI QR size) | `npm test` | 19 / 19 pass |
| Build and internal links, anchors and file targets for 7 pages | `npm run check` | Pass |
| QR encoder versions 1 to 6 decoded back to the same text | OpenCV WeChat decoder (`tests/qr_verify.py`) | All renderings decode exactly (earlier run: 23 of 23) |
| Each page loads with HTTP 200 and no console or page errors | Headless Chromium, desktop 1280px and phone 390px | Pass |
| No horizontal scroll on any page at 390px | Headless Chromium | Pass |
| Header, footer, assistant and one h1 on each page | Headless Chromium | Pass |
| Services: 8 cards; Get a Quote prefills the contact form | Headless Chromium | Pass |
| Projects: 4 live demo links open in a new tab; the APK Builder card is a blurred teaser with no demo link | Headless Chromium | Pass |
| Support: UPI ID shown; copy button shows confirmation; UPI QR rendered; upi:// link correct; Buy Me a Coffee shows "Coming soon" while unset | Headless Chromium | Pass |
| Assistant: welcome text, 7 menu options, website enquiry questions, name validation, invalid email rejected, editable summary, submit without email configured shows "not set up" (no false success), timestamps on messages | Headless Chromium, 390px | Pass |
| Collaboration form: empty submit lists invalid fields; complete form shows "not connected" and never a success message | Headless Chromium | Pass |
| Contact form and assistant: open a pre-filled Gmail draft addressed to dsxproduction45@gmail.com, and never claim it was sent | Headless Chromium (Gmail stubbed) | Pass |

## Not verified (must be checked by you)

* **Real email delivery.** Applications need your Formspree endpoint (`EMAIL-SETUP.md`). Gmail drafts need a person to press Send. No real message was sent during testing.
* **Formspree live endpoint** (`https://formspree.io/f/xrppyddj`) is set, but it was tested only with a stubbed service response (200 and 500). No real application was sent, so send one test from the Collaborate page and check the email arrives at dsxproduction45@gmail.com.
* **Live project demos.** The four demo URLs were not opened from the sandbox. Check each one.
* **Real phones and browsers.** Tests used emulated viewports in one Chromium build. Test on at least one Android phone and one iPhone, and in Firefox or Safari.
* **Reduced motion and the custom cursor** on a real desktop with a mouse. The browser check ran with reduced motion emulated.
* **UPI QR in a UPI app.** The QR was decoded with OpenCV, not with a real payment app. Scan it in a UPI app before going live.
* **Hosting.** GitHub Pages and Netlify deployments were not created from here.
* **Buy Me a Coffee.** Not configured; the page shows "Coming soon" until a URL is set.
* **Testimonials.** Disabled on purpose. No client quotes were invented.
