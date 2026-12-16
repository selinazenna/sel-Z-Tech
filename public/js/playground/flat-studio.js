/* Postcard designer & Mini Poster Studio (2D) */
import { DesignCanvas, withWatermark, downloadCanvas } from "./editor.js";
import { buildPanels, BACKGROUNDS, solidBackground, swatchRow } from "./studio-ui.js";
import { ICONS } from "../icons.js";
import { toast } from "../main.js";

export function createFlatStudio(root, cfg) {
  const p = cfg.prefix;
  root.innerHTML = `
    <div class="studio">
      <div class="tools" id="${p}-tools">
        <div class="tool-group">
          <h4>${cfg.templateTitle}</h4>
          <div class="opt-grid" style="grid-template-columns:repeat(2,1fr)">
            ${Object.entries(cfg.templates).map(([k, t]) => `<button type="button" class="opt-btn" data-template="${k}">${t.label}</button>`).join("")}
          </div>
        </div>
        <div class="tool-group">
          <h4>Background</h4>
          <div class="opt-grid" style="grid-template-columns:repeat(3,1fr)">
            ${cfg.backgrounds.map((k) => `<button type="button" class="opt-btn" data-bg="${k}" aria-pressed="false">${BACKGROUNDS[k].label}</button>`).join("")}
          </div>
          <div class="field" style="margin-top:12px"><span class="label">Or a solid colour</span>
            <div class="row">${swatchRow(["#ffffff", "#fde2ea", "#f7f1e6", "#1f0610", "#641a35", "#d9479d", "#ffc93c"], "", "data-bgcolor")}<input type="color" id="${p}-bgpick" value="#ffffff" aria-label="Custom background colour"></div>
          </div>
        </div>
      </div>
      <div>
        <div class="stage-wrap">
          <canvas class="stage-canvas" id="${p}-canvas" style="aspect-ratio:${cfg.W}/${cfg.H};${cfg.maxW ? `max-width:${cfg.maxW};margin-inline:auto` : ""}"></canvas>
        </div>
        <div class="stage-bar">
          <span class="stage-hint">${cfg.hint}</span>
          <div class="btn-row">
            <button type="button" class="btn btn-ghost btn-sm" id="${p}-reset">${ICONS.reset} Reset</button>
            <button type="button" class="btn btn-primary btn-sm" id="${p}-download">${ICONS.download} Download PNG</button>
          </div>
        </div>
      </div>
    </div>`;

  const tools = root.querySelector(`#${p}-tools`);
  let bgKey = cfg.defaultTemplate ? cfg.templates[cfg.defaultTemplate].bg : cfg.backgrounds[0];
  let bgFn = BACKGROUNDS[bgKey]?.paint;
  const dc = new DesignCanvas(root.querySelector(`#${p}-canvas`), {
    width: cfg.W, height: cfg.H,
    background: (g, W, H) => bgFn(g, W, H)
  });
  buildPanels(tools, dc, { prefix: p, textDefaults: cfg.textDefaults });

  let bgColor = null;
  const markBg = () => tools.querySelectorAll("[data-bg]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.bg === bgKey)));
  const setBg = (k) => { if (!BACKGROUNDS[k]) return; bgKey = k; bgColor = null; bgFn = BACKGROUNDS[k].paint; markBg(); dc.changed(); };
  const setSolid = (c) => { bgKey = null; bgColor = c; bgFn = solidBackground(c); markBg(); tools.querySelectorAll("[data-bgcolor]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.bgcolor === c))); dc.changed(); };
  tools.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-bg]"); if (b) setBg(b.dataset.bg);
    const c = ev.target.closest("[data-bgcolor]"); if (c) setSolid(c.dataset.bgcolor);
    const t = ev.target.closest("[data-template]");
    if (t) applyTemplate(t.dataset.template, true);
  });
  root.querySelector(`#${p}-bgpick`).addEventListener("input", (ev) => setSolid(ev.target.value));

  function applyTemplate(k, confirmReplace) {
    if (confirmReplace && dc.elements.length && !confirm("Replace your current design with this template?")) return;
    const t = cfg.templates[k];
    setBg(t.bg);
    dc.load(t.elements(cfg.W, cfg.H));
    tools.querySelectorAll("[data-template]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.template === k)));
  }

  root.querySelector(`#${p}-reset`).addEventListener("click", () => {
    if (dc.elements.length && !confirm("Clear your design and start again?")) return;
    applyTemplate(cfg.defaultTemplate, false);
    toast("Design reset");
  });
  const exportImage = async () => {
    dc.select(null);
    if (document.fonts) await document.fonts.ready;
    return withWatermark(dc.exportCanvas(cfg.exportScale || 2));
  };
  root.querySelector(`#${p}-download`).addEventListener("click", async () => {
    if (await downloadCanvas(await exportImage(), cfg.filename)) toast("Your design is downloading");
  });

  applyTemplate(cfg.defaultTemplate, false);
  return {
    dc,
    onChange: (fn) => dc.subscribe(fn),
    getData: () => ({ bg: bgKey, bgColor, elements: dc.serialize() }),
    load: (d) => { if (d.bgColor) setSolid(d.bgColor); else setBg(d.bg || cfg.templates[cfg.defaultTemplate].bg); dc.load(d.elements || []); },
    exportImage,
    actionBar: root.querySelector(".stage-bar .btn-row")
  };
}

/* ---------- Postcard configuration ---------- */
export function initPostcard(root) {
  const T = (text, x, y, size, font, color, extra = {}) => ({ type: "text", text, x, y, size, font, color, weight: extra.weight ?? 400, ...extra });
  const S = (key, color, x, y, size, extra = {}) => ({ type: "sticker", key, color, x, y, size, ...extra });
  return createFlatStudio(root, {
    prefix: "pc", W: 1500, H: 1000, filename: "sel-z-tech-postcard.png",
    hint: "Postcard · 1500 × 1000",
    templateTitle: "Card type",
    textDefaults: { font: "Playfair Display", color: "#1f0610" },
    backgrounds: ["blush", "midnight", "gold", "confetti", "sunset", "waves", "sage", "paper", "dots"],
    defaultTemplate: "birthday",
    templates: {
      birthday: { label: "Birthday", bg: "confetti", elements: (W, H) => [
        T("Happy Birthday", W / 2, H * 0.4, 150, "Great Vibes", "#d9479d"),
        T("Wishing you a year full of joy", W / 2, H * 0.6, 50, "Jost", "#6a4533", { weight: 600 }),
        S("cake", "#ff6aa8", W * 0.2, H * 0.78, 170), S("balloon", "#ffc93c", W * 0.84, H * 0.25, 190, { rot: 0.2 }), S("star", "#ffc93c", W * 0.15, H * 0.2, 90)] },
      thanks: { label: "Thank you", bg: "gold", elements: (W, H) => [
        T("Thank You", W / 2, H * 0.42, 170, "Great Vibes", "#e0a800"),
        T("for being wonderful", W / 2, H * 0.62, 56, "Bodoni Moda", "#1f0610", { italic: true, weight: 500 }),
        S("flourish", "#ffc93c", W / 2, H * 0.76, 220), S("heart", "#ff6aa8", W * 0.8, H * 0.24, 80, { rot: 0.3 })] },
      greeting: { label: "Greeting", bg: "midnight", elements: (W, H) => [
        T("Warm Greetings", W / 2, H * 0.44, 130, "Bodoni Moda", "#ffe27a"),
        T("Sending you light & good wishes", W / 2, H * 0.62, 50, "Jost", "#f2a9bb", { weight: 600 }),
        S("moon", "#ffe27a", W * 0.85, H * 0.2, 150), S("sparkle", "#ff6aa8", W * 0.14, H * 0.78, 110)] },
      appreciation: { label: "Appreciation", bg: "sage", elements: (W, H) => [
        T("You are appreciated", W / 2, H * 0.42, 110, "Playfair Display", "#2f5a3a", { weight: 700 }),
        T("Thank you for everything you do", W / 2, H * 0.6, 48, "Jost", "#4f8a5b", { weight: 600 }),
        S("tulip", "#ff6aa8", W * 0.16, H * 0.74, 200), S("flower", "#f2a9bb", W * 0.86, H * 0.26, 150)] },
      personal: { label: "Personal note", bg: "blush", elements: (W, H) => [
        T("Dear friend,", W * 0.5, H * 0.3, 90, "Great Vibes", "#6a4533"),
        T("Write your personal message here.\nDouble-check, then download!", W / 2, H * 0.55, 52, "Bodoni Moda", "#1f0610", { weight: 500 }),
        T("— Your name", W * 0.68, H * 0.78, 60, "Great Vibes", "#d9479d"),
        S("hearts", "#ff6aa8", W * 0.15, H * 0.78, 130)] },
      blank: { label: "Blank", bg: "paper", elements: () => [] }
    }
  });
}

/* ---------- Mini Poster Studio configuration ---------- */
export function initPoster(root) {
  const T = (text, x, y, size, font, color, extra = {}) => ({ type: "text", text, x, y, size, font, color, weight: extra.weight ?? 400, ...extra });
  const S = (key, color, x, y, size, extra = {}) => ({ type: "sticker", key, color, x, y, size, ...extra });
  return createFlatStudio(root, {
    prefix: "ps", W: 900, H: 1200, filename: "sel-z-tech-poster.png", maxW: "560px", exportScale: 2,
    hint: "Poster · 3:4 portrait",
    templateTitle: "Poster template",
    textDefaults: { font: "Bebas Neue", color: "#ffffff", size: 90 },
    backgrounds: ["geo", "midnight", "sunset", "waves", "paper", "blush", "dots", "gold", "navy"],
    defaultTemplate: "event",
    templates: {
      event: { label: "Event", bg: "geo", elements: (W, H) => [
        T("TECH\nMEETUP", W * 0.5, H * 0.42, 170, "Bebas Neue", "#ffffff"),
        T("Saturday · 10:00 AM · Community Hall", W / 2, H * 0.62, 34, "Jost", "#ffe27a", { weight: 700 }),
        T("Join us for talks, demos and networking. Everyone is welcome — bring a friend and your big ideas!", W / 2, H * 0.73, 30, "Jost", "#f2a9bb", { wrap: 640 }),
        S("rocket", "#ffe27a", W * 0.8, H * 0.86, 140, { rot: 0.4 })] },
      minimal: { label: "Minimal", bg: "paper", elements: (W, H) => [
        T("Less is more.", W / 2, H * 0.4, 110, "Playfair Display", "#1f0610", { weight: 700 }),
        T("A quiet poster with a strong message. Replace this text with your own.", W / 2, H * 0.55, 34, "Jost", "#6a4533", { wrap: 600 }),
        S("ring", "#ffc93c", W / 2, H * 0.78, 160)] },
      bold: { label: "Bold sale", bg: "sunset", elements: (W, H) => [
        T("BIG\nSALE", W / 2, H * 0.36, 230, "Bebas Neue", "#ffffff"),
        T("UP TO 50% OFF", W / 2, H * 0.63, 80, "Bebas Neue", "#1f0610"),
        T("This weekend only", W / 2, H * 0.72, 40, "Jost", "#1f0610", { weight: 700 }),
        S("burst", "#ffe27a", W * 0.82, H * 0.14, 180, { rot: 0.2 })] },
      announce: { label: "Announcement", bg: "midnight", elements: (W, H) => [
        T("We're Launching", W / 2, H * 0.36, 110, "Great Vibes", "#f2a9bb"),
        T("SOMETHING NEW", W / 2, H * 0.48, 90, "Bodoni Moda", "#ffe27a"),
        T("Stay tuned for the big reveal. Follow us for updates.", W / 2, H * 0.6, 32, "Jost", "#ffffff", { wrap: 600 }),
        S("sparkle", "#ffe27a", W * 0.2, H * 0.2, 100), S("sparkle", "#ff6aa8", W * 0.8, H * 0.8, 70)] },
      blank: { label: "Blank", bg: "navy", elements: () => [] }
    }
  });
}
