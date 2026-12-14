/* T-shirt designer (2D mockup) — design inside the print area on a live shirt silhouette */
import { DesignCanvas, withWatermark, downloadCanvas } from "./editor.js";
import { buildPanels, swatchRow } from "./studio-ui.js";
import { ICONS } from "../icons.js";
import { toast } from "../main.js";

const W = 1200, H = 1400;
const COLORS = ["#ffffff", "#f7f1e6", "#fde2ea", "#ff6aa8", "#e3b45a", "#c27a4f", "#9fb4e0", "#4f8a5b", "#173a70", "#01112d", "#1b1b2b"];
const AREAS = {
  standard: { label: "Standard", x: 400, y: 380, w: 400, h: 500 },
  large: { label: "Large", x: 360, y: 350, w: 480, h: 640 },
  pocket: { label: "Pocket", x: 660, y: 400, w: 150, h: 150 }
};

function shirtPath() {
  const p = new Path2D();
  p.moveTo(480, 170);
  p.quadraticCurveTo(600, 280, 720, 170);
  p.lineTo(905, 225);
  p.lineTo(1135, 440);
  p.lineTo(1010, 560);
  p.lineTo(895, 470);
  p.lineTo(905, 1300);
  p.quadraticCurveTo(600, 1325, 295, 1300);
  p.lineTo(305, 470);
  p.lineTo(190, 560);
  p.lineTo(65, 440);
  p.lineTo(295, 225);
  p.closePath();
  return p;
}
const SHIRT = shirtPath();

const luminance = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };

const SEEDS = {
  dark: () => [
    { type: "text", text: "DREAM BIG", x: 600, y: 520, size: 130, font: "Bebas Neue", color: "#ff6aa8", weight: 400 },
    { type: "sticker", key: "sparkle", color: "#e3b45a", x: 600, y: 680, size: 150 },
    { type: "text", text: "build bold things", x: 600, y: 820, size: 54, font: "Great Vibes", color: "#f6d98f", weight: 400 }
  ],
  light: () => [
    { type: "text", text: "DREAM BIG", x: 600, y: 520, size: 130, font: "Bebas Neue", color: "#d9479d", weight: 400 },
    { type: "sticker", key: "sparkle", color: "#e3b45a", x: 600, y: 680, size: 150 },
    { type: "text", text: "build bold things", x: 600, y: 820, size: 54, font: "Great Vibes", color: "#01112d", weight: 400 }
  ]
};

export function initTshirt(root) {
  const state = { color: "#01112d", area: "standard" };
  root.innerHTML = `
    <div class="studio">
      <div class="tools" id="ts-tools">
        <div class="tool-group">
          <h4>Shirt colour</h4>
          <div class="row">${swatchRow(COLORS, state.color, "data-tcolor")}<input type="color" id="ts-pick" value="${state.color}" aria-label="Custom shirt colour"></div>
        </div>
        <div class="tool-group">
          <h4>Print area</h4>
          <div class="opt-grid">${Object.entries(AREAS).map(([k, a]) => `<button type="button" class="opt-btn" data-area="${k}" aria-pressed="${k === state.area}">${a.label}</button>`).join("")}</div>
        </div>
      </div>
      <div>
        <div class="stage-wrap">
          <canvas class="stage-canvas" id="ts-canvas" style="aspect-ratio:${W}/${H};max-width:520px;margin-inline:auto"></canvas>
        </div>
        <div class="stage-bar">
          <span class="stage-hint">Anything outside the dashed print area won't be printed.</span>
          <div class="btn-row">
            <button type="button" class="btn btn-ghost btn-sm" id="ts-reset">${ICONS.reset} Reset</button>
            <button type="button" class="btn btn-primary btn-sm" id="ts-download">${ICONS.download} Download mockup</button>
          </div>
        </div>
      </div>
    </div>`;
  const tools = root.querySelector("#ts-tools");
  const area = () => AREAS[state.area];

  const dc = new DesignCanvas(root.querySelector("#ts-canvas"), {
    width: W, height: H,
    background: (g) => {
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#f6f3f8"); bg.addColorStop(1, "#e7e2ec");
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.save(); g.shadowColor = "rgba(1,17,45,.22)"; g.shadowBlur = 40; g.shadowOffsetY = 16;
      g.fillStyle = state.color; g.fill(SHIRT); g.restore();
    },
    clip: (g) => { const a = area(); g.beginPath(); g.rect(a.x, a.y, a.w, a.h); g.clip(); },
    foreground: (g) => {
      // soft fabric shading + collar rib so the print sits "on" the shirt
      const dark = luminance(state.color) < 0.35;
      g.save(); g.clip(SHIRT);
      const sh = g.createLinearGradient(60, 0, 1140, 0);
      sh.addColorStop(0, "rgba(0,0,0,.18)"); sh.addColorStop(0.28, "rgba(0,0,0,0)"); sh.addColorStop(0.72, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.18)");
      g.fillStyle = sh; g.fillRect(0, 0, W, H);
      g.strokeStyle = dark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.08)"; g.lineWidth = 4;
      [[305, 470, 300, 1290], [895, 470, 900, 1290]].forEach(([x1, y1, x2, y2]) => { g.beginPath(); g.moveTo(x1 + 18, y1 + 30); g.lineTo(x2 + (x1 < 600 ? 18 : -18), y2); g.stroke(); });
      g.restore();
      g.save(); g.lineWidth = 22; g.strokeStyle = dark ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.1)";
      g.beginPath(); g.moveTo(486, 178); g.quadraticCurveTo(600, 282, 714, 178); g.stroke(); g.restore();
    },
    guides: (g, _W, _H, k) => {
      const a = area();
      g.save(); g.setLineDash([10 * k, 8 * k]); g.lineWidth = 2 * k;
      g.strokeStyle = luminance(state.color) < 0.5 ? "rgba(255,255,255,.55)" : "rgba(1,17,45,.4)";
      g.strokeRect(a.x, a.y, a.w, a.h);
      g.setLineDash([]); g.fillStyle = g.strokeStyle; g.font = `600 ${12 * k}px Jost, sans-serif`; g.textAlign = "center";
      g.fillText("PRINT AREA", a.x + a.w / 2, a.y - 10 * k);
      g.restore();
    }
  });
  buildPanels(tools, dc, { prefix: "ts", textDefaults: { font: "Bebas Neue", color: "#ff6aa8", size: 100 }, stickerDefaults: { size: 150 } });

  const setColor = (c) => {
    state.color = c;
    root.querySelectorAll("[data-tcolor]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tcolor === c)));
    dc.changed();
  };
  const setArea = (k) => {
    if (!AREAS[k]) return; state.area = k;
    root.querySelectorAll("[data-area]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.area === k)));
    dc.changed();
  };
  tools.addEventListener("click", (e) => {
    const c = e.target.closest("[data-tcolor]"); if (c) setColor(c.dataset.tcolor);
    const a = e.target.closest("[data-area]"); if (a) setArea(a.dataset.area);
  });
  root.querySelector("#ts-pick").addEventListener("input", (e) => setColor(e.target.value));
  root.querySelector("#ts-reset").addEventListener("click", () => {
    if (dc.elements.length && !confirm("Reset the T-shirt and remove your design?")) return;
    setColor("#01112d"); setArea("standard"); dc.load(SEEDS.dark()); toast("T-shirt reset");
  });

  async function exportImage() {
    dc.select(null);
    if (document.fonts) await document.fonts.ready;
    return withWatermark(dc.exportCanvas(1.5));
  }
  root.querySelector("#ts-download").addEventListener("click", async () => {
    if (await downloadCanvas(await exportImage(), "sel-z-tech-tshirt-design.png")) toast("Your T-shirt mockup is downloading");
  });

  dc.load(SEEDS.dark());
  return {
    dc,
    onChange: (fn) => dc.subscribe(fn),
    getData: () => ({ color: state.color, area: state.area, elements: dc.serialize() }),
    load: (d) => { if (d.color) setColor(d.color); if (d.area) setArea(d.area); dc.load(d.elements || []); },
    exportImage,
    actionBar: root.querySelector(".stage-bar .btn-row")
  };
}
