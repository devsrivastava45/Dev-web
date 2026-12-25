// Support section: copy the UPI ID, show a UPI QR code and a upi:// pay link,
// and an optional Buy Me a Coffee link. The QR encodes exactly the same
// upi:// address as the link, built from CONFIG.support by buildUpiUri().

import { CONFIG } from './config.js';
import { buildUpiUri } from './lib/validate.js';
import { encodeQr, qrToSvg } from './lib/qr.js';

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to the selection-based fallback
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.append(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

export function initSupport() {
  const section = document.getElementById('support');
  if (!section) return;

  const upiId = CONFIG.support.upiId;
  const upiUri = buildUpiUri({
    upiId,
    payeeName: CONFIG.support.payeeName,
    currency: CONFIG.support.currency,
  });

  const idNode = document.getElementById('upi-id');
  if (idNode) idNode.textContent = upiId;

  const copyBtn = document.getElementById('copy-upi');
  const copyStatus = document.getElementById('copy-status');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(upiId);
      if (copyStatus) {
        copyStatus.textContent = ok
          ? 'UPI ID copied to your clipboard.'
          : 'Could not copy automatically. Please select the UPI ID and copy it manually.';
      }
    });
  }

  const payLink = document.getElementById('upi-link');
  if (payLink) payLink.setAttribute('href', upiUri);

  // The QR is generated from the same upi:// string as the link above.
  // qrToSvg only emits numeric coordinates, so inserting its markup is safe.
  const qrBox = document.getElementById('upi-qr');
  if (qrBox) {
    try {
      const qr = encodeQr(upiUri);
      qrBox.innerHTML = qrToSvg(qr, { border: 2 });
      const svg = qrBox.querySelector('svg');
      if (svg) {
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', `UPI QR code for ${CONFIG.support.payeeName}`);
        svg.setAttribute('class', 'qr-svg');
      }
    } catch {
      qrBox.textContent = 'QR code unavailable. Please use the UPI ID above.';
    }
  }

  // Buy Me a Coffee: only shown as a link when a real URL has been set in config.js.
  const bmcUrl = CONFIG.support.buyMeACoffeeUrl;
  const bmcLink = document.getElementById('bmc-link');
  const bmcSoon = document.getElementById('bmc-soon');
  if (bmcUrl && /^https:\/\//.test(bmcUrl)) {
    if (bmcLink) {
      bmcLink.setAttribute('href', bmcUrl);
      bmcLink.setAttribute('target', '_blank');
      bmcLink.setAttribute('rel', 'noopener noreferrer');
      bmcLink.hidden = false;
    }
    if (bmcSoon) bmcSoon.hidden = true;
  } else {
    if (bmcLink) bmcLink.hidden = true;
    if (bmcSoon) bmcSoon.hidden = false;
  }
}
