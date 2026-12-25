// Minimal QR Code encoder (ISO/IEC 18004), byte mode, error correction level M,
// versions 1-6 (up to 106 bytes). Used for the UPI payment QR code.
// Runs fully in the browser with no network call, and is verified by decoding
// its output with OpenCV in tests/qr_verify.py.

// Error-correction table for level M: [ecCodewordsPerBlock, [[blockCount, dataCodewordsPerBlock], ...]]
const EC_M = {
  1: [10, [[1, 16]]],
  2: [16, [[1, 28]]],
  3: [26, [[1, 44]]],
  4: [18, [[2, 32]]],
  5: [24, [[2, 43]]],
  6: [16, [[4, 27]]],
};
const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34] };
const MAX_VERSION = 6;

// ---- GF(256) and Reed-Solomon ----
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

function gmul(a, b) {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

// Generator polynomial coefficients without the leading term (degree = ecLen).
function rsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gmul(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = gmul(root, 0x02);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = new Array(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    divisor.forEach((coef, i) => {
      result[i] ^= gmul(coef, factor);
    });
  }
  return result;
}

// ---- helpers ----
function dataCodewords(version) {
  return EC_M[version][1].reduce((sum, [count, perBlock]) => sum + count * perBlock, 0);
}

function totalCodewords(version) {
  const ecLen = EC_M[version][0];
  return dataCodewords(version) + ecLen * EC_M[version][1].reduce((s, [c]) => s + c, 0);
}

function chooseVersion(byteLength) {
  for (let v = 1; v <= MAX_VERSION; v++) {
    const bitsNeeded = 4 + 8 + byteLength * 8; // mode + 8-bit count + data
    if (bitsNeeded <= dataCodewords(v) * 8) return v;
  }
  throw new Error('QR: text is too long for this encoder (max 106 bytes).');
}

function buildDataCodewords(bytes, version) {
  const capacityBits = dataCodewords(version) * 8;
  const bits = [];
  const push = (value, count) => {
    for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4); // byte mode
  push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  push(0, Math.min(4, capacityBits - bits.length)); // terminator
  while (bits.length % 8 !== 0) bits.push(0);
  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let k = 0; k < 8; k++) v = (v << 1) | bits[i + k];
    codewords.push(v);
  }
  for (let pad = 0; codewords.length < capacityBits / 8; pad++) {
    codewords.push(pad % 2 === 0 ? 0xec : 0x11);
  }
  return codewords;
}

function interleave(version, dataCw) {
  const ecLen = EC_M[version][0];
  const blocks = [];
  let offset = 0;
  for (const [count, perBlock] of EC_M[version][1]) {
    for (let i = 0; i < count; i++) {
      blocks.push(dataCw.slice(offset, offset + perBlock));
      offset += perBlock;
    }
  }
  const divisor = rsDivisor(ecLen);
  const ecBlocks = blocks.map((b) => rsRemainder(b, divisor));
  const out = [];
  const maxData = Math.max(...blocks.map((b) => b.length));
  for (let i = 0; i < maxData; i++) for (const b of blocks) if (i < b.length) out.push(b[i]);
  for (let i = 0; i < ecLen; i++) for (const e of ecBlocks) out.push(e[i]);
  return out;
}

// ---- matrix construction ----
function createMatrix(version) {
  const size = 17 + 4 * version;
  const dark = Array.from({ length: size }, () => new Array(size).fill(false));
  const isFunction = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x, y, value) => {
    dark[y][x] = value;
    isFunction[y][x] = true;
  };

  const drawFinder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        set(x, y, dist !== 2 && dist !== 4);
      }
    }
  };
  drawFinder(3, 3);
  drawFinder(size - 4, 3);
  drawFinder(3, size - 4);

  for (let i = 8; i < size - 8; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }

  const centers = ALIGN[version];
  for (const cy of centers) {
    for (const cx of centers) {
      const overlapsFinder =
        (cx === 6 && cy === 6) || (cx === 6 && cy === centers[centers.length - 1]) ||
        (cy === 6 && cx === centers[centers.length - 1]);
      if (overlapsFinder) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }

  // Reserve format information areas and set the fixed dark module.
  for (let i = 0; i < 9; i++) {
    if (!isFunction[8][i]) set(8, i, false);
    if (!isFunction[i][8]) set(i, 8, false);
  }
  for (let i = 0; i < 8; i++) {
    set(size - 1 - i, 8, false);
    set(8, size - 1 - i, false);
  }
  set(8, size - 8, true);

  return { size, dark, isFunction };
}

const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x, y) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function placeData(m, codewords) {
  const { size, dark, isFunction } = m;
  const totalBits = codewords.length * 8;
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFunction[y][x] && i < totalBits) {
          dark[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i++;
        }
      }
    }
  }
}

function applyMask(m, mask) {
  const { size, dark, isFunction } = m;
  const copy = dark.map((row) => row.slice());
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!isFunction[y][x] && MASKS[mask](x, y)) copy[y][x] = !copy[y][x];
    }
  }
  return copy;
}

// Format information: ECC level M = 0b00, then 3-bit mask id, BCH(15,5) and XOR 0x5412.
function formatBits(mask) {
  const data = (0b00 << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}

function drawFormat(dark, size, mask) {
  const bits = formatBits(mask);
  const bit = (i) => ((bits >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) dark[i][8] = bit(i);
  dark[7][8] = bit(6);
  dark[8][8] = bit(7);
  dark[8][7] = bit(8);
  for (let i = 9; i < 15; i++) dark[8][14 - i] = bit(i);
  for (let i = 0; i < 8; i++) dark[8][size - 1 - i] = bit(i);
  for (let i = 8; i < 15; i++) dark[size - 15 + i][8] = bit(i);
  dark[size - 8][8] = true;
}

// Penalty score (ISO 18004 rules N1-N4). Lower is better.
function penalty(dark, size) {
  let score = 0;
  const lines = [];
  for (let i = 0; i < size; i++) {
    lines.push(dark[i]);
    lines.push(dark.map((row) => row[i]));
  }
  for (const line of lines) {
    let run = 1;
    for (let i = 1; i < size; i++) {
      if (line[i] === line[i - 1]) {
        run++;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
    const p1 = [true, false, true, true, true, false, true, false, false, false, false];
    const p2 = [false, false, false, false, true, false, true, true, true, false, true];
    for (let i = 0; i + 11 <= size; i++) {
      let m1 = true;
      let m2 = true;
      for (let k = 0; k < 11; k++) {
        if (line[i + k] !== p1[k]) m1 = false;
        if (line[i + k] !== p2[k]) m2 = false;
      }
      if (m1 || m2) score += 40;
    }
  }
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = dark[y][x];
      if (c === dark[y][x + 1] && c === dark[y + 1][x] && c === dark[y + 1][x + 1]) score += 3;
    }
  }
  let darkCount = 0;
  for (const row of dark) for (const c of row) if (c) darkCount++;
  const total = size * size;
  const k = Math.ceil(Math.abs(darkCount * 20 - total * 10) / total) - 1;
  score += 10 * k;
  return score;
}

/**
 * Encodes text as a QR code matrix.
 * @returns {{ size: number, modules: boolean[][] }} modules[y][x] === true means a dark module.
 */
export function encodeQr(text) {
  const bytes = new TextEncoder().encode(text);
  const version = chooseVersion(bytes.length);
  const codewords = interleave(version, buildDataCodewords(bytes, version));
  if (codewords.length !== totalCodewords(version)) throw new Error('QR: internal codeword mismatch');

  const base = createMatrix(version);
  placeData(base, codewords);

  let best = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const masked = applyMask({ ...base, dark: base.dark.map((r) => r.slice()) }, mask);
    drawFormat(masked, base.size, mask);
    const s = penalty(masked, base.size);
    if (s < bestScore) {
      bestScore = s;
      best = masked;
    }
  }
  return { size: base.size, modules: best };
}

/** Renders a matrix to an SVG string (quiet zone included). Pure string output, no user HTML. */
export function qrToSvg(qr, { border = 4, moduleSize = 1 } = {}) {
  const n = qr.size + border * 2;
  let path = '';
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (qr.modules[y][x]) path += `M${x + border},${y + border}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n * moduleSize}" height="${n * moduleSize}" shape-rendering="crispEdges" role="img" aria-label="UPI payment QR code"><rect width="100%" height="100%" fill="#ffffff"/><path fill="#080812" d="${path}"/></svg>`;
}

// Exposed for tests: the final interleaved codeword stream for a text (data + error correction).
export function codewordsForTest(text) {
  const bytes = new TextEncoder().encode(text);
  const version = chooseVersion(bytes.length);
  return { version, codewords: interleave(version, buildDataCodewords(bytes, version)) };
}
