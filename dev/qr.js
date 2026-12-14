/* Tiny dependency-free QR Code generator (byte mode, error correction M, versions 1–5, auto mask).
   Used only by the local phone-preview page (dev/phone-qr.html). Not part of the deployed website. */

const EXP = new Array(512), LOG = new Array(256);
(() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
const gmul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function rsGenerator(deg) {
  let g = [1];
  for (let i = 0; i < deg; i++) { const n = new Array(g.length + 1).fill(0); g.forEach((c, j) => { n[j] ^= c; n[j + 1] ^= gmul(c, EXP[i]); }); g = n; }
  return g;
}
function rsRemainder(data, deg) {
  const gen = rsGenerator(deg), rem = new Array(deg).fill(0);
  for (const b of data) {
    const f = b ^ rem.shift(); rem.push(0);
    if (f) for (let i = 0; i < deg; i++) rem[i] ^= gmul(gen[i + 1], f);
  }
  return rem;
}

// Error-correction level M: [data codewords, ECC codewords per block, blocks]
const VERSIONS = { 1: [16, 10, 1], 2: [28, 16, 1], 3: [44, 26, 1], 4: [64, 18, 2], 5: [86, 24, 2] };
const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30] };

export function qrMatrix(text) {
  const bytes = [...new TextEncoder().encode(text)];
  let version = 0;
  for (const v of [1, 2, 3, 4, 5]) if (bytes.length <= VERSIONS[v][0] - 2) { version = v; break; }
  if (!version) throw new Error("Text too long for this tiny QR generator (max 84 characters).");
  const [dataCw, eccPer, blocks] = VERSIONS[version];
  const size = 17 + 4 * version;

  // ----- bit stream -----
  const bits = [];
  const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(0b0100, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8));
  put(0, Math.min(4, dataCw * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let pad = 0xec; data.length < dataCw; pad ^= 0xec ^ 0x11) data.push(pad);

  // ----- split into blocks, add ECC, interleave -----
  const per = dataCw / blocks, dBlocks = [], eBlocks = [];
  for (let i = 0; i < blocks; i++) { const d = data.slice(i * per, (i + 1) * per); dBlocks.push(d); eBlocks.push(rsRemainder(d, eccPer)); }
  const out = [];
  for (let i = 0; i < per; i++) dBlocks.forEach((b) => out.push(b[i]));
  for (let i = 0; i < eccPer; i++) eBlocks.forEach((b) => out.push(b[i]));

  // ----- matrix with function patterns -----
  const mod = Array.from({ length: size }, () => new Array(size).fill(false));
  const fn = Array.from({ length: size }, () => new Array(size).fill(false));
  const setF = (x, y, dark) => { if (x >= 0 && y >= 0 && x < size && y < size) { mod[y][x] = dark; fn[y][x] = true; } };
  for (let i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]])
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); setF(cx + dx, cy + dy, d !== 2 && d !== 4); }
  const al = ALIGN[version];
  al.forEach((ax, i) => al.forEach((ay, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  const drawFormat = (mask) => {
    let rem = mask; // ECC level M = 00, so data = mask
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const fb = ((mask << 10) | rem) ^ 0x5412, bit = (i) => ((fb >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) setF(8, i, bit(i));
    setF(8, 7, bit(6)); setF(8, 8, bit(7)); setF(7, 8, bit(8));
    for (let i = 9; i < 15; i++) setF(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) setF(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) setF(8, size - 15 + i, bit(i));
    setF(8, size - 8, true);
  };
  drawFormat(0);

  // ----- place data bits (zig-zag) -----
  let k = 0; const total = out.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
      if (!fn[y][x] && k < total) { mod[y][x] = ((out[k >>> 3] >>> (7 - (k & 7))) & 1) !== 0; k++; }
    }
  }

  // ----- choose the best mask -----
  const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0];
  const penalty = (m) => {
    let p = 0, dark = 0;
    const lines = [];
    for (let i = 0; i < size; i++) { lines.push(m[i].map(Number)); lines.push(m.map((r) => Number(r[i]))); }
    for (const ln of lines) {
      let run = 1;
      for (let i = 1; i <= size; i++) { if (i < size && ln[i] === ln[i - 1]) run++; else { if (run >= 5) p += 3 + (run - 5); run = 1; } }
      const s = ln.join("");
      for (const pat of ["10111010000", "00001011101"]) { let at = s.indexOf(pat); while (at !== -1) { p += 40; at = s.indexOf(pat, at + 1); } }
    }
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
    m.forEach((r) => r.forEach((c) => { if (c) dark++; }));
    p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
    return p;
  };
  let best = null, bestMask = 0, bestPen = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const m = mod.map((r) => r.slice());
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASKS[mask](x, y)) m[y][x] = !m[y][x];
    const p = penalty(m);
    if (p < bestPen) { bestPen = p; best = m; bestMask = mask; }
  }
  // write the chosen mask's format bits
  drawFormat(bestMask);
  const fmtMod = mod; // format modules were drawn into `mod`; copy them into the masked matrix
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (fn[y][x]) best[y][x] = fmtMod[y][x];
  return best;
}

/** SVG string with a white quiet zone. */
export function qrSvg(text, { scale = 10, border = 4, dark = "#01112d", light = "#ffffff" } = {}) {
  const m = qrMatrix(text), n = m.length + border * 2;
  let d = "";
  m.forEach((row, y) => row.forEach((c, x) => { if (c) d += `M${x + border},${y + border}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n * scale}" height="${n * scale}" shape-rendering="crispEdges" role="img" aria-label="QR code for ${text.replace(/[<>&"]/g, "")}"><rect width="${n}" height="${n}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}
