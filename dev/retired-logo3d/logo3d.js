/* =========================================================
   SEL-Z-TECH — 3D "wall sign" logo for the home hero
   A blue→violet metallic Z, a chrome S swash behind it, a chrome
   orbit ring with a travelling blue sphere, all casting soft
   shadows onto an invisible wall so it reads as a mounted sign.
   ========================================================= */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function createLogo3D(host) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    host.classList.add("logo3d-fallback");
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(28, 1.25, 0.1, 100);
  camera.position.set(0, 0, 10.5);

  /* ---------- lights ---------- */
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-2.2, 3.2, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  key.shadow.radius = 10;
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.PointLight(0x6d7bff, 18, 12);
  rim.position.set(3, -1, 2.5);
  scene.add(rim);

  /* ---------- wall: the plaque behind is CSS; this plane only catches shadows ---------- */
  const wallZ = -1.4;
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.38 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), shadowMat);
  wall.position.z = wallZ;
  wall.receiveShadow = true;
  scene.add(wall);
  const haloMat = new THREE.MeshBasicMaterial({ map: radialTexture(), transparent: true, depthWrite: false, color: 0x5a4dff, blending: THREE.AdditiveBlending, opacity: 0.32 });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 5), haloMat);
  halo.position.z = wallZ + 0.02;
  scene.add(halo);

  /* ---------- the sign ---------- */
  const sign = new THREE.Group();
  scene.add(sign);

  // warm champagne-silver metal for the S and the orbit
  const champagne = new THREE.MeshPhysicalMaterial({ color: 0xeadfc8, metalness: 1, roughness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.12 });

  // Z: two bars plus a deeper, raised diagonal (so the S can tuck behind it)
  const zTex = gradientTexture();
  zTex.repeat.set(1 / 3.0, 1 / 2.1);
  zTex.offset.set(0.5, 0.5);
  const zFront = new THREE.MeshPhysicalMaterial({ map: zTex, metalness: 0.6, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 });
  const zSide = new THREE.MeshPhysicalMaterial({ color: 0x2c2f8f, metalness: 1, roughness: 0.25 });
  const zPart = (pts, depth) => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => v(x, y))),
      { depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 4 });
    const m = new THREE.Mesh(geo, [zFront, zSide]);
    m.castShadow = true;
    sign.add(m);
  };
  zPart([[-0.95, 1.0], [1.45, 1.0], [1.45, 0.62], [-0.7, 0.62]], 0.3);                    // top bar
  zPart([[-1.45, -0.62], [1.2, -0.62], [0.95, -1.0], [-1.45, -1.0]], 0.3);                 // bottom bar
  zPart([[0.77, 1.0], [1.45, 1.0], [1.45, 0.62], [-0.77, -1.0], [-1.45, -1.0], [-1.45, -0.62]], 0.62); // diagonal

  // S: a calligraphic swash. The upper bowl lies over the Z's top-left; the rest runs behind the diagonal.
  const sCurves = [
    new THREE.CubicBezierCurve(v(0.35, 1.08), v(-0.6, 1.45), v(-1.8, 0.95), v(-1.25, 0.2)),
    new THREE.CubicBezierCurve(v(-1.25, 0.2), v(-0.95, -0.15), v(-0.5, -0.05), v(-0.15, 0.0)),
    new THREE.CubicBezierCurve(v(-0.15, 0.0), v(0.5, 0.05), v(1.0, -0.45), v(0.6, -0.85)),
    new THREE.CubicBezierCurve(v(0.6, -0.85), v(0.35, -1.55), v(-1.2, -1.62), v(-1.95, -1.12)),
  ];
  const sWidth = (t) => 0.022 + 0.27 * Math.exp(-(((t - 0.27) / 0.16) ** 2)) + 0.15 * Math.exp(-(((t - 0.8) / 0.14) ** 2));
  const samples = sampleCurves(sCurves, 260);
  const split = samples.findIndex((p) => p.seg >= 2);
  const sOpts = { depth: 0.14, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 };
  const sFront = new THREE.Mesh(new THREE.ExtrudeGeometry(ribbonShape(samples.slice(0, split + 1), sWidth), sOpts), champagne);
  sFront.position.z = 0.4;           // over the bars, under the raised diagonal
  const sBack = new THREE.Mesh(new THREE.ExtrudeGeometry(ribbonShape(samples.slice(split), sWidth), sOpts), champagne);
  sBack.position.z = -0.42;          // behind the Z
  sFront.castShadow = sBack.castShadow = true;
  sign.add(sFront, sBack);

  // orbit: an open, tapered, tilted swoosh (front at the bottom, behind at the top)
  const A0 = -2.79, A1 = 2.44, RX = 2.55, RY = 0.8, RZ = 1.1, PHI = 0.42;
  const orbitPoint = (a, out = new THREE.Vector3()) => {
    const x = RX * Math.cos(a), y = RY * Math.sin(a), z = -RZ * Math.sin(a);
    return out.set(x * Math.cos(PHI) - y * Math.sin(PHI), x * Math.sin(PHI) + y * Math.cos(PHI), z);
  };
  class OrbitCurve extends THREE.Curve { getPoint(u, out) { return orbitPoint(A0 + (A1 - A0) * u, out); } }
  const curve = new OrbitCurve();
  const TS = 320, RS = 12;
  const ringGeo = new THREE.TubeGeometry(curve, TS, 1, RS, false);
  const pos = ringGeo.attributes.position, c = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= TS; i++) {
    const u = i / TS;
    curve.getPointAt(u, c);
    const r = 0.008 + 0.05 * Math.pow(Math.sin(Math.PI * u), 0.75);
    for (let j = 0; j <= RS; j++) {
      const k = i * (RS + 1) + j;
      q.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c);
      pos.setXYZ(k, q.x, q.y, q.z);
    }
  }
  pos.needsUpdate = true;
  const ring = new THREE.Mesh(ringGeo, champagne);
  ring.castShadow = true;
  sign.add(ring);

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 48, 32),
    new THREE.MeshPhysicalMaterial({ color: 0x1f4dff, metalness: 0.3, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03, emissive: 0x1238c0, emissiveIntensity: 0.5 }),
  );
  ball.castShadow = true;
  const ballHome = orbitPoint(0.3);
  ball.position.copy(ballHome);
  sign.add(ball);
  const placeBall = (t) => ball.position.set(ballHome.x, ballHome.y + Math.sin(t * 1.6) * 0.04, ballHome.z);

  let needsFrame = true;
  renderer.toneMappingExposure = 1.1;

  /* ---------- size ---------- */
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole sign in frame on narrow (tall) boxes
    camera.position.z = camera.aspect < 1.5 ? 9.4 * (1.5 / camera.aspect) : 9.4;
    camera.updateProjectionMatrix();
    needsFrame = true;
  };
  new ResizeObserver(resize).observe(host);

  /* ---------- pointer tilt ---------- */
  let tx = 0, ty = 0, rx = 0, ry = 0;
  if (!reduced) {
    window.addEventListener("pointermove", (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 2;
      ty = (e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  /* ---------- loop (paused while off screen) ---------- */
  let visible = true, raf = 0;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) loop(); }, { threshold: 0 }).observe(host);
  const clock = new THREE.Clock();

  function loop() {
    cancelAnimationFrame(raf);
    if (!visible) return;
    clock.getDelta(); const t = clock.elapsedTime;
    if (!reduced) {
      rx += (ty * 0.1 - rx) * 0.06;
      ry += (tx * 0.22 - ry) * 0.06;
      sign.rotation.x = rx + Math.sin(t * 0.6) * 0.03;
      sign.rotation.y = ry + Math.sin(t * 0.45) * 0.08;
      sign.position.y = Math.sin(t * 0.9) * 0.04;
    }
    placeBall(t);
    if (!reduced || needsFrame) { renderer.render(scene, camera); needsFrame = false; }
    if (!reduced) raf = requestAnimationFrame(loop);
  }

  resize();
  loop();
  host.parentElement.classList.add("logo3d-ready");
  return { renderer };
}

/* ---------- helpers ---------- */
function v(x, y) { return new THREE.Vector2(x, y); }

function sampleCurves(curves, n) {
  const lens = curves.map((c) => c.getLength()), total = lens.reduce((x, y) => x + y, 0);
  const out = []; let acc = 0;
  curves.forEach((c, seg) => {
    const m = Math.max(8, Math.round((n * lens[seg]) / total));
    for (let i = seg ? 1 : 0; i <= m; i++) {
      const u = i / m;
      out.push({ p: c.getPointAt(u), tg: c.getTangentAt(u), t: (acc + u * lens[seg]) / total, seg });
    }
    acc += lens[seg];
  });
  return out;
}

function ribbonShape(samples, width) {
  const left = [], right = [];
  for (const { p, tg, t } of samples) {
    const w = width(t), nx = -tg.y, ny = tg.x;
    left.push(v(p.x + nx * w, p.y + ny * w));
    right.push(v(p.x - nx * w, p.y - ny * w));
  }
  return new THREE.Shape(left.concat(right.reverse()));
}

function gradientTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const lg = g.createLinearGradient(160, 0, 96, 256);
  lg.addColorStop(0, "#2b5cff");
  lg.addColorStop(0.35, "#1f3fe0");
  lg.addColorStop(0.62, "#4b2fd8");
  lg.addColorStop(1, "#8a2ff0");
  g.fillStyle = lg; g.fillRect(0, 0, 256, 256);
  // a diagonal light streak
  const st = g.createLinearGradient(40, 40, 216, 216);
  st.addColorStop(0.38, "rgba(255,255,255,0)");
  st.addColorStop(0.5, "rgba(210,225,255,0.45)");
  st.addColorStop(0.62, "rgba(255,255,255,0)");
  g.fillStyle = st; g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function radialTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const rg = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  rg.addColorStop(0, "rgba(255,255,255,0.9)");
  rg.addColorStop(0.35, "rgba(255,255,255,0.35)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
