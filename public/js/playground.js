/* Creative Playground — tabs, lazy tool loading
   • Every tool and every download is free and open — no account needed
   • "Request as merch" sends the design + contact details to the admin dashboard
   • Work is auto-saved in the browser as a draft */
import { ICONS } from "./icons.js";
import { prefersReducedMotion, toast } from "./main.js";

const ICON_FOR = { mug: "mug", postcard: "card", poster: "poster", avatar: "user", tshirt: "shirt", bottle: "bottle", pen: "pen", lab: "flask" };
const TITLES = { mug: "Mug design", postcard: "Postcard", poster: "Poster", avatar: "Avatar", tshirt: "T-shirt design", bottle: "Water bottle design", pen: "Pen design" };
const tabs = [...document.querySelectorAll('[role="tab"]')];
tabs.forEach((t) => t.insertAdjacentHTML("afterbegin", ICONS[ICON_FOR[t.id.replace("tab-", "")]] || ""));

const loaded = {};   // name → true while loading / after
const tools = {};    // name → tool API

/* ---------- tool loading ---------- */
async function needsWebGL(root, label) {
  const { webglAvailable } = await import("./waves.js");
  if (webglAvailable()) return false;
  root.innerHTML = `<p class="notice">Your browser or device doesn't support 3D graphics (WebGL), so the ${label} designer can't run here. Try the Postcard or Poster tools, or open this page in an up-to-date browser.</p>`;
  return true;
}

async function initTool(name) {
  if (loaded[name]) return;
  const root = document.getElementById(`${name}-root`);
  if (name === "lab") { loaded.lab = true; initParticleSketch(); return; }
  loaded[name] = true;
  try {
    let tool;
    if (name === "mug" || name === "bottle" || name === "pen") {
      if (await needsWebGL(root, TITLES[name].replace(" design", "").toLowerCase())) return;
      tool = (await import("./playground/product3d.js")).initProduct3D(root, name);
    }
    if (name === "postcard") tool = (await import("./playground/flat-studio.js")).initPostcard(root);
    if (name === "poster") tool = (await import("./playground/flat-studio.js")).initPoster(root);
    if (name === "avatar") tool = (await import("./playground/avatar.js")).initAvatar(root);
    if (name === "tshirt") tool = (await import("./playground/tshirt.js")).initTshirt(root);
    if (tool) wireTool(name, tool);
  } catch (err) {
    console.error(err);
    loaded[name] = false;
    root?.insertAdjacentHTML("beforeend", `<p class="notice">Sorry, this tool couldn't load. Please check your connection and refresh the page.</p>`);
  }
}

/* ---------- merch requests + local drafts ---------- */
const draftKey = (n) => `selz-draft-${n}`;
async function thumbnail(tool) {
  const src = await tool.exportImage();
  const max = 1200, k = Math.min(1, max / Math.max(src.width, src.height));
  if (k === 1) return src.toDataURL("image/png");
  const c = document.createElement("canvas"); c.width = Math.round(src.width * k); c.height = Math.round(src.height * k);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL("image/png");
}

function wireTool(name, tool) {
  tools[name] = tool;
  const bar = tool.actionBar;
  if (bar) {
    bar.insertAdjacentHTML("beforeend", `<button type="button" class="btn btn-pink btn-sm" data-merch>${ICONS.bag} Request as merch</button>`);
    const btn = bar.querySelector("[data-merch]");
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      try {
        const [{ openMerchModal }, image] = await Promise.all([import("./merch-ui.js"), thumbnail(tool)]);
        btn.disabled = false;
        await openMerchModal({ tool: name, title: TITLES[name], image, data: tool.getData() });
      } catch (err) { console.error(err); toast("Sorry, something went wrong. Please try again."); }
      finally { btn.disabled = false; }
    });
  }
  // your work is kept in this browser as a draft
  try { const d = JSON.parse(localStorage.getItem(draftKey(name)) || "null"); if (d) tool.load(d); } catch { /* ignore corrupt drafts */ }
  let t;
  tool.onChange?.(() => { clearTimeout(t); t = setTimeout(() => { try { localStorage.setItem(draftKey(name), JSON.stringify(tool.getData())); } catch { /* storage full */ } }, 600); });
}
/* ---------- tabs ---------- */
function select(tab, focus = true) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  if (focus) tab.focus();
  const name = tab.id.replace("tab-", "");
  history.replaceState(null, "", `#${name}`);
  initTool(name);
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => select(t));
  t.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length]); }
    if (e.key === "Home") select(tabs[0]);
    if (e.key === "End") select(tabs[tabs.length - 1]);
  });
});
const initial = tabs.find((t) => t.id === "tab-" + location.hash.slice(1)) || tabs[0];
select(initial, false);

/* ---------- Particle Sketch experiment ---------- */
function initParticleSketch() {
  const c = document.getElementById("particle-sketch");
  const g = c.getContext("2d");
  const cols = ["#7c5cff", "#5b8cff", "#9b7bff", "#3fa4ff", "#c3c9ff"];
  let parts = [], drawing = false, hue = 0, running = false, last = null;
  const fit = () => { const dpr = Math.min(devicePixelRatio || 1, 2); c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#0c0d16"; g.fillRect(0, 0, c.clientWidth, c.clientHeight); };
  fit(); new ResizeObserver(fit).observe(c);
  const pt = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const spawn = (x, y, n = 6) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6 - 0.3, life: 1, r: Math.random() * 3 + 1.2, col: cols[(hue + i) % cols.length] }); hue++; if (!running) { running = true; requestAnimationFrame(step); } };
  c.addEventListener("pointerdown", (e) => { drawing = true; c.setPointerCapture(e.pointerId); last = pt(e); spawn(last.x, last.y, 14); });
  c.addEventListener("pointermove", (e) => {
    if (!drawing) return; const p = pt(e);
    const d = Math.hypot(p.x - last.x, p.y - last.y), steps = Math.max(1, Math.floor(d / 6));
    for (let i = 1; i <= steps; i++) spawn(last.x + ((p.x - last.x) * i) / steps, last.y + ((p.y - last.y) * i) / steps, 3);
    last = p;
  });
  const up = () => (drawing = false);
  c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  document.getElementById("ps-clear").addEventListener("click", () => { parts = []; fit(); });
  function step() {
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "rgba(12,13,22,0.06)"; g.fillRect(0, 0, c.clientWidth, c.clientHeight);
    g.globalCompositeOperation = "lighter";
    parts.forEach((p) => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.01; p.life -= prefersReducedMotion ? 0.05 : 0.012;
      g.globalAlpha = Math.max(0, p.life);
      g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r * (0.5 + p.life), 0, 7); g.fill();
    });
    g.globalAlpha = 1;
    parts = parts.filter((p) => p.life > 0);
    if (parts.length) requestAnimationFrame(step); else running = false;
  }
}
