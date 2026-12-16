/* =========================================================
   3D product designers: Coffee Mug · Clear Water Bottle · Pen
   A flat "wrap" editor (DesignCanvas) is mapped live onto the 3D product.
   Orbit to inspect · Preview · Download PNG of the actual product render.
   ========================================================= */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { DesignCanvas, loadLogo, drawWatermark, downloadCanvas } from "./editor.js";
import { buildPanels, swatchRow } from "./studio-ui.js";
import { ICONS } from "../icons.js";
import { toast } from "../main.js";

const ceramic = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.12 });
// clear plastic: see-through in the middle, bright at the edges (fresnel) with a soft vertical highlight
function glass(tint) {
  return new THREE.ShaderMaterial({
    uniforms: { tint: { value: new THREE.Color(tint) } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 tint; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        float f = pow(1.0 - abs(dot(n, normalize(vV))), 2.5);
        float streak = smoothstep(0.86, 0.98, n.x * 0.8 + n.z * 0.6) * 0.55;
        float a = clamp(0.05 + f * 0.6 + streak, 0.0, 0.85);
        gl_FragColor = vec4(mix(tint, vec3(1.0), 0.35 + streak), a * (gl_FrontFacing ? 1.0 : 0.5));
      }`
  });
}
const metal = (color) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: 0.25 });

/* ---------- Product definitions ---------- */
const PRODUCTS = {
  mug: {
    title: "Mug", W: 1640, H: 600, along: false, transparent: false,
    colorLabel: "Mug colour", colors: ["#ffffff", "#f7f1e6", "#fde2ea", "#f2a9bb", "#e3b45a", "#c27a4f", "#9fb4e0", "#173a70", "#01112d", "#1b1b2b"], color: "#ffffff",
    home: [0.9, 1.4, 6.5], minD: 4, maxD: 10, shadowY: -1.16, shadowSize: 3.6,
    guide: { from: 0.70, to: 0.80, label: "HANDLE" },
    wrapLabel: "← back · <b>front</b> · handle →",
    textDefaults: { font: "Pacifico", color: "#d9479d", size: 90 }, stickerDefaults: { size: 150 },
    seed: (W, H) => [
      { type: "text", text: "Good Vibes", x: W / 2, y: H * 0.42, size: 104, font: "Pacifico", color: "#d9479d", weight: 400 },
      { type: "sticker", key: "sparkle", color: "#e3b45a", x: W / 2 - 290, y: H * 0.24, size: 80 },
      { type: "sticker", key: "heart", color: "#ff6aa8", x: W / 2 + 250, y: H * 0.72, size: 64, rot: 0.3 },
      { type: "text", text: "& great coffee", x: W / 2, y: H * 0.7, size: 58, font: "Bodoni Moda", color: "#6a4533", italic: true, weight: 500 }
    ],
    build(group, texture, state) {
      const R = 1, H = 2.3, T = 0.07;
      const body = ceramic("#ffffff"); body.map = texture; body.color.set("#ffffff");
      const plain = ceramic(state.color), inner = ceramic(state.color); inner.side = THREE.BackSide;
      group.add(new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.97, H, 160, 1, true, Math.PI, Math.PI * 2), body));
      group.add(new THREE.Mesh(new THREE.CylinderGeometry(R - T, R * 0.97 - T, H - 0.02, 96, 1, true), inner));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(R - T / 2, T / 2, 16, 160), plain); rim.rotation.x = Math.PI / 2; rim.position.y = H / 2; group.add(rim);
      const base = new THREE.Mesh(new THREE.CircleGeometry(R * 0.97, 96), plain); base.rotation.x = Math.PI / 2; base.position.y = -H / 2; group.add(base);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(R * 0.97 - T, 96), plain); floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 + 0.12; group.add(floor);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.11, 28, 80, Math.PI * 1.2), plain);
      handle.rotation.z = -Math.PI * 0.6; handle.position.set(R * 0.93, 0.02, 0); handle.scale.set(1, 1.15, 1); group.add(handle);
      return { setColor: (c) => { plain.color.set(c); inner.color.set(c); } };
    }
  },

  bottle: {
    title: "Water bottle", W: 1500, H: 600, along: false, transparent: true,
    colorLabel: "Lid colour", colors: ["#01112d", "#ff6aa8", "#e3b45a", "#c27a4f", "#ffffff", "#1b1b2b", "#9fb4e0", "#4f8a5b"], color: "#01112d",
    tints: { Clear: "#ffffff", Pink: "#ffd1e3", Blue: "#d6e6ff", Smoke: "#c9c9d2" }, tint: "Clear",
    home: [0, 1.1, 8.2], minD: 5, maxD: 12, shadowY: -2.01, shadowSize: 3.2,
    guide: null, wrapLabel: "Print area wraps around the bottle · <b>front</b> in the middle",
    textDefaults: { font: "Bebas Neue", color: "#d9479d", size: 110 }, stickerDefaults: { size: 140 },
    seed: (W, H) => [
      { type: "text", text: "STAY HYDRATED", x: W / 2, y: H * 0.38, size: 92, font: "Bebas Neue", color: "#d9479d", weight: 400 },
      { type: "text", text: "drink up, buttercup", x: W / 2, y: H * 0.62, size: 64, font: "Great Vibes", color: "#e3b45a", weight: 400 },
      { type: "sticker", key: "sparkle", color: "#e3b45a", x: W / 2 + 280, y: H * 0.22, size: 70 }
    ],
    build(group, texture, state) {
      const R = 0.78, H = 3.4, yB = -2.0;
      const plastic = glass(state.tintColor);
      const pts = [[0, 0], [R * 0.92, 0], [R, 0.08], [R, H * 0.72], [R * 0.9, H * 0.8], [0.52, H * 0.88], [0.5, H * 0.95]].map(([x, y]) => new THREE.Vector2(x, y));
      const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), plastic); shell.position.y = yB; group.add(shell);
      const water = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.05, R - 0.05, H * 0.55, 64), new THREE.MeshPhysicalMaterial({ color: 0x5aa8ff, roughness: 0.1, transparent: true, opacity: 0.18, envMapIntensity: 0.3, depthWrite: false }));
      water.position.y = yB + 0.06 + H * 0.275; group.add(water);
      // printed decal wrap (transparent background → design floats on clear plastic)
      const decal = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.006, R + 0.006, 1.95, 128, 1, true, Math.PI, Math.PI * 2),
        new THREE.MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.4, side: THREE.FrontSide, depthWrite: false }));
      decal.position.y = yB + 0.25 + 0.975 + 0.15; group.add(decal);
      const lidMat = new THREE.MeshPhysicalMaterial({ color: state.color, roughness: 0.35, clearcoat: 0.6 });
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.42, 64), lidMat); lid.position.y = yB + H * 0.95 + 0.2; group.add(lid);
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 16, 48), lidMat); loop.position.y = lid.position.y + 0.3; group.add(loop);
      return { setColor: (c) => lidMat.color.set(c), setTint: (c) => plastic.uniforms.tint.value.set(c) };
    }
  },

  pen: {
    title: "Pen", W: 1600, H: 420, along: true, transparent: false,
    colorLabel: "Barrel colour", colors: ["#ffffff", "#01112d", "#1b1b2b", "#ff6aa8", "#e3b45a", "#c27a4f", "#9fb4e0", "#f2a9bb"], color: "#01112d",
    home: [0, 1.1, 6.8], minD: 2.4, maxD: 8, shadowY: -0.62, shadowSize: 6,
    guide: null, wrapLabel: "Pen barrel · the middle band faces the front",
    textDefaults: { font: "Jost", color: "#f6d98f", size: 120 }, stickerDefaults: { size: 140 },
    seed: (W, H) => [
      { type: "text", text: "SEL-Z-TECH", x: W / 2, y: H / 2, size: 120, font: "Bodoni Moda", color: "#f6d98f", weight: 700 },
      { type: "sticker", key: "sparkle", color: "#ff6aa8", x: W / 2 - 520, y: H / 2, size: 90 }
    ],
    build(group, texture, state) {
      const R = 0.17, L = 3.3;
      const pen = new THREE.Group(); group.add(pen);
      const barrelMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: texture, roughness: 0.25, clearcoat: 1 });
      const plain = new THREE.MeshPhysicalMaterial({ color: state.color, roughness: 0.25, clearcoat: 1 });
      const gold = metal(0xe3b45a);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 96, 1, true, Math.PI, Math.PI * 2), barrelMat); pen.add(barrel);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.96, R * 0.9, 0.9, 64), plain); grip.position.y = -L / 2 - 0.45; pen.add(grip);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.02, R * 1.02, 0.08, 64), gold); ring.position.y = -L / 2; pen.add(ring);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(R * 0.9, 0.5, 64), gold); cone.rotation.x = Math.PI; cone.position.y = -L / 2 - 0.9 - 0.25; pen.add(cone);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.9, R, 0.35, 64), plain); top.position.y = L / 2 + 0.17; pen.add(top);
      const ring2 = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.03, R * 1.03, 0.06, 64), gold); ring2.position.y = L / 2; pen.add(ring2);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 0.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), gold); cap.position.y = L / 2 + 0.34; pen.add(cap);
      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.2, 0.05), gold); clip.position.set(0, L / 2 - 0.4, -R - 0.05); pen.add(clip);
      pen.rotation.z = -Math.PI / 2; pen.rotation.x = 0.15; pen.position.set(0.45, 0.1, 0);
      return { setColor: (c) => { plain.color.set(c); state.redraw(); } };
    }
  }
};

export function initProduct3D(root, kind) {
  const P = PRODUCTS[kind];
  const state = { color: P.color, tint: P.tint, tintColor: P.tints ? P.tints[P.tint] : null, redraw: () => {} };
  const id = `p3-${kind}`;
  root.innerHTML = `
    <div class="studio mug-studio" id="${id}-studio">
      <div class="tools" id="${id}-tools">
        <div class="tool-group">
          <h4>${P.colorLabel}</h4>
          <div class="row">${swatchRow(P.colors, P.color, "data-pcolor")}<input type="color" id="${id}-pick" value="${P.color}" aria-label="Custom ${P.colorLabel.toLowerCase()}"></div>
        </div>
        ${P.tints ? `<div class="tool-group"><h4>Bottle tint</h4><div class="opt-grid">${Object.keys(P.tints).map((t) => `<button type="button" class="opt-btn" data-tint="${t}" aria-pressed="${t === P.tint}">${t}</button>`).join("")}</div></div>` : ""}
      </div>
      <div>
        <div class="mug-view" id="${id}-view" aria-label="3D ${P.title.toLowerCase()} preview. Drag to rotate, scroll or pinch to zoom." role="img"></div>
        <div class="wrap-editor">
          <div class="mug-wrap-label"><span>Design wrap — drag items here</span><span>${P.wrapLabel}</span></div>
          <div class="stage-wrap" style="padding:10px"><canvas class="stage-canvas" id="${id}-canvas" style="aspect-ratio:${P.W}/${P.H}"></canvas></div>
        </div>
        <div class="stage-bar">
          <span class="stage-hint" id="${id}-hint">Drag to rotate · scroll / pinch to zoom</span>
          <div class="btn-row">
            <button type="button" class="btn btn-ghost btn-sm" id="${id}-reset">${ICONS.reset} Reset</button>
            <button type="button" class="btn btn-ghost btn-sm" id="${id}-preview">${ICONS.eye} Preview</button>
            <button type="button" class="btn btn-ghost btn-sm" id="${id}-edit" hidden>${ICONS.edit} Edit Again</button>
            <button type="button" class="btn btn-primary btn-sm" id="${id}-download">${ICONS.download} Download Design</button>
          </div>
        </div>
      </div>
    </div>`;
  const $ = (s) => root.querySelector(s);
  const studio = $(`#${id}-studio`), view = $(`#${id}-view`);

  /* ----- 2D wrap editor ----- */
  let texturePass = false;
  const dc = new DesignCanvas($(`#${id}-canvas`), {
    width: P.W, height: P.H,
    background: (g, W, H) => {
      if (P.transparent) {
        if (texturePass) return;                       // keep the print transparent on clear plastic
        g.fillStyle = "#e9eef6"; g.fillRect(0, 0, W, H); // editor backdrop = "clear"
        g.fillStyle = "rgba(1,17,45,.05)"; for (let x = 0; x < W; x += 40) for (let y = (x / 40) % 2 ? 0 : 40; y < H; y += 80) g.fillRect(x, y, 40, 40);
      } else { g.fillStyle = kind === "mug" ? state.color : state.color; g.fillRect(0, 0, W, H); }
    },
    guides: (g, W, H, k) => {
      g.save();
      if (P.guide) { g.fillStyle = "rgba(1,17,45,.07)"; g.fillRect(W * P.guide.from, 0, W * (P.guide.to - P.guide.from), H); }
      g.strokeStyle = "rgba(255,106,168,.4)"; g.setLineDash([8 * k, 8 * k]); g.lineWidth = 1.5 * k;
      g.beginPath();
      if (P.along) { g.moveTo(0, H / 2); g.lineTo(W, H / 2); } else { g.moveTo(W / 2, 0); g.lineTo(W / 2, H); }
      g.stroke(); g.setLineDash([]);
      g.fillStyle = "rgba(1,17,45,.4)"; g.font = `600 ${12 * k}px Jost, sans-serif`; g.textAlign = "center";
      if (P.guide) g.fillText(P.guide.label, W * (P.guide.from + P.guide.to) / 2, 18 * k);
      g.fillText("FRONT", P.along ? 40 * k : W / 2, P.along ? H / 2 - 6 * k : H - 10 * k);
      g.restore();
    },
    onChange: () => scheduleTexture()
  });
  buildPanels($(`#${id}-tools`), dc, { prefix: `pp${kind}`, textDefaults: P.textDefaults, stickerDefaults: P.stickerDefaults });

  /* ----- 3D scene ----- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  view.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const HOME = new THREE.Vector3(...P.home); camera.position.copy(HOME);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, enablePan: false, minDistance: P.minD, maxDistance: P.maxD, minPolarAngle: 0.3, maxPolarAngle: 1.95 });
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc2dc, 0.8); rim.position.set(-4, 2, -3); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  // texture: "around" products map the canvas as-is; "along" (pen) rotates it to run down the barrel
  const texCanvas = document.createElement("canvas");
  const TS = 2048 / Math.max(P.W, P.H);
  if (P.along) { texCanvas.width = Math.round(P.H * TS); texCanvas.height = Math.round(P.W * TS); }
  else { texCanvas.width = Math.round(P.W * TS); texCanvas.height = Math.round(P.H * TS); }
  const texture = new THREE.CanvasTexture(texCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const group = new THREE.Group(); scene.add(group);
  const handle = P.build(group, texture, state);
  state.redraw = () => dc.changed();

  const sh = document.createElement("canvas"); sh.width = sh.height = 128;
  const sg = sh.getContext("2d"); const grd = sg.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,.45)"); grd.addColorStop(1, "rgba(0,0,0,0)"); sg.fillStyle = grd; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(P.shadowSize, P.shadowSize * (P.along ? 0.3 : 1)), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = P.shadowY; scene.add(shadow);

  const paintTexture = () => {
    const g = texCanvas.getContext("2d");
    texturePass = true;
    if (P.along) {
      // render the wrap upright, then rotate it into the barrel texture
      const tmp = document.createElement("canvas"); tmp.width = texCanvas.height; tmp.height = texCanvas.width;
      dc.renderTo(tmp.getContext("2d"), tmp.width / P.W, { selection: false });
      g.save(); g.clearRect(0, 0, texCanvas.width, texCanvas.height);
      g.translate(0, texCanvas.height); g.rotate(-Math.PI / 2); g.drawImage(tmp, 0, 0); g.restore();
    } else dc.renderTo(g, texCanvas.width / P.W, { selection: false });
    texturePass = false;
    texture.needsUpdate = true;
  };
  let queued = false;
  function scheduleTexture() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; paintTexture(); }); }

  const setColor = (c) => {
    state.color = c; handle.setColor(c);
    root.querySelectorAll("[data-pcolor]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pcolor === c)));
    dc.changed();
  };
  const setTint = (t) => {
    if (!P.tints?.[t]) return; state.tint = t; handle.setTint(P.tints[t]);
    root.querySelectorAll("[data-tint]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tint === t)));
    dc.changed();
  };
  root.querySelectorAll("[data-pcolor]").forEach((b) => b.addEventListener("click", () => setColor(b.dataset.pcolor)));
  root.querySelectorAll("[data-tint]").forEach((b) => b.addEventListener("click", () => setTint(b.dataset.tint)));
  $(`#${id}-pick`).addEventListener("input", (e) => setColor(e.target.value));

  /* ----- render loop (only while visible) ----- */
  let running = false, visible = false;
  const resize = () => { const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(view);
  const loop = () => { if (!running) return; controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop); };
  const update = () => { const should = visible && !document.hidden; if (should && !running) { running = true; requestAnimationFrame(loop); } else if (!should) running = false; };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(view);
  document.addEventListener("visibilitychange", update);

  /* ----- buttons ----- */
  const btnPreview = $(`#${id}-preview`), btnEdit = $(`#${id}-edit`);
  const setPreview = (on) => {
    studio.classList.toggle("preview-mode", on);
    btnPreview.hidden = on; btnEdit.hidden = !on;
    controls.autoRotate = on; controls.autoRotateSpeed = 2.2;
    dc.select(null);
    $(`#${id}-hint`).textContent = on ? `Preview mode — your finished ${P.title.toLowerCase()}` : "Drag to rotate · scroll / pinch to zoom";
    setTimeout(resize, 30);
    (on ? btnEdit : btnPreview).focus();
  };
  btnPreview.addEventListener("click", () => setPreview(true));
  btnEdit.addEventListener("click", () => setPreview(false));
  $(`#${id}-reset`).addEventListener("click", () => {
    if (dc.elements.length && !confirm(`Reset the ${P.title.toLowerCase()} and remove all decorations?`)) return;
    setColor(P.color); if (P.tints) setTint(P.tint);
    camera.position.copy(HOME); controls.target.set(0, 0, 0); controls.update();
    setPreview(false); dc.load(P.seed(P.W, P.H)); toast(`${P.title} reset`);
  });

  async function exportImage() {
    dc.select(null);
    if (document.fonts) await document.fonts.ready;
    paintTexture();
    const OUT_W = 1800, OUT_H = 1500, zone = 120;
    const prevSize = new THREE.Vector2(); renderer.getSize(prevSize);
    const prevPR = renderer.getPixelRatio(), prevAspect = camera.aspect;
    renderer.setPixelRatio(1); renderer.setSize(OUT_W, OUT_H - zone, false);
    camera.aspect = OUT_W / (OUT_H - zone); camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    const out = document.createElement("canvas"); out.width = OUT_W; out.height = OUT_H;
    const g = out.getContext("2d");
    const bg = g.createRadialGradient(OUT_W / 2, OUT_H * 0.4, 50, OUT_W / 2, OUT_H * 0.45, OUT_W * 0.75);
    bg.addColorStop(0, "#ffffff"); bg.addColorStop(1, "#ece8f0");
    g.fillStyle = bg; g.fillRect(0, 0, OUT_W, OUT_H);
    g.drawImage(renderer.domElement, 0, 0);          // same task as render → buffer still valid
    renderer.setPixelRatio(prevPR); renderer.setSize(prevSize.x, prevSize.y, false);
    camera.aspect = prevAspect; camera.updateProjectionMatrix();
    drawWatermark(g, OUT_W, OUT_H, await loadLogo(), "selztech5@gmail.com", zone);
    return out;
  }
  $(`#${id}-download`).addEventListener("click", async () => {
    if (await downloadCanvas(await exportImage(), `sel-z-tech-${kind}-design.png`)) toast(`Your ${P.title.toLowerCase()} design is downloading`);
  });

  dc.load(P.seed(P.W, P.H));
  resize();
  scheduleTexture();
  return {
    dc,
    onChange: (fn) => dc.subscribe(fn),
    getData: () => ({ color: state.color, tint: state.tint, elements: dc.serialize() }),
    load: (d) => { if (d.color) setColor(d.color); if (d.tint && P.tints) setTint(d.tint); dc.load(d.elements || []); },
    exportImage,
    actionBar: root.querySelector(".stage-bar .btn-row")
  };
}
