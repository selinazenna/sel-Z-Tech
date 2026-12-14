/* =========================================================
   SEL-Z-TECH — Ducky, the cursor companion 🦆 (every page)
   • Waits while the cursor moves; waddles over once it rests.
   • Gets close → turns evil red with sharp teeth (until you move away).
   • Evil + cursor still → it eats the cursor (hidden until you move/click/scroll).
   • Leaves fading webbed footprints.
   • Falls asleep when nothing moves for a while; wakes when you move.
   • A blue friend ignores the cursor and pecks words, tiles and buttons, leaving dents
     (they pop back out when you touch the mouse). While she sleeps he runs over to check on her.
     He only turns evil if you chase him with the cursor.
   • Touch: walks to where you tap. Hidden for "reduce motion" users.
   ========================================================= */
import { prefersReducedMotion } from "./main.js";

const REST_MS = 380;         // cursor still this long = "at rest"
const SPEED = 130;           // px/s while cute
const EVIL_SPEED = 210;      // px/s while charging
const STOP_DIST = 5;         // stops when its beak is this close to the cursor tip
const MOUTH_X = 29, MOUTH_Y = 28; // beak position relative to the feet (px)
const EAT_MS = 1400;         // how long it takes to gobble a cursor
const EVIL_DIST = 105;       // turns evil inside this distance (only when the cursor is resting)
const CALM_DIST = 160;       // calms down once the cursor is this far away
const STEP = 13;             // px walked between footprints
const PRINT_LIFE = 2600;     // ms a footprint takes to fade
const SLEEP_MS = 7000;       // no motion this long = nap time

const DUCK_SVG = `
<svg viewBox="0 0 120 110" aria-hidden="true">
  <defs>
    <radialGradient id="dk-g-body" cx="42%" cy="30%" r="75%">
      <stop offset="0" class="dk-s-b1" /><stop offset=".6" class="dk-s-b2" /><stop offset="1" class="dk-s-b3" />
    </radialGradient>
    <radialGradient id="dk-g-head" cx="38%" cy="28%" r="78%">
      <stop offset="0" class="dk-s-h1" /><stop offset=".55" class="dk-s-h2" /><stop offset="1" class="dk-s-b2" />
    </radialGradient>
    <linearGradient id="dk-g-wing" x1="0" y1="0" x2=".8" y2="1">
      <stop offset="0" class="dk-s-w1" /><stop offset="1" class="dk-s-w2" />
    </linearGradient>
    <filter id="dk-fluff" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="7" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
  <g class="dk-bob">
    <g class="dk-feet">
      <path class="dk-leg dk-leg-l" d="M45 84l-2 12" />
      <path class="dk-leg dk-leg-r" d="M58 84l3 11" />
      <path class="dk-foot dk-foot-l" d="M43 95.5l-4.5 4q7 2.4 14-.4z" />
      <path class="dk-foot dk-foot-r" d="M61 94.5l-3.5 4.4q7 2 13.5-1z" />
    </g>
    <g filter="url(#dk-fluff)">
      <path fill="url(#dk-g-wing)" d="M26 60Q9 55 7 41Q15 50 31 51Z" />
      <ellipse fill="url(#dk-g-body)" cx="50" cy="67" rx="30" ry="21" />
      <ellipse fill="url(#dk-g-body)" cx="67" cy="53" rx="13" ry="12" />
      <circle fill="url(#dk-g-head)" cx="76" cy="35" r="20" />
      <path fill="url(#dk-g-head)" d="M69 18q1-9 7-6q0-6 6-3q-3 4-4 10z" />
      <path fill="url(#dk-g-wing)" d="M24 57Q42 45 62 57Q59 72 45 75Q31 72 24 57Z" />
    </g>
    <path class="dk-feather" d="M30 60q12 5 26 1M33 65q10 4 21 1M38 70q7 2 13 0" />
    <g class="dk-cute">
      <path class="dk-beak" d="M91 37q11-2 20 1.6q1.6 3-2.6 4.4q-9 1.4-17.4-1z" />
      <path class="dk-beak-lo" d="M92 42q8 2 16 .6q-3 4.4-15 2.2z" />
      <circle cx="83" cy="32.5" r="4.6" fill="#2a1a12" />
      <circle cx="84.6" cy="30.9" r="1.6" fill="#fff" />
      <circle cx="81.8" cy="34.6" r=".8" fill="#fff" opacity=".7" />
      <ellipse cx="80" cy="44" rx="4.6" ry="2.6" fill="#ff7fb5" opacity=".35" />
    </g>
    <g class="dk-sleep">
      <path class="dk-beak" d="M91 38q11-2 20 1.6q1.6 3-2.6 4.4q-9 1.4-17.4-1z" />
      <path class="dk-beak-lo" d="M92 43q8 2 16 .6q-3 4.4-15 2.2z" />
      <path d="M79 33q4 3.6 8 0" stroke="#2a1a12" stroke-width="2.2" stroke-linecap="round" fill="none" />
      <ellipse cx="80" cy="44" rx="4.6" ry="2.6" fill="#ff7fb5" opacity=".5" />
    </g>
    <g class="dk-evil">
      <path d="M94 40.2h18.5v5.6L94 44.4z" fill="#3a0010" />
      <path d="M93 34.5L117 30l-4.5 10.4H94z" fill="#ff7b2e" />
      <path d="M95.5 40.4l1.9 4.4 1.9-4.4 1.9 4.6 1.9-4.6 1.9 4.6 1.9-4.6 1.9 4.4 1.9-4.4z" fill="#fff" />
      <g class="dk-jaw">
        <path d="M94 44.2l18.8 1.9 1.6 10.4-21.6-6.2z" fill="#e0551b" />
        <path d="M96 44.4l1.9-3.6 1.9 3.8 1.9-3.6 1.9 3.8 1.9-3.6 1.9 3.9 1.9-3.6 1.8 3.8z" fill="#fff" />
      </g>
      <ellipse cx="84" cy="34.4" rx="4.6" ry="3.3" fill="#ffd23f" />
      <rect x="83.3" y="31.2" width="1.5" height="6.4" rx=".7" fill="#2b0008" />
      <path d="M75.5 25.5l16 6.2" stroke="#2b0008" stroke-width="3.6" stroke-linecap="round" />
    </g>
  </g>
</svg>
<div class="dk-zzz"><span>z</span><span>z</span><span>Z</span></div>`;

function init() {
  if (prefersReducedMotion) return; // no wandering animal for people who asked for less motion
  if (new URLSearchParams(location.search).has("noducks")) return; // used by the local video-demo tour

  /* ----- DOM ----- */
  const canvas = document.createElement("canvas");
  canvas.className = "duck-prints"; canvas.setAttribute("aria-hidden", "true");
  const makeDuck = (prefix, cls) => { // each duck gets its own gradient ids so it can have its own colours
    const el = document.createElement("div");
    el.className = "duck " + cls; el.setAttribute("aria-hidden", "true");
    el.innerHTML = DUCK_SVG.replaceAll('id="dk-', `id="${prefix}-`).replaceAll("url(#dk-", `url(#${prefix}-`)
      + `<div class="dk-bubble"></div>`;
    return el;
  };
  const duck = makeDuck("dkp", "duck-pink");
  const pal = makeDuck("dkb", "duck-blue"); // her blue friend, who keeps checking on her
  document.body.append(canvas, pal, duck);
  const svg = duck.querySelector("svg"), palSvg = pal.querySelector("svg"), palSay = pal.querySelector(".dk-bubble");
  const g = canvas.getContext("2d");

  const W = 60, H = 55, FOOT_X = 26, FOOT_Y = 50; // rendered size & where the feet touch the ground
  let dpr = 1;
  const fit = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  };
  fit(); addEventListener("resize", fit);

  /* ----- state (page coordinates) ----- */
  const hero = document.querySelector(".hero");
  const heroBottom = hero ? hero.getBoundingClientRect().bottom + scrollY : innerHeight;
  const d = { x: innerWidth * (hero ? 0.16 : 0.86), y: Math.min(heroBottom, innerHeight) - 56, face: hero ? 1 : -1,
    evil: false, asleep: false, eating: 0, bites: 0, ate: false, walked: 0, foot: 0 };
  const cur = { x: 0, y: 0, cx: 0, cy: 0, seen: false, touch: false, moved: performance.now() };
  const prints = [];

  /* ----- her blue friend: pecks at the page, checks on her while she sleeps, turns evil if you chase him ----- */
  const BLUE = "#6fb2ff", RED = "#e0213f";
  const PECK_MS = 380, PECK_DX = 7, PECK_DY = 12; // one peck; how far the beak dips forward/down at the strike
  const CHASE_DIST = 120;                          // cursor moving this close to him = being chased
  const f = { x: d.x - 62 * d.face, y: d.y + 6, face: d.face, walked: 0, foot: 0, evil: false, chase: 0, sawHerEvil: false,
    mode: "pick", wait: performance.now() + 1200, el: null, bx: 0, by: 0, peckFace: 1, goSince: 0,
    peckStart: 0, pecks: 0, peckTotal: 0, nextVisit: 0, stayUntil: 0 };
  let herSleptAt = 0, sayTimer = 0;
  const say = (text, ms = 1700) => {
    palSay.textContent = text; pal.classList.add("talk");
    clearTimeout(sayTimer); sayTimer = setTimeout(() => pal.classList.remove("talk"), ms);
  };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const setPalEvil = (on) => { if (on !== f.evil) { f.evil = on; pal.classList.toggle("evil", on); if (on) say("!!", 900); else pal.classList.remove("eating"); } };
  const stopPecking = () => pal.classList.remove("pecking");

  // something on screen worth pecking: words, tiles/cards and buttons
  const PECKABLE = "main h1, main h2, main h3, main h4, main p, main li, main .btn, main button, main [class*='card'], main [class*='tile'], footer p";
  const pickTarget = () => {
    const vw = innerWidth, vh = innerHeight, found = [];
    document.querySelectorAll(PECKABLE).forEach((el) => {
      if (el.closest(".duck, .modal, header")) return;
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 12 || (r.width > vw * 0.9 && r.height > vh * 0.6)) return;
      if (r.top < 90 || r.top > vh - 40 || r.right < 40 || r.left > vw - 40) return;
      found.push([el, r]);
    });
    if (!found.length) return null;
    const [el, r] = pick(found);
    const x = Math.max(40, Math.min(vw - 40, r.left + r.width * (0.15 + Math.random() * 0.7)));
    const y = r.top + Math.min(r.height - 4, 6 + Math.random() * Math.max(4, Math.min(r.height - 10, 28)));
    return { el, x: x + scrollX, y: y + scrollY };
  };

  // dents: a dimple where the beak hit + the element squished in a little more each peck
  const dents = new Map(), dimples = [];
  const FLAT = { scale: "1", rotate: "0deg", translate: "0px 0px" };
  const dent = (el, x, y) => {
    const dim = document.createElement("i");
    dim.className = "dk-dent"; dim.style.left = x + "px"; dim.style.top = y + "px";
    document.body.append(dim); dimples.push(dim);
    const prev = dents.get(el), depth = Math.min((prev?.depth || 0) + 1, 4);
    const r = el.getBoundingClientRect(), side = x - scrollX < r.left + r.width / 2 ? -1 : 1;
    const to = { scale: String(1 - depth * 0.012), rotate: side * depth * 0.45 + "deg", translate: `0px ${depth * 1.2}px` };
    const hit = { scale: String(1 - depth * 0.012 - 0.025), rotate: to.rotate, translate: `0px ${depth * 1.2 + 2}px` };
    prev?.anim.cancel();
    const anim = el.animate([prev ? prev.to : FLAT, hit, to], { duration: 240, easing: "ease-out", fill: "forwards" });
    dents.set(el, { depth, to, anim });
  };
  const recover = () => { // touching the mouse pops every dent back out
    if (!dents.size && !dimples.length) return;
    dents.forEach(({ to, anim }, el) => {
      anim.cancel();
      el.animate([to, { scale: "1.015", rotate: "0deg", translate: "0px -1px" }, FLAT], { duration: 420, easing: "ease-out" });
    });
    dents.clear();
    dimples.splice(0).forEach((dm) => { dm.classList.add("pop"); setTimeout(() => dm.remove(), 420); });
  };
  addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") recover(); }, { passive: true });
  addEventListener("pointerdown", recover, { passive: true });
  addEventListener("wheel", recover, { passive: true });

  /* ----- cursor snack: the evil duck eats a resting cursor; any mouse use brings it back ----- */
  const root = document.documentElement;
  let snack = null;
  const crumbs = () => {
    for (let i = 0; i < 5; i++) {
      const c = document.createElement("i");
      c.className = "dk-crumb";
      c.style.left = cur.cx + 4 + "px"; c.style.top = cur.cy + 6 + "px";
      c.style.setProperty("--dx", (Math.random() * 36 - 18).toFixed(1) + "px");
      c.style.setProperty("--dy", (Math.random() * 22 + 10).toFixed(1) + "px");
      document.body.append(c); setTimeout(() => c.remove(), 700);
    }
  };
  const startEating = (now) => {
    d.eating = now; d.bites = 0; duck.classList.add("eating");
    root.classList.add("dk-cursor-eaten"); // hide the real cursor; a look-alike gets eaten instead
    snack = document.createElement("div");
    snack.className = "dk-snack"; snack.setAttribute("aria-hidden", "true");
    snack.style.setProperty("--eat", EAT_MS + "ms");
    snack.style.left = cur.cx + "px"; snack.style.top = cur.cy + "px";
    snack.innerHTML = `<svg viewBox="0 0 16 22"><path d="M1 1v16.5l4.3-4.1 2.9 6.6 2.8-1.2-2.9-6.5H15z" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
    document.body.append(snack);
  };
  const stopEating = () => { if (!d.eating) return; d.eating = 0; duck.classList.remove("eating"); snack?.remove(); snack = null; };
  const giveBackCursor = () => { if (d.eating || d.ate) { stopEating(); d.ate = false; root.classList.remove("dk-cursor-eaten"); } };

  const setPointer = (cx, cy) => { cur.cx = cx; cur.cy = cy; cur.x = cx + scrollX; cur.y = cy + scrollY; };
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    if (Math.abs(e.clientX - cur.cx) + Math.abs(e.clientY - cur.cy) < 2 && cur.seen) return; // ignore jitter-free repeats
    setPointer(e.clientX, e.clientY); cur.seen = true; cur.touch = false; cur.moved = performance.now();
    giveBackCursor();
  }, { passive: true });
  addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch") { giveBackCursor(); cur.moved = performance.now(); return; }
    setPointer(e.clientX, e.clientY); cur.seen = true; cur.touch = true; cur.moved = performance.now() - REST_MS + 120; // taps count as "rest" almost at once
  }, { passive: true });
  addEventListener("wheel", () => { giveBackCursor(); }, { passive: true });
  addEventListener("scroll", () => { if (cur.seen) setPointer(cur.cx, cur.cy); cur.moved = performance.now(); giveBackCursor(); }, { passive: true });
  addEventListener("keydown", () => { cur.moved = performance.now(); }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => { cur.seen = false; });

  /* ----- footprints ----- */
  const stamp = (ang, who = d, color = d.evil ? "#e0213f" : "#ff6aa8") => {
    const side = (who.foot ^= 1) ? 1 : -1;
    const ox = Math.cos(ang + Math.PI / 2) * 4.5 * side, oy = Math.sin(ang + Math.PI / 2) * 4.5 * side;
    prints.push({ x: who.x + ox, y: who.y + oy, ang, t: performance.now(), color });
    if (prints.length > 220) prints.shift();
  };
  const drawPrints = (now) => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = prints.length - 1; i >= 0; i--) {
      const p = prints[i], a = 1 - (now - p.t) / PRINT_LIFE;
      if (a <= 0) { prints.splice(i, 1); continue; }
      const sx = p.x - scrollX, sy = p.y - scrollY;
      if (sx < -20 || sy < -20 || sx > innerWidth + 20 || sy > innerHeight + 20) continue;
      g.save(); g.translate(sx, sy); g.rotate(p.ang); g.scale(1.1, 1.1);
      g.globalAlpha = a * 0.75;
      g.fillStyle = p.color;
      g.beginPath(); // a little webbed foot pointing the way it walked
      g.moveTo(-3, 0); g.lineTo(5, -4.6); g.lineTo(3.4, -1.4); g.lineTo(6.6, 0); g.lineTo(3.4, 1.4); g.lineTo(5, 4.6); g.closePath();
      g.fill();
      g.beginPath(); g.arc(-3.4, 0, 1.6, 0, Math.PI * 2); g.fill(); // heel pad
      g.restore();
    }
  };

  /* ----- render the duck ----- */
  const place = () => {
    duck.style.transform = `translate3d(${d.x - scrollX - FOOT_X}px, ${d.y - scrollY - FOOT_Y}px, 0)`;
    svg.style.transform = d.face < 0 ? "scaleX(-1)" : "";
    pal.style.transform = `translate3d(${f.x - scrollX - FOOT_X}px, ${f.y - scrollY - FOOT_Y}px, 0)`;
    palSvg.style.transform = f.face < 0 ? "scaleX(-1)" : "";
  };
  const setEvil = (on) => { if (on !== d.evil) { d.evil = on; duck.classList.toggle("evil", on); } };
  const setSleep = (on) => { if (on !== d.asleep) { d.asleep = on; duck.classList.toggle("asleep", on); } };

  /* ----- loop ----- */
  let last = performance.now(), running = false;
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    let walking = false;
    const docW = document.documentElement.scrollWidth, docH = document.documentElement.scrollHeight;
    const clampX = (x) => Math.max(FOOT_X, Math.min(docW - (W - FOOT_X), x));
    const clampY = (y) => Math.max(FOOT_Y, Math.min(docH - (H - FOOT_Y), y));

    // nap when nothing has moved for a while; wake the moment something does
    const still = now - cur.moved > SLEEP_MS;
    if (!still) setSleep(false);

    if (d.eating) { // chomp, chomp, chomp… then the cursor is gone and the duck is happy again
      const t = (now - d.eating) / EAT_MS;
      while (d.bites < 3 && t > [0.2, 0.5, 0.8][d.bites]) { crumbs(); d.bites++; }
      if (t >= 1) { stopEating(); d.ate = true; setEvil(false); }
    } else if (cur.seen && !d.asleep && !d.ate) {
      if (Math.abs(cur.x - d.x) > 8) d.face = cur.x > d.x ? 1 : -1;
      // walk so the beak ends up right at the cursor tip (never off the page)
      const tx = clampX(cur.x - MOUTH_X * d.face), ty = clampY(cur.y + MOUTH_Y);
      const dx = tx - d.x, dy = ty - d.y, dist = Math.hypot(dx, dy);
      const resting = now - cur.moved > REST_MS;
      if (d.evil && dist > CALM_DIST) setEvil(false);
      if (resting && dist < EVIL_DIST) setEvil(true);
      if (resting && dist > STOP_DIST) {
        const v = (d.evil ? EVIL_SPEED : SPEED) * dt, k = Math.min(1, v / dist);
        d.x += dx * k; d.y += dy * k; walking = true;
        d.walked += v;
        if (d.walked >= STEP) { d.walked = 0; stamp(Math.atan2(dy, dx)); }
      } else if (resting && d.evil && !cur.touch) startEating(now);
    }
    if (still && !walking && !d.eating) { setEvil(false); setSleep(true); }
    d.x = clampX(d.x); d.y = clampY(d.y);

    /* ----- the blue friend: pecks at the page, runs to check on her while she sleeps, bites back if chased ----- */
    if (d.asleep) { if (!herSleptAt) { herSleptAt = now; f.nextVisit = now + 1500; } } else herSleptAt = 0;
    let palWalking = false;
    const walkTo = (tx, ty, speed) => { // one step towards (tx, ty); returns the distance left
      const dx = clampX(tx) - f.x, dy = clampY(ty) - f.y, dist = Math.hypot(dx, dy);
      if (dist <= 3) return dist;
      const v = speed * dt, k = Math.min(1, v / dist);
      f.x += dx * k; f.y += dy * k; palWalking = true;
      if (Math.abs(dx) > 3) f.face = dx > 0 ? 1 : -1;
      f.walked += v;
      if (f.walked >= STEP) { f.walked = 0; stamp(Math.atan2(dy, dx), f, f.evil ? RED : BLUE); }
      return dist;
    };
    const leaveVisit = () => { pal.classList.remove("running"); if (f.mode === "visit" || f.mode === "stay") f.mode = "pick"; };

    // being chased? (the cursor keeps moving close to him) → evil until you stop or back off
    const cdist = Math.hypot(cur.x - f.x, cur.y - (f.y - 22));
    const chasing = cur.seen && !cur.touch && now - cur.moved < 250 && cdist < CHASE_DIST;
    f.chase = chasing ? Math.min(1.5, f.chase + dt) : Math.max(0, f.chase - dt * 0.6);
    if (!f.evil && f.chase > 0.45) { setPalEvil(true); stopPecking(); leaveVisit(); f.mode = "pick"; }
    if (f.evil && (f.chase === 0 || cdist > CALM_DIST + 40 || !cur.seen)) { setPalEvil(false); f.wait = now + 600; }

    if (d.evil && !f.sawHerEvil && !f.evil) say("?!", 1300);
    f.sawHerEvil = d.evil;

    if (f.evil) {
      // turn on the cursor and snap at it
      const bite = cdist < 70;
      pal.classList.toggle("eating", bite);
      if (!bite) walkTo(cur.x - MOUTH_X * (cur.x > f.x ? 1 : -1), cur.y + MOUTH_Y, 150);
      else f.face = cur.x > f.x ? 1 : -1;
    } else if (herSleptAt && (f.mode === "visit" || f.mode === "stay" || now > f.nextVisit)) {
      // she's asleep: every so often run over and check on her
      if (f.mode !== "visit" && f.mode !== "stay") { stopPecking(); f.mode = "visit"; }
      const side = f.x < d.x ? -1 : 1;
      if (f.mode === "visit") {
        pal.classList.add("running");
        if (walkTo(d.x + side * 38, d.y + 3, 240) <= 3) {
          f.mode = "stay"; f.stayUntil = now + 2300; pal.classList.remove("running");
          say(pick(["♥", "shh…", "zzz?", "♥ sleep well", "♥ ok?"]));
        }
      } else {
        f.face = d.x > f.x ? 1 : -1; // looks at her
        if (now > f.stayUntil) { f.mode = "pick"; f.wait = now + 300; f.nextVisit = now + 9000 + Math.random() * 7000; }
      }
    } else {
      leaveVisit();
      if (f.mode === "pick" && now > f.wait) {
        const t = pickTarget();
        if (t) {
          Object.assign(f, { mode: "go", el: t.el, bx: t.x, by: t.y, goSince: now, peckFace: t.x >= f.x ? 1 : -1 });
          // wandered far off-screen? pop back in at the nearest screen edge
          if (f.y < scrollY - 200) f.y = scrollY - 10;
          else if (f.y > scrollY + innerHeight + 200) f.y = scrollY + innerHeight + 60;
        } else f.wait = now + 1000;
      } else if (f.mode === "go") {
        const gone = f.by < scrollY + 60 || f.by > scrollY + innerHeight || !f.el.isConnected;
        if (gone || now - f.goSince > 9000) f.mode = "pick";
        else if (walkTo(f.bx - (MOUTH_X + PECK_DX) * f.peckFace, f.by - PECK_DY + MOUTH_Y, 120) <= 3) {
          f.face = f.peckFace;
          Object.assign(f, { mode: "peck", peckStart: now, pecks: 0, peckTotal: 3 + Math.floor(Math.random() * 3) });
          pal.classList.add("pecking");
        }
      } else if (f.mode === "peck") {
        const strikes = Math.min(f.peckTotal, Math.floor((now - f.peckStart) / PECK_MS + 0.5));
        while (f.pecks < strikes) { dent(f.el, f.bx, f.by); f.pecks++; }
        if (now - f.peckStart > f.peckTotal * PECK_MS) { stopPecking(); f.mode = "pick"; f.wait = now + 500 + Math.random() * 1200; }
      }
    }
    f.x = clampX(f.x); f.y = clampY(f.y);
    pal.classList.toggle("walking", palWalking);
    pal.style.zIndex = f.y > d.y ? 46 : 44; // whoever is lower on screen stands in front

    duck.classList.toggle("walking", walking);
    place();
    drawPrints(now);
    if (running) requestAnimationFrame(tick);
  };
  const start = () => { if (running) return; running = true; last = performance.now(); requestAnimationFrame(tick); };
  const stop = () => { running = false; };
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  place(); start();
}

init();
