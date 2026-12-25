// Random-length strings across every supported version (1-6), plus the real UPI URI.
import { writeFileSync } from 'node:fs';
import { encodeQr } from '../assets/js/lib/qr.js';
import { buildUpiUri } from '../assets/js/lib/validate.js';
let seed = 12345;
const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 :/@.?=&%-_';
const texts = [];
for (let len = 1; len <= 106; len += 5) {
  let t = '';
  for (let i = 0; i < len; i++) t += alphabet[Math.floor(rnd() * alphabet.length)];
  texts.push(t);
}
texts.push(buildUpiUri({ upiId: 'sandipsrivastava5548@okhdfcbank', payeeName: 'DSX Production', currency: 'INR' }));
const out = texts.map((text) => {
  const q = encodeQr(text);
  return { text, size: q.size, rows: q.modules.map((r) => r.map((c) => (c ? 1 : 0))) };
});
writeFileSync(process.argv[2], JSON.stringify(out));
console.log('matrices:', out.length, 'sizes:', [...new Set(out.map((o) => o.size))].join(','));
