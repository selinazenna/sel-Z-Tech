/* =========================================================
   SEL-Z-TECH — Signature pink particle waves (Three.js / GLSL)
   Variants:
     helix  – twin twisting ribbons (hero, recreates the reference)
     ribbon – a single flowing silk ribbon (section transitions)
     field  – a low rolling particle sea (footer)
   Interactions: cursor/touch displacement, click/tap ripples,
   idle floating, smooth reformation. Respects reduced motion.
   ========================================================= */
import * as THREE from "three";

export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = window.matchMedia("(pointer: coarse)").matches;
const small = () => window.innerWidth < 760;

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}

const VERT = /* glsl */ `
  uniform float uTime, uSize, uPixelRatio, uMouseStrength, uLength, uSpread, uYOffset;
  uniform vec2 uMouse;
  uniform vec3 uRipple;
  uniform vec3 uC1, uC2, uC3, uC4;
  attribute float aT;
  attribute float aStrand;
  attribute vec4 aRand;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float t = uTime;
    float x = aT * uLength * 0.5;
    vec3 p;
    float depthTone = 0.5;

  #if defined(HELIX)
    float lane = floor(aRand.x * 5.0) / 4.0 - 0.5;          // 5 parallel lines per ribbon
    float fuzz = (aRand.y - 0.5) * 0.10;
    float onLane = step(0.28, aRand.z);                      // 72% on lanes, rest scattered
    float across = mix((aRand.x - 0.5) * 0.9, lane * 0.62, onLane);
    float ang = x * 0.95 / uSpread - t * 0.32 + aStrand * 3.14159;
    float R = (1.05 + sin(x * 0.33 + t * 0.27) * 0.12) * uSpread;
    p = vec3(x + across * 0.55, cos(ang) * (R + fuzz), sin(ang) * (R + fuzz));
    p.y += across * sin(ang) * 0.35;
    p.y += sin(x * 0.22 + t * 0.21) * 0.28 * uSpread;
    depthTone = 0.5 + 0.5 * sin(ang);
  #elif defined(RIBBON)
    float b = (aStrand - 0.5);
    float tw = x * 0.55 + t * 0.28;
    float w = 1.1 * uSpread;
    p = vec3(x, sin(x * 0.42 + t * 0.35) * 0.75 * uSpread + b * cos(tw) * w, b * sin(tw) * w * 1.4);
    p += (aRand.xyz - 0.5) * 0.06;
    depthTone = 0.5 + 0.5 * sin(tw) * sign(b + 0.0001);
  #else /* FIELD */
    float z = (aStrand - 0.5) * 6.0;
    p = vec3(x, 0.0, z);
    p.y = sin(x * 0.55 + t * 0.55) * 0.28 + sin(z * 1.2 + x * 0.25 + t * 0.4) * 0.22 + sin(x * 1.7 - t * 0.3) * 0.06;
    p += (aRand.xyz - 0.5) * vec3(0.05, 0.04, 0.05);
    depthTone = clamp((z + 3.0) / 6.0, 0.0, 1.0);
  #endif

    // idle float
    p += vec3(sin(t * 0.6 + aRand.w * 6.2831), cos(t * 0.5 + aRand.y * 6.2831), sin(t * 0.4 + aRand.x * 6.2831)) * 0.025;
    p.y += uYOffset;

    // cursor displacement — smooth, reforms when strength eases back to 0
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    float infl = exp(-dist * dist / 0.85) * uMouseStrength;
    p.xy += (d / max(dist, 0.001)) * infl * 0.65;
    p.z += infl * (aRand.y - 0.35) * 1.3;

    // click / tap ripple
    float rt = uTime - uRipple.z;
    float ripple = 0.0;
    if (rt > 0.0 && rt < 4.5) {
      float rd = length(p.xy - uRipple.xy);
      ripple = exp(-pow(rd - rt * 2.6, 2.0) * 2.5) * exp(-rt * 0.85);
      p.z += ripple * 1.1;
      p.y += ripple * 0.3 * sin(rd * 5.0);
    }

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = uSize * (0.45 + aRand.w * 1.05) * (1.0 + infl * 0.6 + ripple * 0.8);
    gl_PointSize = size * uPixelRatio * (7.0 / -mv.z);

    vec3 c = mix(uC1, uC2, smoothstep(0.15, 0.85, aRand.x));
    c = mix(c, uC3, step(0.74, aRand.y) * 0.85);            // violet
    c = mix(c, uC4, step(0.88, fract(aRand.w * 3.7)) * 0.9); // copper / orange glints
    c *= 0.75 + depthTone * 0.55;
    vColor = c + vec3(1.0, 0.85, 0.9) * (infl * 0.25 + ripple * 0.35);
    vAlpha = (0.45 + depthTone * 0.75) * (0.95 + infl * 0.4);
  }
`;

const FRAG = /* glsl */ `
  uniform float uLight;          // 1 on the light theme: normal blending, no dark fringes
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    float core = pow(a, 5.0);
    vec3 col = mix(vColor * (a * 0.9 + core * 0.9), vColor * (0.82 + core * 0.35), uLight);
    gl_FragColor = vec4(col, a * vAlpha * mix(1.0, 0.85, uLight));
  }
`;

const PRESETS = {
  helix:  { count: 30000, mobile: 11000, camZ: 7.2, size: 2.5, define: "HELIX" },
  ribbon: { count: 18000, mobile: 7000,  camZ: 7.0, size: 2.2, define: "RIBBON" },
  field:  { count: 12000, mobile: 4500,  camZ: 5.2, size: 1.8, define: "FIELD" }
};

/**
 * createWaves(host, options)
 * @returns context { THREE, scene, camera, renderer, uniforms, onFrame(cb), visibleSize(), pointer }
 */
export function createWaves(host, opts = {}) {
  const variant = PRESETS[opts.variant] ? opts.variant : "helix";
  const preset = PRESETS[variant];

  if (!webglAvailable()) {
    const fb = document.createElement("div"); fb.className = "wave-fallback"; host.append(fb);
    return null;
  }

  const density = opts.density ?? 1;
  const count = Math.round((coarse || small() ? preset.mobile : preset.count) * density);

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
  const pr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
  renderer.setPixelRatio(pr);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.append(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, opts.camZ ?? preset.camZ);
  if (variant === "field") { camera.position.set(0, 1.4, preset.camZ); camera.lookAt(0, 0, 0); }

  // geometry
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const aT = new Float32Array(count);
  const aStrand = new Float32Array(count);
  const aRand = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    aT[i] = Math.random() * 2 - 1;
    aStrand[i] = variant === "helix" ? (i % 2) : Math.random();
    for (let k = 0; k < 4; k++) aRand[i * 4 + k] = Math.random();
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aT", new THREE.BufferAttribute(aT, 1));
  geo.setAttribute("aStrand", new THREE.BufferAttribute(aStrand, 1));
  geo.setAttribute("aRand", new THREE.BufferAttribute(aRand, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);

  const uniforms = {
    uTime: { value: 0 },
    uSize: { value: (opts.size ?? preset.size) },
    uPixelRatio: { value: pr },
    uMouse: { value: new THREE.Vector2(99, 99) },
    uMouseStrength: { value: 0 },
    uRipple: { value: new THREE.Vector3(0, 0, -99) },
    uLength: { value: 16 },
    uSpread: { value: 1 },
    uYOffset: { value: 0 },
    uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() },
    uC3: { value: new THREE.Color() }, uC4: { value: new THREE.Color() },
    uLight: { value: 0 }
  };

  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, uniforms,
    defines: { [preset.define]: "" },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });

  // colours follow the site theme (dark: glowing, additive / light: deeper inks, normal blending)
  const THEMES = {
    dark:  ["#a77bff", "#8b3dff", "#6a22d6", "#e6dcff"],   // lavender, purple, deep purple, lilac glints
    light: ["#8a4dff", "#6d28d9", "#5b21b6", "#a78bfa"]
  };
  const applyTheme = () => {
    const light = document.documentElement.dataset.theme === "light";
    const set = THEMES[light ? "light" : "dark"];
    [opts.c1, opts.c2, opts.c3, opts.c4].forEach((c, i) => uniforms["uC" + (i + 1)].value.set(c || set[i]));
    uniforms.uLight.value = light ? 1 : 0;
    mat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    mat.needsUpdate = true;
  };
  applyTheme();
  window.addEventListener("themechange", () => { applyTheme(); if (reducedMotion || !running) render(0); });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  // sizing
  let W = 1, H = 1;
  const visibleSize = () => {
    const dist = camera.position.length();
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist;
    return { w: h * camera.aspect, h };
  };
  const ctx = { THREE, scene, camera, renderer, uniforms, points, host, visibleSize, frames: [], resizers: [], pointer: { x: 0, y: 0, inside: false } };

  const placeAnchor = () => {
    if (!opts.anchor) return;
    const hr = host.getBoundingClientRect();
    const ar = opts.anchor.getBoundingClientRect();
    const cy = ar.top + ar.height * (opts.anchorFrac ?? 0.5) - hr.top;
    const ndcY = 1 - (cy / hr.height) * 2;
    uniforms.uYOffset.value = ndcY * visibleSize().h / 2;
  };

  const resize = () => {
    W = host.clientWidth || 1; H = host.clientHeight || 1;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    const vs = visibleSize();
    uniforms.uLength.value = vs.w * (variant === "field" ? 1.6 : 1.2);
    // keep the waves proportionate on tall/narrow (mobile) screens
    uniforms.uSpread.value = THREE.MathUtils.clamp(vs.w / 8, 0.62, 1.3);
    placeAnchor();
    ctx.resizers.forEach((f) => f(W, H));
    if (reducedMotion || !running) render(0);
  };

  // pointer
  let targetStrength = 0, lastMove = 0;
  const toWorld = (cx, cy) => {
    const r = host.getBoundingClientRect();
    const inside = cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
    const nx = ((cx - r.left) / r.width) * 2 - 1;
    const ny = -(((cy - r.top) / r.height) * 2 - 1);
    const vs = visibleSize();
    ctx.pointer.x = nx; ctx.pointer.y = ny; ctx.pointer.inside = inside;
    return { inside, x: nx * vs.w / 2, y: ny * vs.h / 2 + (variant === "field" ? -0.4 : 0) };
  };
  const onMove = (e) => {
    const w = toWorld(e.clientX, e.clientY);
    if (!w.inside) { targetStrength = 0; return; }
    uniforms.uMouse.value.set(w.x, w.y);
    targetStrength = 1; lastMove = performance.now();
  };
  const onDown = (e) => {
    const w = toWorld(e.clientX, e.clientY);
    if (!w.inside) return;
    uniforms.uMouse.value.set(w.x, w.y);
    uniforms.uRipple.value.set(w.x, w.y, uniforms.uTime.value);
    targetStrength = 1; lastMove = performance.now();
  };
  const onUp = (e) => { if (e.pointerType !== "mouse") targetStrength = 0; };
  if (opts.interactive !== false && !reducedMotion) {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
  }

  // loop — only while visible
  const clock = new THREE.Clock();
  let running = false, visible = true, raf = 0, elapsed = Math.random() * 20;
  function render(dt) {
    elapsed += dt;
    uniforms.uTime.value = elapsed;
    if (performance.now() - lastMove > 2600) targetStrength = 0;   // idle → waves reform
    uniforms.uMouseStrength.value += (targetStrength - uniforms.uMouseStrength.value) * Math.min(1, dt * 3.2);
    ctx.frames.forEach((f) => f(elapsed, dt));
    renderer.render(scene, camera);
  }
  const tick = () => {
    if (!running) return;
    render(Math.min(clock.getDelta(), 0.05));
    raf = requestAnimationFrame(tick);
  };
  const start = () => { if (running || reducedMotion) return; running = true; clock.getDelta(); raf = requestAnimationFrame(tick); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const update = () => (visible && !document.hidden ? start() : stop());

  new ResizeObserver(resize).observe(host);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }, { rootMargin: "100px" }).observe(host);
  }
  document.addEventListener("visibilitychange", update);
  window.addEventListener("load", placeAnchor);

  ctx.onFrame = (cb) => ctx.frames.push(cb);
  ctx.onResize = (cb) => { ctx.resizers.push(cb); cb(W, H); };
  ctx.renderOnce = () => render(0);
  ctx.reducedMotion = reducedMotion;

  if (opts.onSetup) opts.onSetup(ctx);
  resize();
  update();
  if (reducedMotion) { elapsed = 3.0; render(0); }
  return ctx;
}
