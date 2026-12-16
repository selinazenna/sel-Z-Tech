/* Reusable tool panels for DesignCanvas-based studios. */
import { STICKERS, PALETTE, FONTS, stickerThumb } from "./editor.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function swatchRow(colors, current, attr) {
  return `<div class="swatches">${colors.map((c) => `<button type="button" class="swatch" style="background:${c}" ${attr}="${c}" aria-label="Colour ${c}" aria-pressed="${c === current}"></button>`).join("")}</div>`;
}

/**
 * Builds: Add text · Stickers · Selected item panels.
 * @param {HTMLElement} host  container for the panels
 * @param {DesignCanvas} dc
 * @param {object} o  { prefix, textDefaults, stickerColor }
 */
export function buildPanels(host, dc, o = {}) {
  const p = o.prefix || "st";
  let stickerColor = o.stickerColor || "#ff6aa8";
  host.insertAdjacentHTML("beforeend", `
    <div class="tool-group">
      <h4>Add text</h4>
      <div class="field"><label for="${p}-text" class="sr-only">Text</label><input class="input" id="${p}-text" maxlength="80" placeholder="Type a name or message"></div>
      <button type="button" class="btn btn-ghost btn-sm" id="${p}-addtext" style="width:100%">+ Add text</button>
    </div>
    <div class="tool-group">
      <h4>Stickers &amp; icons</h4>
      <div class="field"><span class="label">Sticker colour</span>${swatchRow(PALETTE, stickerColor, "data-scolor")}</div>
      <div class="sticker-grid" id="${p}-stickers">
        ${Object.entries(STICKERS).map(([k, s]) => `<button type="button" class="sticker-btn" data-sticker="${k}" title="${s.label}" aria-label="Add ${s.label} sticker"><img alt="" src="${stickerThumb(k, stickerColor)}"></button>`).join("")}
      </div>
    </div>
    <div class="tool-group" id="${p}-sel" hidden>
      <h4>Selected item</h4>
      <div id="${p}-sel-body"></div>
      <div class="row" style="margin-top:12px">
        <button type="button" class="btn btn-ghost btn-sm" data-act="back" title="Send backward">Back</button>
        <button type="button" class="btn btn-ghost btn-sm" data-act="front" title="Bring forward">Front</button>
        <button type="button" class="btn btn-ghost btn-sm" data-act="delete" style="border-color:rgba(255,123,138,.5)">Delete</button>
      </div>
    </div>
    <p class="stage-hint" style="margin:0">Tip: drag items to move them. Use <b style="color:#ffc93c">⤡</b> to resize, <b style="color:#d9479d">↻</b> to rotate and <b>×</b> to delete. Keyboard: arrows, [ ], + −, Delete.</p>`);

  const $ = (sel) => host.querySelector(sel);
  const textInput = $(`#${p}-text`);
  const addText = () => {
    const t = textInput.value.trim() || "Your text";
    const e = dc.addText({ text: t, ...(o.textDefaults || {}) });
    // stagger new items so they don't stack exactly
    e.y += ((dc.elements.length % 4) - 1.5) * dc.H * 0.06;
    dc.changed();
    textInput.value = "";
    dc.canvas.focus({ preventScroll: true });
  };
  $(`#${p}-addtext`).addEventListener("click", addText);
  textInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addText(); } });

  host.querySelectorAll("[data-scolor]").forEach((b) => b.addEventListener("click", () => {
    stickerColor = b.dataset.scolor;
    host.querySelectorAll("[data-scolor]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    host.querySelectorAll("[data-sticker] img").forEach((img) => (img.src = stickerThumb(img.parentElement.dataset.sticker, stickerColor)));
    if (dc.selected?.type === "sticker") dc.update(dc.selected, { color: stickerColor });
  }));
  $(`#${p}-stickers`).addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-sticker]"); if (!b) return;
    const e = dc.addSticker(b.dataset.sticker, stickerColor, o.stickerDefaults || {});
    e.x += (Math.random() - 0.5) * dc.W * 0.3; e.y += (Math.random() - 0.5) * dc.H * 0.3; dc.changed();
  });

  const selBox = $(`#${p}-sel`), selBody = $(`#${p}-sel-body`);
  selBox.addEventListener("click", (ev) => {
    const a = ev.target.closest("[data-act]")?.dataset.act;
    if (a === "delete") dc.remove();
    if (a === "front") dc.bringForward();
    if (a === "back") dc.sendBackward();
  });

  let lastSel = null;
  dc.onSelect = (e) => {
    selBox.hidden = !e;
    if (!e) { lastSel = null; return; }
    if (e === lastSel && selBody.contains(document.activeElement)) { syncSliders(e); return; }
    lastSel = e;
    const deg = Math.round(((e.rot * 180) / Math.PI) % 360);
    selBody.innerHTML = e.type === "text" ? `
      <div class="field"><label for="${p}-etext">Text</label><textarea class="input" id="${p}-etext" rows="2" style="min-height:64px">${esc(e.text)}</textarea></div>
      <div class="field"><label for="${p}-efont">Font</label><select class="input" id="${p}-efont">${FONTS.map((f) => `<option value="${f.css}" ${f.css === e.font ? "selected" : ""}>${f.name}</option>`).join("")}</select></div>
      <div class="field"><span class="label">Text colour</span><div class="row">${swatchRow(PALETTE.slice(0, 12), e.color, "data-tcolor")}<input type="color" id="${p}-ecolor" value="${toHex(e.color)}" aria-label="Custom text colour"></div></div>
      <div class="field"><label for="${p}-esize">Size</label><input type="range" id="${p}-esize" min="12" max="${Math.round(dc.H * 0.3)}" value="${e.size}"></div>
      <div class="row" style="margin-bottom:12px"><button type="button" class="opt-btn" data-tog="bold" aria-pressed="${(e.weight || 400) >= 700}">Bold</button><button type="button" class="opt-btn" data-tog="italic" aria-pressed="${!!e.italic}">Italic</button><button type="button" class="opt-btn" data-tog="shadow" aria-pressed="${!!e.shadow}">Shadow</button></div>
      <div class="field"><label for="${p}-erot">Rotation</label><input type="range" id="${p}-erot" min="-180" max="180" value="${deg}"></div>` : `
      <div class="field"><label for="${p}-escale">Size</label><input type="range" id="${p}-escale" min="15" max="400" value="${Math.round(e.scale * 100)}"></div>
      <div class="field"><label for="${p}-erot">Rotation</label><input type="range" id="${p}-erot" min="-180" max="180" value="${deg}"></div>`;

    const on = (id, evt, fn) => { const el = selBody.querySelector("#" + p + "-" + id); el && el.addEventListener(evt, fn); };
    on("etext", "input", (ev) => dc.update(e, { text: ev.target.value }));
    on("efont", "change", (ev) => { dc.update(e, { font: ev.target.value }); document.fonts?.load(dc.fontString(e)).then(() => dc.draw()); });
    on("ecolor", "input", (ev) => dc.update(e, { color: ev.target.value }));
    on("esize", "input", (ev) => dc.update(e, { size: +ev.target.value }));
    on("escale", "input", (ev) => dc.update(e, { scale: +ev.target.value / 100 }));
    on("erot", "input", (ev) => dc.update(e, { rot: (+ev.target.value * Math.PI) / 180 }));
    selBody.querySelectorAll("[data-tcolor]").forEach((b) => b.addEventListener("click", () => {
      dc.update(e, { color: b.dataset.tcolor });
      selBody.querySelectorAll("[data-tcolor]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    }));
    selBody.querySelectorAll("[data-tog]").forEach((b) => b.addEventListener("click", () => {
      const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on));
      if (b.dataset.tog === "bold") dc.update(e, { weight: on ? 700 : 400 });
      if (b.dataset.tog === "italic") dc.update(e, { italic: on });
      if (b.dataset.tog === "shadow") dc.update(e, { shadow: on });
    }));
  };
  function syncSliders(e) {
    const r = selBody.querySelector(`#${p}-erot`); if (r && document.activeElement !== r) r.value = Math.round((e.rot * 180) / Math.PI);
  }
}

function toHex(c) {
  if (/^#[0-9a-f]{6}$/i.test(c)) return c;
  const x = document.createElement("canvas").getContext("2d"); x.fillStyle = c; return x.fillStyle;
}

/* Background preset painters shared by postcard & poster */
export const BACKGROUNDS = {
  blush: { label: "Blush", paint: (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#fde2ea"); gr.addColorStop(1, "#f7c6b4"); g.fillStyle = gr; g.fillRect(0, 0, W, H); } },
  midnight: { label: "Midnight", paint: (g, W, H) => { const gr = g.createRadialGradient(W * 0.7, H * 0.2, 10, W * 0.5, H * 0.5, Math.max(W, H)); gr.addColorStop(0, "#641a35"); gr.addColorStop(1, "#1f0610"); g.fillStyle = gr; g.fillRect(0, 0, W, H); rand(7); g.fillStyle = "#ffe27a"; for (let i = 0; i < 90; i++) { g.globalAlpha = 0.25 + rnd() * 0.7; g.beginPath(); g.arc(rnd() * W, rnd() * H, rnd() * 2.6 + 0.6, 0, 7); g.fill(); } g.globalAlpha = 1; } },
  gold: { label: "Gold frame", paint: (g, W, H) => { g.fillStyle = "#fbf6ec"; g.fillRect(0, 0, W, H); const m = Math.min(W, H) * 0.04; g.strokeStyle = "#ffc93c"; g.lineWidth = m * 0.35; g.strokeRect(m, m, W - m * 2, H - m * 2); g.lineWidth = m * 0.1; g.strokeRect(m * 1.6, m * 1.6, W - m * 3.2, H - m * 3.2); } },
  confetti: { label: "Confetti", paint: (g, W, H) => { g.fillStyle = "#fffaf6"; g.fillRect(0, 0, W, H); rand(3); const cols = ["#ff6aa8", "#ffc93c", "#c27a4f", "#9fb4e0", "#d9479d"]; for (let i = 0; i < 140; i++) { g.save(); g.translate(rnd() * W, rnd() * H); g.rotate(rnd() * 6); g.fillStyle = cols[i % 5]; g.globalAlpha = 0.75; if (i % 3) g.fillRect(-6, -2.5, 12, 5); else { g.beginPath(); g.arc(0, 0, 4.5, 0, 7); g.fill(); } g.restore(); } } },
  sunset: { label: "Sunset", paint: (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#d9479d"); gr.addColorStop(0.6, "#ff8f6b"); gr.addColorStop(1, "#ffe27a"); g.fillStyle = gr; g.fillRect(0, 0, W, H); } },
  waves: { label: "Pink waves", paint: (g, W, H) => { g.fillStyle = "#1f0610"; g.fillRect(0, 0, W, H); for (let k = 0; k < 14; k++) { g.beginPath(); for (let x = 0; x <= W; x += 8) { const y = H * 0.62 + Math.sin(x / W * 6 + k * 0.35) * H * 0.08 + (k - 7) * H * 0.012; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = k % 3 ? `rgba(255,106,168,${0.18 + k * 0.03})` : "rgba(255,201,60,.5)"; g.lineWidth = 2; g.stroke(); } } },
  sage: { label: "Botanical", paint: (g, W, H) => { g.fillStyle = "#e6eee2"; g.fillRect(0, 0, W, H); rand(11); for (let i = 0; i < 18; i++) { g.save(); const edge = i % 2 ? W - rnd() * W * 0.18 : rnd() * W * 0.18; g.translate(edge, rnd() * H); g.rotate(rnd() * 6); g.fillStyle = i % 3 ? "#7fa27a" : "#4f8a5b"; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(0, 0, W * 0.012 + 8, W * 0.035 + 18, 0, 0, 7); g.fill(); g.restore(); } } },
  paper: { label: "Cream", paint: (g, W, H) => { g.fillStyle = "#f7f1e6"; g.fillRect(0, 0, W, H); } },
  navy: { label: "Navy", paint: (g, W, H) => { g.fillStyle = "#1f0610"; g.fillRect(0, 0, W, H); } },
  dots: { label: "Polka", paint: (g, W, H) => { g.fillStyle = "#fde2ea"; g.fillRect(0, 0, W, H); g.fillStyle = "#f2a9bb"; const s = Math.min(W, H) / 12; for (let y = 0; y < H + s; y += s) for (let x = (y / s) % 2 ? s / 2 : 0; x < W + s; x += s) { g.beginPath(); g.arc(x, y, s * 0.14, 0, 7); g.fill(); } } },
  geo: { label: "Geometric", paint: (g, W, H) => { g.fillStyle = "#300a1a"; g.fillRect(0, 0, W, H); g.globalAlpha = 0.9; g.fillStyle = "#d9479d"; g.beginPath(); g.arc(W * 0.85, H * 0.12, W * 0.32, 0, 7); g.fill(); g.fillStyle = "#ffc93c"; g.beginPath(); g.moveTo(0, H); g.lineTo(W * 0.55, H); g.lineTo(0, H * 0.62); g.fill(); g.fillStyle = "#c27a4f"; g.fillRect(W * 0.08, H * 0.08, W * 0.12, W * 0.12); g.globalAlpha = 1; } }
};
export function solidBackground(color) { return (g, W, H) => { g.fillStyle = color; g.fillRect(0, 0, W, H); }; }

let seed = 1;
function rand(s) { seed = s; }
function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
