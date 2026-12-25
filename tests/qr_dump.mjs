// Dumps QR matrices as JSON so an independent decoder (OpenCV) can read them back.
import { writeFileSync } from 'node:fs';
import { encodeQr } from '../assets/js/lib/qr.js';
import { buildUpiUri } from '../assets/js/lib/validate.js';
const samples = [
  'HELLO WORLD',
  'https://dsxproduction.example/test',
  buildUpiUri({ upiId: 'sandipsrivastava5548@okhdfcbank', payeeName: 'DSX Production', currency: 'INR' }),
  'x'.repeat(60),
  'The quick brown fox jumps over the lazy dog, DSX Production!',
];
const out = samples.map((text) => ({ text, ...encodeQr(text), modules: undefined, rows: encodeQr(text).modules.map((r) => r.map((c) => (c ? 1 : 0))) }));
writeFileSync(process.argv[2], JSON.stringify(out.map(({ text, size, rows }) => ({ text, size, rows }))));
console.log('wrote', out.length, 'matrices; sizes:', out.map((o) => o.size).join(','));
