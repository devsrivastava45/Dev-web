import { writeFileSync } from 'node:fs';
import { encodeQr } from '../assets/js/lib/qr.js';
const texts = ['HELLO WORLD', 'HI', 'A', '12345', 'hello', 'DSX', 'x', 'upi://pay?pa=a@b', 'abcdefghijklmn', 'abcdefghijklmnopqr'];
const out = texts.map((t) => ({ text: t, size: encodeQr(t).size, rows: encodeQr(t).modules.map((r) => r.map((c) => (c ? 1 : 0))) }));
writeFileSync(process.argv[2], JSON.stringify(out));
console.log(out.map((o) => `${o.size}:${o.text.length}`).join(' '));
