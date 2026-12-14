/* Avatar Creator — layered SVG character with PNG export */
import { withWatermark, downloadCanvas } from "./editor.js";
import { swatchRow } from "./studio-ui.js";
import { ICONS } from "../icons.js";
import { toast } from "../main.js";

const OPTS = {
  bg: { sunrise: ["#fde2ea", "#f7c6b4"], navy: ["#173a70", "#01112d"], gold: ["#f6d98f", "#e3b45a"], magenta: ["#ff6aa8", "#d9479d"], mint: ["#e6eee2", "#a9c9a4"], dusk: ["#9fb4e0", "#d9479d"] },
  skin: ["#ffe0cc", "#f6c9a4", "#e0a77f", "#c68658", "#9a6440", "#6b432b"],
  hair: ["none", "short", "curly", "long", "bun", "locs", "ponytail", "buzz"],
  hairColor: ["#1b1b2b", "#4a2f22", "#8a5a3c", "#c9873f", "#e8c27a", "#c2c2c8", "#d9479d", "#7e5bd6"],
  eyes: ["round", "happy", "wink", "lashes"],
  mouth: ["smile", "grin", "calm", "wow"],
  outfit: ["tee", "hoodie", "blazer", "turtleneck", "vneck"],
  outfitColor: ["#ff6aa8", "#e3b45a", "#c27a4f", "#01112d", "#173a70", "#ffffff", "#4f8a5b", "#1b1b2b"],
  acc: ["glasses", "sunglasses", "earrings", "headphones", "beanie", "necklace"]
};
const DEFAULT = { bg: "navy", skin: "#c68658", hair: "curly", hairColor: "#1b1b2b", eyes: "round", mouth: "smile", outfit: "blazer", outfitColor: "#ff6aa8", acc: ["earrings"] };
const LABEL = { none: "None", short: "Short", curly: "Curly", long: "Long", bun: "Bun", locs: "Locs", ponytail: "Ponytail", buzz: "Buzz", round: "Round", happy: "Happy", wink: "Wink", lashes: "Lashes", smile: "Smile", grin: "Grin", calm: "Calm", wow: "Wow", tee: "T-shirt", hoodie: "Hoodie", blazer: "Blazer", turtleneck: "Turtleneck", vneck: "V-neck", glasses: "Glasses", sunglasses: "Shades", earrings: "Earrings", headphones: "Headphones", beanie: "Beanie", necklace: "Necklace", sunrise: "Sunrise", navy: "Navy", gold: "Gold", magenta: "Magenta", mint: "Mint", dusk: "Dusk" };

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return "#" + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("");
}

function hairBack(s) {
  const c = s.hairColor;
  switch (s.hair) {
    case "curly": return [[200,120,70],[140,140,48],[260,140,48],[128,190,40],[272,190,40],[160,96,44],[240,96,44],[200,86,46],[134,232,30],[266,232,30]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("");
    case "long": return `<path d="M116 180C108 92 158 74 200 74s92 18 84 106l14 150H102z" fill="${c}"/>`;
    case "locs": return Array.from({ length: 11 }, (_, i) => `<rect x="${112 + i * 16}" y="${120 + Math.abs(5 - i) * 4}" width="15" height="${190 - Math.abs(5 - i) * 10}" rx="7.5" fill="${shade(c, i % 2 ? 0.06 : 0)}"/>`).join("");
    case "ponytail": return `<path d="M262 130c48 10 60 70 40 130-6 18-26 16-24-2 6-50 4-80-22-100z" fill="${c}"/>`;
    case "bun": return `<circle cx="200" cy="78" r="34" fill="${c}"/>`;
    default: return "";
  }
}
function hairFront(s) {
  const c = s.hairColor;
  switch (s.hair) {
    case "short": return `<path d="M124 172C118 100 160 80 202 80c44 0 80 22 74 92-10-38-40-52-76-52-34 0-62 14-76 52z" fill="${c}"/>`;
    case "curly": return [[150,118,22],[178,106,22],[206,102,22],[234,108,22],[256,124,20],[138,140,16]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("");
    case "long": return `<path d="M122 178C124 104 168 84 204 86c46 2 76 28 74 92-16-44-48-56-88-50-30 6-52 22-68 50z" fill="${c}"/>`;
    case "bun": case "ponytail": return `<path d="M124 170c-4-62 34-86 76-86s82 24 76 86c-12-32-42-46-76-46s-64 14-76 46z" fill="${c}"/>`;
    case "locs": return `<path d="M124 168c-2-60 36-84 76-84s80 24 76 84c-14-30-42-42-76-42s-62 12-76 42z" fill="${c}"/>`;
    case "buzz": return `<path d="M126 160c2-50 34-72 74-72s72 22 74 72c-16-24-44-34-74-34s-58 10-74 34z" fill="${c}" opacity=".85"/>`;
    default: return "";
  }
}
function eyes(s) {
  const d = "#1b1b2b";
  switch (s.eyes) {
    case "happy": return `<path d="M160 184q12-14 24 0M216 184q12-14 24 0" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case "wink": return `<circle cx="172" cy="182" r="7" fill="${d}"/><circle cx="174" cy="179" r="2" fill="#fff"/><path d="M216 184q12-10 24 0" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case "lashes": return `<circle cx="172" cy="182" r="7" fill="${d}"/><circle cx="228" cy="182" r="7" fill="${d}"/><circle cx="174" cy="179" r="2" fill="#fff"/><circle cx="230" cy="179" r="2" fill="#fff"/><path d="M160 174l-6-5M164 171l-3-7M240 174l6-5M236 171l3-7" stroke="${d}" stroke-width="3" stroke-linecap="round"/>`;
    default: return `<circle cx="172" cy="182" r="7.5" fill="${d}"/><circle cx="228" cy="182" r="7.5" fill="${d}"/><circle cx="174.5" cy="179" r="2.4" fill="#fff"/><circle cx="230.5" cy="179" r="2.4" fill="#fff"/>`;
  }
}
function mouth(s) {
  const d = "#5a2230";
  switch (s.mouth) {
    case "grin": return `<path d="M176 222q24 26 48 0z" fill="${d}"/><path d="M182 224q18 8 36 0" stroke="#fff" stroke-width="5" fill="none"/>`;
    case "calm": return `<path d="M184 226q16 6 32 0" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case "wow": return `<ellipse cx="200" cy="228" rx="10" ry="12" fill="${d}"/>`;
    default: return `<path d="M178 220q22 22 44 0" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
}
function outfit(s) {
  const c = s.outfitColor, dk = shade(c, -0.12), skin = s.skin;
  const base = `<path d="M82 400c4-74 50-112 118-112s114 38 118 112z" fill="${c}"/>`;
  switch (s.outfit) {
    case "hoodie": return `${base}<path d="M150 292c10 36 90 36 100 0 18 6 26 18 26 18-20 40-132 40-152 0 0 0 8-12 26-18z" fill="${dk}"/><path d="M188 318v40M212 318v40" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
    case "blazer": return `${base}<path d="M172 290h56l-28 70z" fill="#fff"/><path d="M200 360l-30-72-26 8 26 104zM200 360l30-72 26 8-26 104z" fill="${dk}"/><circle cx="200" cy="378" r="4" fill="#e3b45a"/>`;
    case "turtleneck": return `${base}<rect x="170" y="262" width="60" height="38" rx="14" fill="${dk}"/>`;
    case "vneck": return `${base}<path d="M172 289l28 44 28-44z" fill="${skin}"/>`;
    default: return `${base}<path d="M172 289q28 26 56 0z" fill="${skin}"/>`;
  }
}
function accessories(s, layer) {
  const out = [];
  const a = new Set(s.acc);
  if (layer === "front") {
    if (a.has("glasses")) out.push(`<g fill="none" stroke="#1b1b2b" stroke-width="4"><circle cx="172" cy="182" r="20"/><circle cx="228" cy="182" r="20"/><path d="M192 182q8-6 16 0M152 178l-22-6M248 178l22-6"/></g>`);
    if (a.has("sunglasses")) out.push(`<g><path d="M146 170h50v14a20 20 0 0 1-40 4zM204 170h50l-6 18a20 20 0 0 1-40-4z" fill="#1b1b2b"/><path d="M196 174h8M146 172l-18-4M254 172l18-4" stroke="#1b1b2b" stroke-width="4"/><path d="M156 176l12 0" stroke="#fff" stroke-width="3" opacity=".5"/></g>`);
    if (a.has("earrings")) out.push(`<circle cx="128" cy="210" r="6" fill="#e3b45a"/><circle cx="272" cy="210" r="6" fill="#e3b45a"/>`);
    if (a.has("necklace")) out.push(`<path d="M174 290q26 30 52 0" stroke="#e3b45a" stroke-width="3" fill="none"/><path d="M200 306l7 9-7 9-7-9z" fill="#ff6aa8"/>`);
    if (a.has("beanie")) out.push(`<path d="M120 150c0-60 36-84 80-84s80 24 80 84z" fill="#d9479d"/><rect x="114" y="136" width="172" height="28" rx="14" fill="${shade("#d9479d", -0.12)}"/><circle cx="200" cy="62" r="16" fill="#f6d98f"/>`);
    if (a.has("headphones")) out.push(`<path d="M120 186c-6-80 36-112 80-112s86 32 80 112" stroke="#1b1b2b" stroke-width="10" fill="none"/><rect x="104" y="160" width="30" height="54" rx="14" fill="#e3b45a"/><rect x="266" y="160" width="30" height="54" rx="14" fill="#e3b45a"/>`);
  }
  return out.join("");
}

export function avatarSVG(s, size = 400) {
  const [b1, b2] = OPTS.bg[s.bg];
  const skinDk = shade(s.skin, -0.08);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}" role="img" aria-label="Your custom avatar">
    <defs><linearGradient id="avbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient></defs>
    <rect width="400" height="400" fill="url(#avbg)"/>
    <circle cx="320" cy="80" r="60" fill="#fff" opacity=".08"/><circle cx="70" cy="330" r="90" fill="#fff" opacity=".06"/>
    ${hairBack(s)}
    <rect x="180" y="236" width="40" height="60" rx="16" fill="${skinDk}"/>
    ${outfit(s)}
    <ellipse cx="128" cy="190" rx="12" ry="18" fill="${skinDk}"/><ellipse cx="272" cy="190" rx="12" ry="18" fill="${skinDk}"/>
    <ellipse cx="200" cy="180" rx="74" ry="86" fill="${s.skin}"/>
    <circle cx="160" cy="210" r="12" fill="#ff6aa8" opacity=".18"/><circle cx="240" cy="210" r="12" fill="#ff6aa8" opacity=".18"/>
    <path d="M160 160q12-8 24-2M216 158q12-6 24 2" stroke="${s.hair === "none" ? "#3a2a22" : s.hairColor}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eyes(s)}
    <path d="M200 192q-6 14 4 16" stroke="${shade(s.skin, -0.2)}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    ${mouth(s)}
    ${hairFront(s)}
    ${accessories(s, "front")}
  </svg>`;
}

export function initAvatar(root) {
  let s = structuredClone(DEFAULT);
  const pills = (key, list) => `<div class="opt-grid">${list.map((v) => `<button type="button" class="opt-btn" data-k="${key}" data-v="${v}">${LABEL[v] || v}</button>`).join("")}</div>`;
  root.innerHTML = `
    <div class="studio">
      <div class="tools">
        <div class="tool-group"><h4>Hairstyle</h4>${pills("hair", OPTS.hair)}<div class="field" style="margin-top:12px"><span class="label">Hair colour</span>${swatchRow(OPTS.hairColor, s.hairColor, "data-hc")}</div></div>
        <div class="tool-group"><h4>Skin tone</h4>${swatchRow(OPTS.skin, s.skin, "data-skin")}</div>
        <div class="tool-group"><h4>Expression</h4><span class="label" style="font-size:.8rem">Eyes</span>${pills("eyes", OPTS.eyes)}<span class="label" style="font-size:.8rem;display:block;margin-top:10px">Mouth</span>${pills("mouth", OPTS.mouth)}</div>
        <div class="tool-group"><h4>Clothing</h4>${pills("outfit", OPTS.outfit)}<div class="field" style="margin-top:12px"><span class="label">Clothing colour</span>${swatchRow(OPTS.outfitColor, s.outfitColor, "data-oc")}</div></div>
        <div class="tool-group"><h4>Accessories</h4>${pills("acc", OPTS.acc)}</div>
        <div class="tool-group"><h4>Background</h4>${pills("bg", Object.keys(OPTS.bg))}</div>
      </div>
      <div>
        <div class="stage-wrap avatar-stage" id="av-stage"></div>
        <div class="stage-bar">
          <span class="stage-hint">Mix and match — every combination works.</span>
          <div class="btn-row">
            <button type="button" class="btn btn-ghost btn-sm" id="av-reset">${ICONS.reset} Reset</button>
            <button type="button" class="btn btn-ghost btn-sm" id="av-random">${ICONS.shuffle} Surprise me</button>
            <button type="button" class="btn btn-primary btn-sm" id="av-download">${ICONS.download} Download PNG</button>
          </div>
        </div>
      </div>
    </div>`;
  const stage = root.querySelector("#av-stage");
  const listeners = [];
  const render = () => {
    listeners.forEach((f) => f());
    stage.innerHTML = avatarSVG(s, 460);
    root.querySelectorAll("[data-k]").forEach((b) => {
      const k = b.dataset.k, v = b.dataset.v;
      b.setAttribute("aria-pressed", String(k === "acc" ? s.acc.includes(v) : s[k] === v));
    });
    const mark = (attr, val) => root.querySelectorAll(`[${attr}]`).forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute(attr) === val)));
    mark("data-hc", s.hairColor); mark("data-skin", s.skin); mark("data-oc", s.outfitColor);
  };
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]");
    if (b) {
      const k = b.dataset.k, v = b.dataset.v;
      if (k === "acc") {
        const CONFLICT = { glasses: "sunglasses", sunglasses: "glasses", beanie: "headphones", headphones: "beanie" };
        s.acc = s.acc.includes(v) ? s.acc.filter((x) => x !== v) : [...s.acc.filter((x) => x !== CONFLICT[v]), v];
      } else s[k] = v;
      render(); return;
    }
    const hc = e.target.closest("[data-hc]"); if (hc) { s.hairColor = hc.dataset.hc; render(); }
    const sk = e.target.closest("[data-skin]"); if (sk) { s.skin = sk.dataset.skin; render(); }
    const oc = e.target.closest("[data-oc]"); if (oc) { s.outfitColor = oc.dataset.oc; render(); }
  });
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  root.querySelector("#av-random").addEventListener("click", () => {
    const acc = OPTS.acc.filter(() => Math.random() < 0.25).filter((x, _, arr) => !(x === "sunglasses" && arr.includes("glasses")) && !(x === "headphones" && arr.includes("beanie")));
    s = { bg: pick(Object.keys(OPTS.bg)), skin: pick(OPTS.skin), hair: pick(OPTS.hair), hairColor: pick(OPTS.hairColor), eyes: pick(OPTS.eyes), mouth: pick(OPTS.mouth), outfit: pick(OPTS.outfit), outfitColor: pick(OPTS.outfitColor), acc };
    render();
  });
  root.querySelector("#av-reset").addEventListener("click", () => { s = structuredClone(DEFAULT); render(); toast("Avatar reset"); });
  async function exportImage() {
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(avatarSVG(s, 1200));
    await img.decode();
    const c = document.createElement("canvas"); c.width = c.height = 1200;
    c.getContext("2d").drawImage(img, 0, 0, 1200, 1200);
    return withWatermark(c);
  }
  root.querySelector("#av-download").addEventListener("click", async () => {
    if (await downloadCanvas(await exportImage(), "sel-z-tech-avatar.png")) toast("Your avatar is downloading");
  });
  render();
  return {
    onChange: (fn) => listeners.push(fn),
    getData: () => structuredClone(s),
    load: (d) => { s = { ...structuredClone(DEFAULT), ...d, acc: Array.isArray(d?.acc) ? d.acc : [] }; if (!OPTS.bg[s.bg]) s.bg = DEFAULT.bg; render(); },
    exportImage,
    actionBar: root.querySelector(".stage-bar .btn-row")
  };
}
