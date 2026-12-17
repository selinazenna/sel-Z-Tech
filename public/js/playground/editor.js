/* =========================================================
   Design canvas engine shared by the Mug, Postcard and Poster tools.
   - Elements: text & stickers, each with position, rotation, scale
   - Pointer (mouse + touch) drag, resize & rotate handles
   - Keyboard: arrows move, Delete removes, [ / ] rotate
   - Renders at any resolution for export
   ========================================================= */

/* ---------- Sticker library (100×100 SVG; `c` = chosen colour) ---------- */
export const STICKERS = {
  star:      { label: "Star", svg: (c) => `<path d="M50 6l12.6 27.3 29.9 3.3-22.3 20.2 6.2 29.4L50 71.3 23.6 86.2l6.2-29.4L7.5 36.6l29.9-3.3z" fill="${c}"/>` },
  sparkle:   { label: "Sparkle", svg: (c) => `<path d="M50 4c4 26 20 42 46 46-26 4-42 20-46 46-4-26-20-42-46-46 26-4 42-20 46-46z" fill="${c}"/>` },
  heart:     { label: "Heart", svg: (c) => `<path d="M50 88S8 62 8 34a21 21 0 0 1 42-6 21 21 0 0 1 42 6c0 28-42 54-42 54z" fill="${c}"/>` },
  hearts:    { label: "Two hearts", svg: (c) => `<path d="M38 78S8 58 8 37a15 15 0 0 1 30-4 15 15 0 0 1 30 4c0 21-30 41-30 41z" fill="${c}"/><path d="M70 58S52 46 52 33a9 9 0 0 1 18-2 9 9 0 0 1 18 2c0 13-18 25-18 25z" fill="${c}" opacity=".6"/>` },
  flower:    { label: "Flower", svg: (c) => `${[0,72,144,216,288].map(a=>`<ellipse cx="50" cy="26" rx="15" ry="22" fill="${c}" transform="rotate(${a} 50 50)"/>`).join("")}<circle cx="50" cy="50" r="13" fill="#f6d98f"/>` },
  daisy:     { label: "Daisy", svg: (c) => `${Array.from({length:12},(_, i)=>`<ellipse cx="50" cy="22" rx="7" ry="20" fill="#fff" stroke="${c}" stroke-width="2" transform="rotate(${i*30} 50 50)"/>`).join("")}<circle cx="50" cy="50" r="12" fill="${c}"/>` },
  tulip:     { label: "Tulip", svg: (c) => `<path d="M50 92V52" stroke="#4f8a5b" stroke-width="5"/><path d="M50 70c-14-2-22-10-24-20 10 2 20 8 24 20z" fill="#4f8a5b"/><path d="M30 18c8 6 12 10 20 22 8-12 12-16 20-22 4 18 0 34-20 38-20-4-24-20-20-38z" fill="${c}"/>` },
  leaf:      { label: "Leaf", svg: (c) => `<path d="M14 86C14 40 40 14 88 12c0 50-26 76-74 74z" fill="${c}"/><path d="M14 86 70 30" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>` },
  smiley:    { label: "Smiley", svg: (c) => `<circle cx="50" cy="50" r="44" fill="${c}"/><circle cx="35" cy="40" r="6" fill="#1b1b2b"/><circle cx="65" cy="40" r="6" fill="#1b1b2b"/><path d="M30 60c10 14 30 14 40 0" stroke="#1b1b2b" stroke-width="6" fill="none" stroke-linecap="round"/>` },
  wink:      { label: "Wink", svg: (c) => `<circle cx="50" cy="50" r="44" fill="${c}"/><circle cx="35" cy="40" r="6" fill="#1b1b2b"/><path d="M58 40h14" stroke="#1b1b2b" stroke-width="6" stroke-linecap="round"/><path d="M30 58c10 16 30 16 40 0z" fill="#1b1b2b"/>` },
  love:      { label: "Heart eyes", svg: (c) => `<circle cx="50" cy="50" r="44" fill="${c}"/><path d="M35 46s-11-6-11-13a6 6 0 0 1 11-2 6 6 0 0 1 11 2c0 7-11 13-11 13zM65 46s-11-6-11-13a6 6 0 0 1 11-2 6 6 0 0 1 11 2c0 7-11 13-11 13z" fill="#e0245e"/><path d="M30 60c10 14 30 14 40 0" stroke="#1b1b2b" stroke-width="6" fill="none" stroke-linecap="round"/>` },
  circle:    { label: "Circle", svg: (c) => `<circle cx="50" cy="50" r="42" fill="${c}"/>` },
  ring:      { label: "Ring", svg: (c) => `<circle cx="50" cy="50" r="38" fill="none" stroke="${c}" stroke-width="10"/>` },
  triangle:  { label: "Triangle", svg: (c) => `<path d="M50 8l44 80H6z" fill="${c}"/>` },
  hexagon:   { label: "Hexagon", svg: (c) => `<path d="M50 5l39 22.5v45L50 95 11 72.5v-45z" fill="${c}"/>` },
  diamond:   { label: "Diamond", svg: (c) => `<path d="M50 4l36 46-36 46-36-46z" fill="${c}"/>` },
  blob:      { label: "Blob", svg: (c) => `<path d="M72 14c14 10 22 30 16 48s-26 30-44 28S10 74 8 54s10-38 26-44 24-6 38 4z" fill="${c}"/>` },
  laptop:    { label: "Laptop", svg: (c) => `<rect x="18" y="20" width="64" height="44" rx="4" fill="none" stroke="${c}" stroke-width="7"/><path d="M6 76h88l-6 8H12z" fill="${c}"/>` },
  phone:     { label: "Phone", svg: (c) => `<rect x="28" y="6" width="44" height="88" rx="9" fill="none" stroke="${c}" stroke-width="7"/><circle cx="50" cy="80" r="4" fill="${c}"/>` },
  code:      { label: "Code", svg: (c) => `<path d="M32 26 10 50l22 24M68 26l22 24-22 24M58 16 42 84" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
  chip:      { label: "Chip", svg: (c) => `<rect x="24" y="24" width="52" height="52" rx="6" fill="none" stroke="${c}" stroke-width="7"/><rect x="40" y="40" width="20" height="20" fill="${c}"/><path d="M38 8v14M62 8v14M38 78v14M62 78v14M8 38h14M8 62h14M78 38h14M78 62h14" stroke="${c}" stroke-width="6" stroke-linecap="round"/>` },
  wifi:      { label: "Wi-Fi", svg: (c) => `<path d="M10 40a56 56 0 0 1 80 0M24 54a36 36 0 0 1 52 0M38 68a16 16 0 0 1 24 0" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="50" cy="82" r="6" fill="${c}"/>` },
  rocket:    { label: "Rocket", svg: (c) => `<path d="M50 6c18 12 24 34 18 58H32C26 40 32 18 50 6z" fill="${c}"/><circle cx="50" cy="36" r="8" fill="#fff"/><path d="M32 52 18 70l16-2M68 52l14 18-16-2" fill="${c}"/><path d="M40 70c0 12 10 22 10 22s10-10 10-22z" fill="#ff9a55"/>` },
  bulb:      { label: "Idea", svg: (c) => `<path d="M50 8a28 28 0 0 0-16 51v11h32V59A28 28 0 0 0 50 8z" fill="${c}"/><rect x="36" y="76" width="28" height="7" rx="3" fill="${c}"/><rect x="40" y="87" width="20" height="6" rx="3" fill="${c}"/>` },
  bolt:      { label: "Lightning", svg: (c) => `<path d="M58 4 18 56h28l-6 40 40-54H52z" fill="${c}"/>` },
  music:     { label: "Music", svg: (c) => `<path d="M38 74V20l46-10v52" stroke="${c}" stroke-width="7" fill="none"/><circle cx="28" cy="76" r="12" fill="${c}"/><circle cx="74" cy="66" r="12" fill="${c}"/>` },
  sun:       { label: "Sun", svg: (c) => `<circle cx="50" cy="50" r="20" fill="${c}"/>${Array.from({length:8},(_, i)=>`<rect x="47" y="6" width="6" height="16" rx="3" fill="${c}" transform="rotate(${i*45} 50 50)"/>`).join("")}` },
  moon:      { label: "Moon", svg: (c) => `<path d="M64 8a42 42 0 1 0 28 62A36 36 0 0 1 64 8z" fill="${c}"/>` },
  cloud:     { label: "Cloud", svg: (c) => `<path d="M28 78a20 20 0 0 1-2-40 26 26 0 0 1 50-4 22 22 0 0 1-2 44z" fill="${c}"/>` },
  crown:     { label: "Crown", svg: (c) => `<path d="M10 30l20 20 20-32 20 32 20-20-8 52H18z" fill="${c}"/>` },
  gift:      { label: "Gift", svg: (c) => `<rect x="12" y="38" width="76" height="52" rx="4" fill="${c}"/><rect x="8" y="28" width="84" height="14" rx="3" fill="${c}"/><rect x="45" y="28" width="10" height="62" fill="#fff" opacity=".7"/><path d="M50 28c-8-18-28-16-22-4 4 6 22 4 22 4zM50 28c8-18 28-16 22-4-4 6-22 4-22 4z" fill="none" stroke="${c}" stroke-width="5"/>` },
  cake:      { label: "Cake", svg: (c) => `<rect x="14" y="50" width="72" height="38" rx="6" fill="${c}"/><path d="M14 62c12 8 24-8 36 0s24-8 36 0" stroke="#fff" stroke-width="5" fill="none"/><rect x="47" y="28" width="6" height="22" fill="#f6d98f"/><path d="M50 12c6 8 6 12 0 16-6-4-6-8 0-16z" fill="#ff9a55"/>` },
  balloon:   { label: "Balloon", svg: (c) => `<ellipse cx="50" cy="38" rx="28" ry="32" fill="${c}"/><path d="M46 70h8l-4 6z" fill="${c}"/><path d="M50 76c-6 8 6 12 0 20" stroke="${c}" stroke-width="2" fill="none"/>` },
  coffee:    { label: "Coffee", svg: (c) => `<path d="M16 38h56v26a20 20 0 0 1-20 20H36a20 20 0 0 1-20-20z" fill="${c}"/><path d="M72 44h6a12 12 0 0 1 0 24h-6" stroke="${c}" stroke-width="6" fill="none"/><path d="M34 12c-6 8 6 12 0 20M50 10c-6 8 6 12 0 20" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>` },
  dots:      { label: "Dot pattern", svg: (c) => Array.from({length:16},(_, i)=>`<circle cx="${17+(i%4)*22}" cy="${17+Math.floor(i/4)*22}" r="6" fill="${c}"/>`).join("") },
  waves:     { label: "Wave pattern", svg: (c) => [20,40,60,80].map(y=>`<path d="M4 ${y}q12-12 23 0t23 0 23 0 23 0" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join("") },
  zigzag:    { label: "Zigzag", svg: (c) => [26,50,74].map(y=>`<path d="M6 ${y}l11-10 11 10 11-10 11 10 11-10 11 10 11-10 11 10" stroke="${c}" stroke-width="5" fill="none" stroke-linejoin="round"/>`).join("") },
  swirl:     { label: "Swirl", svg: (c) => `<path d="M50 50a6 6 0 0 1 12 0 12 12 0 0 1-24 0 18 18 0 0 1 36 0 24 24 0 0 1-48 0 30 30 0 0 1 60 0 36 36 0 0 1-72 0" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>` },
  burst:     { label: "Burst", svg: (c) => `<path d="${Array.from({length:24},(_, i)=>{const a=i*Math.PI/12, r=i%2?28:46;return `${i?"L":"M"}${(50+Math.cos(a)*r).toFixed(1)} ${(50+Math.sin(a)*r).toFixed(1)}`;}).join("")}z" fill="${c}"/>` },
  flourish:  { label: "Flourish", svg: (c) => `<path d="M6 50c20-20 30 20 44 0s24-20 44 0" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="${c}"/><path d="M50 40c-4-10 4-14 0-22M50 60c4 10-4 14 0 22" stroke="${c}" stroke-width="3" fill="none"/>` },
  quote:     { label: "Quote", svg: (c) => `<path d="M14 66c0-22 10-36 28-42l3 7c-10 5-14 12-14 20h12v22H14zM56 66c0-22 10-36 28-42l3 7c-10 5-14 12-14 20h12v22H56z" fill="${c}"/>` },
  zlogo:     { label: "Sel-Z signature", img: "/assets/img/brand/sel-z-signature.png" }
};

export const PALETTE = ["#ff6aa8", "#f2a9bb", "#d9479d", "#e3b45a", "#f6d98f", "#c27a4f", "#6a4533", "#01112d", "#173a70", "#9fb4e0", "#4f8a5b", "#ffffff", "#1b1b2b"];

export const FONTS = [
  { name: "Jost", css: "Jost" },
  
  { name: "Bodoni", css: "Bodoni Moda" },
  { name: "Playfair", css: "Playfair Display" },
  { name: "Great Vibes", css: "Great Vibes" },
  { name: "Pacifico", css: "Pacifico" },
  { name: "Bebas Neue", css: "Bebas Neue" },
  { name: "Space Grotesk", css: "Space Grotesk" }
];

let fontsPromise;
export function loadDesignFonts() {
  if (!document.fonts) return Promise.resolve();
  if (!fontsPromise) {
    const loads = [];
    FONTS.forEach((f) => ["400", "700", "italic 400"].forEach((w) => loads.push(document.fonts.load(`${w} 40px "${f.css}"`).catch(() => {}))));
    fontsPromise = Promise.all(loads);
  }
  return fontsPromise;
}

const imgCache = new Map();
export function stickerImage(key, color, onload) {
  const id = key + "|" + color;
  if (imgCache.has(id)) return imgCache.get(id);
  const def = STICKERS[key];
  const img = new Image();
  img.decoding = "async";
  if (def.img) img.src = def.img;
  else img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400">${def.svg(color)}</svg>`);
  img.onload = () => onload && onload();
  imgCache.set(id, img);
  return img;
}
export function stickerThumb(key, color = "#f2a9bb") {
  const def = STICKERS[key];
  if (def.img) return def.img;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${def.svg(color)}</svg>`);
}

let uid = 0;
const measureCtx = document.createElement("canvas").getContext("2d");

export class DesignCanvas {
  constructor(canvas, { width, height, background, onChange, guides, clip, foreground } = {}) {
    this.clip = clip; this.foreground = foreground;
    this.canvas = canvas;
    this.W = width; this.H = height;
    this.background = background || ((g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, width, height); });
    this.guides = guides;
    this.onChange = onChange || (() => {});
    this.onSelect = () => {};
    this.elements = [];
    this.selected = null;
    this.g = canvas.getContext("2d");
    this.mode = null;
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "application");
    canvas.setAttribute("aria-label", "Design canvas. Tap an item to select it, drag to move. Use the corner handles to resize or rotate. Arrow keys move the selected item; Delete removes it.");
    this._bind();
    this._resize();
    new ResizeObserver(() => this._resize()).observe(canvas);
    // Canvas text only uses web fonts that are already loaded — load them explicitly.
    loadDesignFonts().then(() => this.changed());
  }

  /* ----- model ----- */
  add(el) {
    const e = { id: ++uid, x: this.W / 2, y: this.H / 2, rot: 0, scale: 1, ...el };
    this.elements.push(e);
    this.select(e);
    this.changed();
    return e;
  }
  addText(props = {}) {
    return this.add({ type: "text", text: "Your text", font: "Jost", size: Math.round(this.H * 0.09), color: "#01112d", weight: 700, italic: false, align: "center", ...props });
  }
  addSticker(key, color, props = {}) {
    return this.add({ type: "sticker", key, color, size: Math.round(Math.min(this.W, this.H) * 0.22), ...props });
  }
  remove(e = this.selected) {
    if (!e) return;
    this.elements = this.elements.filter((x) => x !== e);
    if (this.selected === e) this.select(null);
    this.changed();
  }
  update(e, props) { if (!e) return; Object.assign(e, props); this.changed(); }
  bringForward(e = this.selected) { const i = this.elements.indexOf(e); if (i > -1 && i < this.elements.length - 1) { this.elements.splice(i, 1); this.elements.splice(i + 1, 0, e); this.changed(); } }
  sendBackward(e = this.selected) { const i = this.elements.indexOf(e); if (i > 0) { this.elements.splice(i, 1); this.elements.splice(i - 1, 0, e); this.changed(); } }
  clear() { this.elements = []; this.select(null); this.changed(); }
  load(elements) { this.elements = elements.map((e) => ({ id: ++uid, rot: 0, scale: 1, ...e })); this.select(null); this.changed(); }
  select(e) { this.selected = e; this.onSelect(e); this.draw(); }
  changed() { this.draw(); this.onChange(); (this.listeners || []).forEach((f) => f()); }
  subscribe(fn) { (this.listeners ||= []).push(fn); }
  serialize() { return this.elements.map(({ id, ...e }) => ({ ...e })); }

  /* ----- geometry ----- */
  fontString(e, size = e.size) { return `${e.italic ? "italic " : ""}${e.weight || 400} ${size}px "${e.font}"`; }
  lines(e) {
    measureCtx.font = this.fontString(e);
    const raw = String(e.text || "").split("\n");
    if (!e.wrap) return raw;
    const out = [];
    raw.forEach((para) => {
      const words = para.split(" "); let line = "";
      words.forEach((w) => {
        const test = line ? line + " " + w : w;
        if (measureCtx.measureText(test).width > e.wrap && line) { out.push(line); line = w; } else line = test;
      });
      out.push(line);
    });
    return out;
  }
  size(e) {
    if (e.type === "sticker") return { w: e.size, h: e.size };
    const ls = this.lines(e);
    measureCtx.font = this.fontString(e);
    const w = Math.max(20, ...ls.map((l) => measureCtx.measureText(l).width));
    return { w: e.wrap ? Math.max(w, Math.min(e.wrap, w)) : w, h: ls.length * e.size * 1.2 };
  }
  toLocal(e, px, py) {
    const dx = px - e.x, dy = py - e.y, c = Math.cos(-e.rot), s = Math.sin(-e.rot);
    return { x: (dx * c - dy * s) / e.scale, y: (dx * s + dy * c) / e.scale };
  }
  toWorld(e, lx, ly) {
    const c = Math.cos(e.rot), s = Math.sin(e.rot);
    lx *= e.scale; ly *= e.scale;
    return { x: e.x + lx * c - ly * s, y: e.y + lx * s + ly * c };
  }
  hit(px, py) {
    for (let i = this.elements.length - 1; i >= 0; i--) {
      const e = this.elements[i], { w, h } = this.size(e), l = this.toLocal(e, px, py), pad = 10 / e.scale;
      if (Math.abs(l.x) <= w / 2 + pad && Math.abs(l.y) <= h / 2 + pad) return e;
    }
    return null;
  }
  handles(e) {
    const { w, h } = this.size(e), k = this.ui(), pad = 8 / e.scale;
    return {
      resize: this.toWorld(e, w / 2 + pad, h / 2 + pad),
      rotate: this.toWorld(e, 0, -h / 2 - pad - (34 * k) / e.scale),
      del: this.toWorld(e, w / 2 + pad, -h / 2 - pad),
      top: this.toWorld(e, 0, -h / 2 - pad)
    };
  }
  ui() { return this.W / (this.canvas.clientWidth || this.W); } // logical units per CSS px

  /* ----- rendering ----- */
  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = this.canvas.clientWidth || this.W;
    const scale = (cw * dpr) / this.W;
    this.canvas.width = Math.round(this.W * scale);
    this.canvas.height = Math.round(this.H * scale);
    this.viewScale = scale;
    this.draw();
  }
  drawElement(g, e) {
    g.save();
    g.translate(e.x, e.y); g.rotate(e.rot); g.scale(e.scale, e.scale);
    if (e.type === "sticker") {
      const img = stickerImage(e.key, e.color, () => this.changed());
      if (img.complete && img.naturalWidth) {
        if (STICKERS[e.key].img) { const ar = img.naturalHeight / img.naturalWidth; g.drawImage(img, -e.size / 2, (-e.size * ar) / 2, e.size, e.size * ar); }
        else g.drawImage(img, -e.size / 2, -e.size / 2, e.size, e.size);
      }
    } else {
      const ls = this.lines(e), lh = e.size * 1.2;
      g.font = this.fontString(e);
      g.fillStyle = e.color; g.textAlign = e.align || "center"; g.textBaseline = "middle";
      const { w } = this.size(e);
      const x = e.align === "left" ? -w / 2 : e.align === "right" ? w / 2 : 0;
      if (e.shadow) { g.shadowColor = "rgba(0,0,0,.25)"; g.shadowBlur = e.size * 0.15; g.shadowOffsetY = e.size * 0.05; }
      ls.forEach((l, i) => g.fillText(l, x, (i - (ls.length - 1) / 2) * lh));
    }
    g.restore();
  }
  renderTo(g, scale = 1, { selection = false } = {}) {
    g.save();
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, this.W, this.H);
    this.background(g, this.W, this.H);
    if (this.clip) { g.save(); this.clip(g, this.W, this.H); }
    this.elements.forEach((e) => this.drawElement(g, e));
    if (this.clip) g.restore();
    if (this.foreground) this.foreground(g, this.W, this.H);
    if (selection) {
      if (this.guides) this.guides(g, this.W, this.H, this.ui());
      if (this.selected) this.drawSelection(g, this.selected);
    }
    g.restore();
  }
  drawSelection(g, e) {
    const { w, h } = this.size(e), k = this.ui(), pad = 8 / e.scale;
    g.save();
    g.translate(e.x, e.y); g.rotate(e.rot); g.scale(e.scale, e.scale);
    g.strokeStyle = "#ff6aa8"; g.lineWidth = (2 * k) / e.scale; g.setLineDash([(6 * k) / e.scale, (5 * k) / e.scale]);
    g.strokeRect(-w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2);
    g.setLineDash([]);
    g.beginPath(); g.moveTo(0, -h / 2 - pad); g.lineTo(0, -h / 2 - pad - (34 * k) / e.scale); g.stroke();
    g.restore();
    const H = this.handles(e), r = 11 * k;
    const dot = (p, fill, glyph) => {
      g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill();
      g.lineWidth = 2 * k; g.strokeStyle = "#fff"; g.stroke();
      g.fillStyle = "#fff"; g.font = `700 ${13 * k}px Jost, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(glyph, p.x, p.y + k);
    };
    dot(H.resize, "#e3b45a", "⤡"); dot(H.rotate, "#d9479d", "↻"); dot(H.del, "#1b1b2b", "×");
  }
  draw() {
    if (!this.viewScale) return;
    cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(() => this.renderTo(this.g, this.viewScale, { selection: true }));
  }
  exportCanvas(scale = 2) {
    const c = document.createElement("canvas");
    c.width = Math.round(this.W * scale); c.height = Math.round(this.H * scale);
    this.renderTo(c.getContext("2d"), scale, { selection: false });
    return c;
  }

  /* ----- interaction ----- */
  _point(ev) {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * this.W, y: ((ev.clientY - r.top) / r.height) * this.H };
  }
  _bind() {
    const c = this.canvas;
    c.addEventListener("pointerdown", (ev) => {
      const p = this._point(ev), k = this.ui(), r = 16 * k;
      const s = this.selected;
      if (s) {
        const H = this.handles(s);
        const near = (h) => Math.hypot(p.x - h.x, p.y - h.y) <= r;
        if (near(H.del)) { this.remove(s); return; }
        if (near(H.resize)) { this.mode = { type: "resize", e: s, d0: Math.hypot(p.x - s.x, p.y - s.y), s0: s.scale }; }
        else if (near(H.rotate)) { this.mode = { type: "rotate", e: s }; }
      }
      if (!this.mode) {
        const e = this.hit(p.x, p.y);
        if (e) { this.select(e); this.mode = { type: "move", e, ox: p.x - e.x, oy: p.y - e.y }; }
        else this.select(null);
      }
      if (this.mode) { c.setPointerCapture(ev.pointerId); ev.preventDefault(); }
    });
    c.addEventListener("pointermove", (ev) => {
      const p = this._point(ev);
      if (!this.mode) {
        const s = this.selected;
        let cur = this.hit(p.x, p.y) ? "move" : "default";
        if (s) { const H = this.handles(s), r = 16 * this.ui(); if (Math.hypot(p.x - H.resize.x, p.y - H.resize.y) <= r) cur = "nwse-resize"; else if (Math.hypot(p.x - H.rotate.x, p.y - H.rotate.y) <= r) cur = "grab"; else if (Math.hypot(p.x - H.del.x, p.y - H.del.y) <= r) cur = "pointer"; }
        c.style.cursor = cur; return;
      }
      const m = this.mode, e = m.e;
      if (m.type === "move") { e.x = Math.max(0, Math.min(this.W, p.x - m.ox)); e.y = Math.max(0, Math.min(this.H, p.y - m.oy)); }
      if (m.type === "resize") { e.scale = Math.max(0.15, Math.min(8, (m.s0 * Math.hypot(p.x - e.x, p.y - e.y)) / Math.max(1, m.d0))); }
      if (m.type === "rotate") {
        let a = Math.atan2(p.y - e.y, p.x - e.x) + Math.PI / 2;
        const snap = Math.round(a / (Math.PI / 12)) * (Math.PI / 12);
        if (Math.abs(a - snap) < 0.05) a = snap;
        e.rot = a;
      }
      this.changed();
    });
    const end = () => { if (this.mode) { this.mode = null; this.onSelect(this.selected); } };
    c.addEventListener("pointerup", end);
    c.addEventListener("pointercancel", end);
    c.addEventListener("keydown", (ev) => {
      const e = this.selected; if (!e) return;
      const step = ev.shiftKey ? 20 : 4;
      const map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (map[ev.key]) { e.x += map[ev.key][0]; e.y += map[ev.key][1]; this.changed(); ev.preventDefault(); }
      else if (ev.key === "Delete" || ev.key === "Backspace") { this.remove(e); ev.preventDefault(); }
      else if (ev.key === "[") { e.rot -= Math.PI / 24; this.changed(); }
      else if (ev.key === "]") { e.rot += Math.PI / 24; this.changed(); }
      else if (ev.key === "+" || ev.key === "=") { e.scale = Math.min(8, e.scale * 1.08); this.changed(); }
      else if (ev.key === "-") { e.scale = Math.max(0.15, e.scale / 1.08); this.changed(); }
      else if (ev.key === "Escape") this.select(null);
    });
  }
}

/* ---------- Watermark & download helpers ---------- */
let logoImg;
export function loadLogo() {
  if (logoImg) return Promise.resolve(logoImg);
  return new Promise((res) => { const i = new Image(); i.onload = () => { logoImg = i; res(i); }; i.onerror = () => res(null); i.src = "/assets/img/brand/sel-z-signature.png"; });
}

/** Adds an elegant grey watermark band under a design canvas and returns the new canvas. */
export async function withWatermark(src, { email = "selztech5@gmail.com", band = true, bg = "#f4f3f6" } = {}) {
  const logo = await loadLogo();
  const W = src.width, bandH = band ? Math.round(Math.max(70, W * 0.055)) : 0;
  const out = document.createElement("canvas"); out.width = W; out.height = src.height + bandH;
  const g = out.getContext("2d");
  g.fillStyle = bg; g.fillRect(0, 0, W, out.height);
  g.drawImage(src, 0, 0);
  drawWatermark(g, W, out.height, logo, email, bandH || Math.round(W * 0.06));
  return out;
}

export function drawWatermark(g, W, H, logo, email = "selztech5@gmail.com", zoneH = 80) {
  const cy = H - zoneH / 2;
  const fs = Math.max(13, Math.round(zoneH * 0.22));
  g.save();
  if (logo) {
    const lh = zoneH * 0.62, lw = lh * (logo.width / logo.height);
    g.globalAlpha = 0.28;
    try { g.filter = "grayscale(1)"; } catch {}
    g.drawImage(logo, W / 2 - lw / 2 - fs * 9.2, cy - lh / 2, lw, lh);
    g.filter = "none";
  }
  g.globalAlpha = 0.62;
  g.fillStyle = "#8a8a94";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `600 ${fs}px Jost, sans-serif`;
  g.fillText("Powered by Sel-Z-Tech", W / 2 + fs * 1.2, cy - fs * 0.62);
  g.font = `400 ${Math.round(fs * 0.86)}px Jost, sans-serif`;
  g.fillText(email, W / 2 + fs * 1.2, cy + fs * 0.66);
  g.restore();
}

/* Downloads can be gated (e.g. "create a free account to save images"). */
let downloadGuard = async () => true;
export function setDownloadGuard(fn) { downloadGuard = fn; }

export async function downloadCanvas(canvas, filename) {
  if (!(await downloadGuard())) return false;
  canvas.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, "image/png");
  return true;
}
