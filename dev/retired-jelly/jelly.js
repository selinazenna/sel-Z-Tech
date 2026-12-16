/* =========================================================
   SEL-Z-TECH — Jelly: a tiny glowing jellyfish companion
   • Drifts around the screen in soft pulses, tentacles trailing.
   • Leaves a trail of little bubbles that rise and fade.
   • Gets curious about a resting cursor and floats nearby (never touches anything).
   • Tap/click near her and she does a happy pulse with a bubble burst.
   Pure decoration: no pointer events, pauses when the tab is hidden,
   and stays off entirely for people who prefer reduced motion.
   ========================================================= */
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function init() {
  const canvas = document.createElement("canvas");
  canvas.className = "jelly-layer";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const g = canvas.getContext("2d");

  let W = 0, H = 0, dpr = 1;
  const fit = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  addEventListener("resize", fit);

  const S = W < 760 ? 0.78 : 1;               // overall size
  const BELL_W = 34 * S, BELL_H = 27 * S;
  const PULSE = 1.7;                           // seconds per swim stroke

  /* ----- the jellyfish ----- */
  const j = {
    x: W * 0.18, y: H * 0.7, vx: 0, vy: 0,
    ang: -Math.PI / 2,                         // direction the bell top points
    phase: Math.random(), tx: 0, ty: 0, nextTarget: 0, happy: 0
  };

  // tentacles: chains of points that trail behind the bell
  const TENT = 6, SEG = 9, SEG_LEN = 5.2 * S;
  const tentacles = Array.from({ length: TENT }, (_, k) => ({
    off: (k / (TENT - 1) - 0.5) * 0.8,        // where on the rim it hangs from (-0.4..0.4 of bell width)
    seed: Math.random() * 10,
    oral: k === 2 || k === 3,                  // the two frilly middle arms
    pts: Array.from({ length: SEG }, () => ({ x: j.x, y: j.y + 20 }))
  }));

  /* ----- bubbles ----- */
  const bubbles = [];
  const MAX_BUBBLES = 90;
  const addBubble = (x, y, big = false) => {
    if (bubbles.length >= MAX_BUBBLES) bubbles.shift();
    bubbles.push({
      x, y,
      r: (big ? 2.2 + Math.random() * 3 : 1.2 + Math.random() * 2.4) * S,
      vx: (Math.random() - 0.5) * 10,
      vy: -(8 + Math.random() * 14),
      wob: Math.random() * 6.28,
      life: 1, decay: 0.32 + Math.random() * 0.25
    });
  };

  /* ----- cursor (only watched, never changed) ----- */
  const cur = { x: -999, y: -999, moved: 0, seen: false };
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    cur.x = e.clientX; cur.y = e.clientY; cur.moved = performance.now(); cur.seen = true;
  }, { passive: true });
  addEventListener("pointerdown", (e) => {
    if (Math.hypot(e.clientX - j.x, e.clientY - j.y) < 90 * S) {
      j.happy = 1;
      for (let i = 0; i < 14; i++) addBubble(j.x + (Math.random() - 0.5) * BELL_W, j.y + (Math.random() - 0.3) * BELL_H, true);
    }
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => { cur.seen = false; });

  const pickTarget = (now) => {
    const margin = 70;
    const resting = cur.seen && now - cur.moved > 1800;
    if (resting && Math.random() < 0.65) {
      // curious: float to a spot near (not on) the cursor
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 50;
      j.tx = cur.x + Math.cos(a) * d; j.ty = cur.y + Math.sin(a) * d;
    } else {
      j.tx = margin + Math.random() * (W - margin * 2);
      j.ty = margin + 40 + Math.random() * (H - margin * 2 - 40);
    }
    j.tx = Math.max(margin, Math.min(W - margin, j.tx));
    j.ty = Math.max(margin, Math.min(H - margin, j.ty));
    j.nextTarget = now + 5000 + Math.random() * 5000;
  };

  const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  /* ----- simulation ----- */
  let bubbleClock = 0, lastStroke = 0;
  const step = (dt, now, t) => {
    if (now > j.nextTarget || Math.hypot(j.tx - j.x, j.ty - j.y) < 30) pickTarget(now);

    // turn the bell slowly toward the target (with a gentle wander)
    const want = Math.atan2(j.ty - j.y, j.tx - j.x) + Math.sin(t * 0.7) * 0.35;
    j.ang += angDiff(j.ang, want) * Math.min(1, dt * 0.9);

    // swim stroke: a quick push at the start of each pulse, then a long glide
    j.phase = (j.phase + dt / PULSE) % 1;
    const push = j.phase < 0.28 ? Math.sin((j.phase / 0.28) * Math.PI) : 0;
    const thrust = push * (46 + j.happy * 60) * S;
    j.vx += Math.cos(j.ang) * thrust * dt;
    j.vy += Math.sin(j.ang) * thrust * dt;
    if (j.phase < lastStroke) {                                      // new stroke → a puff of bubbles
      for (let i = 0; i < 3; i++) addBubble(j.x - Math.cos(j.ang) * BELL_H * 0.6 + (Math.random() - 0.5) * BELL_W * 0.6,
                                            j.y - Math.sin(j.ang) * BELL_H * 0.6 + (Math.random() - 0.5) * BELL_W * 0.6);
    }
    lastStroke = j.phase;

    // water drag + a tiny bob
    const drag = Math.exp(-1.25 * dt);
    j.vx *= drag; j.vy *= drag;
    j.vy += Math.sin(t * 1.3) * 2 * dt;
    j.x += j.vx * dt; j.y += j.vy * dt;

    // keep her on screen (soft walls)
    const m = 30;
    if (j.x < m) j.vx += (m - j.x) * 2 * dt;
    if (j.x > W - m) j.vx -= (j.x - (W - m)) * 2 * dt;
    if (j.y < m + 40) j.vy += (m + 40 - j.y) * 2 * dt;
    if (j.y > H - m) j.vy -= (j.y - (H - m)) * 2 * dt;

    j.happy = Math.max(0, j.happy - dt * 0.8);

    // steady trail of bubbles while moving
    bubbleClock += dt * (0.4 + Math.min(1, Math.hypot(j.vx, j.vy) / 40));
    if (bubbleClock > 0.16) {
      bubbleClock = 0;
      addBubble(j.x - Math.cos(j.ang) * BELL_H * 0.4 + (Math.random() - 0.5) * BELL_W * 0.5,
                j.y - Math.sin(j.ang) * BELL_H * 0.4 + (Math.random() - 0.5) * BELL_W * 0.5);
    }

    // tentacles follow the rim, drift backwards and sway
    const ca = Math.cos(j.ang), sa = Math.sin(j.ang);
    const bx = -ca, by = -sa;                  // "backwards" (away from the bell top)
    const px = -sa, py = ca;                   // sideways
    for (const tn of tentacles) {
      const p0 = tn.pts[0];
      p0.x = j.x + px * tn.off * BELL_W + bx * BELL_H * 0.08;
      p0.y = j.y + py * tn.off * BELL_W + by * BELL_H * 0.08;
      for (let i = 1; i < SEG; i++) {
        const p = tn.pts[i], prev = tn.pts[i - 1];
        const sway = Math.sin(t * 2.4 - i * 0.55 + tn.seed) * (tn.oral ? 0.9 : 0.6) * S;
        p.x += bx * 0.9 * S * 60 * dt + px * sway;
        p.y += by * 0.9 * S * 60 * dt + py * sway;
        const dx = p.x - prev.x, dy = p.y - prev.y, d = Math.hypot(dx, dy) || 1;
        const len = SEG_LEN * (tn.oral ? 0.85 : 1);
        p.x = prev.x + (dx / d) * len; p.y = prev.y + (dy / d) * len;
      }
    }

    // bubbles rise, wobble and fade
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.wob += dt * 3;
      b.x += (b.vx + Math.sin(b.wob) * 6) * dt;
      b.y += b.vy * dt;
      b.vx *= 0.98;
      b.life -= b.decay * dt;
      if (b.life <= 0) bubbles.splice(i, 1);
    }
  };

  /* ----- drawing ----- */
  const drawBubbles = () => {
    const light = document.documentElement.dataset.theme === "light";   // champagne bubbles vanish on light backgrounds
    for (const b of bubbles) {
      const a = Math.min(1, b.life * 1.4) * 0.75;
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      g.strokeStyle = light ? `rgba(90, 60, 220, ${a * 0.8})` : `rgba(200, 215, 255, ${a})`;
      g.lineWidth = 0.9;
      g.stroke();
      g.fillStyle = light ? `rgba(124, 92, 255, ${a * 0.10})` : `rgba(91, 140, 255, ${a * 0.12})`;
      g.fill();
      g.beginPath();
      g.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.28, 0, Math.PI * 2);
      g.fillStyle = light ? `rgba(255, 255, 255, ${a})` : `rgba(255, 255, 255, ${a * 0.85})`;
      g.fill();
    }
  };

  const drawTentacles = () => {
    g.lineCap = "round";
    for (const tn of tentacles) {
      const pts = tn.pts;
      for (let i = 1; i < SEG; i++) {
        const k = i / SEG;
        const a = (1 - k) * 0.9;
        g.beginPath();
        g.moveTo(pts[i - 1].x, pts[i - 1].y);
        g.lineTo(pts[i].x, pts[i].y);
        g.lineWidth = (tn.oral ? 3.4 : 1.4) * S * (1 - k * 0.7);
        g.strokeStyle = tn.oral
          ? `rgba(${120 - k * 40}, ${90 - k * 30}, 255, ${a})`
          : `rgba(${150 - k * 60}, ${180 - k * 80}, 255, ${a * 0.85})`;
        g.stroke();
      }
    }
  };

  const drawBell = (t) => {
    // squash and stretch with the swim stroke
    const c = j.phase < 0.28 ? Math.sin((j.phase / 0.28) * Math.PI) : 0;
    const w = BELL_W * (1 - 0.14 * c), h = BELL_H * (1 + 0.1 * c);

    g.save();
    g.translate(j.x, j.y);
    g.rotate(j.ang + Math.PI / 2);             // local "up" = bell top

    // outer glow
    const glow = g.createRadialGradient(0, -h * 0.4, 2, 0, -h * 0.4, w * 1.4);
    glow.addColorStop(0, `rgba(91, 140, 255, ${0.30 + j.happy * 0.25})`);
    glow.addColorStop(0.5, "rgba(124, 92, 255, 0.14)");
    glow.addColorStop(1, "rgba(40, 20, 120, 0)");
    g.fillStyle = glow;
    g.beginPath(); g.arc(0, -h * 0.4, w * 1.4, 0, Math.PI * 2); g.fill();

    // bell shape: dome with a softly scalloped rim
    const bell = () => {
      g.beginPath();
      g.moveTo(-w / 2, 0);
      g.bezierCurveTo(-w / 2, -h * 1.15, w / 2, -h * 1.15, w / 2, 0);
      const lobes = 6;
      for (let i = lobes; i > 0; i--) {
        const x1 = w / 2 - (w / lobes) * i, x0 = x1 + w / lobes;
        g.quadraticCurveTo((x0 + x1) / 2, 3.2 * S + Math.sin(t * 4 + i) * 0.8, x1, 0);
      }
      g.closePath();
    };
    const body = g.createLinearGradient(0, -h, 0, 2);
    body.addColorStop(0, "rgba(160, 200, 255, 0.95)");    // icy blue top
    body.addColorStop(0.35, "rgba(130, 100, 255, 0.88)"); // violet
    body.addColorStop(0.8, "rgba(60, 40, 190, 0.8)");
    body.addColorStop(1, "rgba(225, 230, 250, 0.9)");    // chrome rim
    bell();
    g.fillStyle = body;
    g.fill();
    g.lineWidth = 1.3 * S;
    g.strokeStyle = "rgba(190, 210, 255, 0.95)";
    g.shadowColor = "rgba(91, 140, 255, 0.9)";
    g.shadowBlur = 10;
    g.stroke();
    g.shadowBlur = 0;

    // shine + speckles
    g.beginPath();
    g.ellipse(-w * 0.17, -h * 0.68, w * 0.14, h * 0.1, -0.5, 0, Math.PI * 2);
    g.fillStyle = "rgba(255, 255, 255, 0.55)";
    g.fill();
    g.fillStyle = "rgba(220, 230, 255, 0.8)";
    for (const [sx, sy] of [[0.12, -0.55], [0.24, -0.35], [-0.05, -0.32], [0.02, -0.75]]) {
      g.beginPath(); g.arc(sx * w, sy * h, 0.9 * S, 0, Math.PI * 2); g.fill();
    }

    // little sleepy-happy face
    const blink = (t % 4.2) < 0.13;
    g.strokeStyle = "rgba(20, 16, 70, 0.9)";
    g.fillStyle = "rgba(20, 16, 70, 0.9)";
    g.lineWidth = 1.1 * S;
    for (const ex of [-0.17, 0.17]) {
      g.beginPath();
      if (blink || j.happy > 0.2) { g.arc(ex * w, -h * 0.33, 1.8 * S, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else { g.arc(ex * w, -h * 0.33, 1.5 * S, 0, Math.PI * 2); g.fill(); }
    }
    g.beginPath();
    g.arc(0, -h * 0.25, 2 * S, Math.PI * 0.15, Math.PI * 0.85);
    g.stroke();
    g.fillStyle = "rgba(150, 120, 255, 0.45)";
    for (const cx of [-0.3, 0.3]) { g.beginPath(); g.arc(cx * w, -h * 0.24, 2.2 * S, 0, Math.PI * 2); g.fill(); }

    g.restore();
  };

  /* ----- loop ----- */
  let last = performance.now(), t = 0, running = false;
  const frame = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now; t += dt;
    step(dt, now, t);
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter";
    drawBubbles();
    drawTentacles();
    g.globalCompositeOperation = "source-over";
    drawBell(t);
    requestAnimationFrame(frame);
  };
  const start = () => { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
  const stop = () => { running = false; };
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  pickTarget(performance.now());
  start();
}

if (!reduced) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
}
