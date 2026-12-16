/* =========================================================
   SEL-Z-TECH — device scenes for the Services page
   Realistic monitor / laptop / tablet / phone mockups on a desk,
   each screen showing a live purple UI. Drawn in SVG (viewBox 500x400),
   so they stay sharp and animate:
     .float-a / .float-b  gentle bobbing (devices that "hover")
     .pulse               soft glow in and out
     .blink               cursor / LED blink
     .grow                chart bars rising
     .scan                security scan line sweeping a screen
     .spin                slow rotation
   ========================================================= */
let uid = 0;
const TABLE = 322;
const F = `font-family="Plus Jakarta Sans, system-ui, sans-serif"`;

/* ---------- shared gradients ---------- */
const defs = (p) => `<defs>
  <linearGradient id="${p}wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf8f4"/><stop offset="1" stop-color="#efe7f7"/></linearGradient>
  <linearGradient id="${p}desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".08" stop-color="#f1ecf6"/><stop offset="1" stop-color="#e2d9ee"/></linearGradient>
  <linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0f5c"/><stop offset=".45" stop-color="#6d28d9"/><stop offset=".75" stop-color="#a66bf0"/><stop offset="1" stop-color="#3b1a7a"/></linearGradient>
  <linearGradient id="${p}night" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a1036"/><stop offset="1" stop-color="#2d1466"/></linearGradient>
  <linearGradient id="${p}bez" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34333d"/><stop offset="1" stop-color="#14131a"/></linearGradient>
  <linearGradient id="${p}alu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f7"/><stop offset="1" stop-color="#b8b9c6"/></linearGradient>
  <linearGradient id="${p}alu2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9cad4"/><stop offset=".5" stop-color="#f6f6f9"/><stop offset="1" stop-color="#b3b4c0"/></linearGradient>
  <linearGradient id="${p}glare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="${p}btn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4dff"/><stop offset="1" stop-color="#5b8cff"/></linearGradient>
  <linearGradient id="${p}mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2dd4bf" stop-opacity="0"/><stop offset="1" stop-color="#2dd4bf" stop-opacity=".28"/></linearGradient>
  <radialGradient id="${p}shadow"><stop offset="0" stop-color="#2a1a55" stop-opacity=".35"/><stop offset="1" stop-color="#2a1a55" stop-opacity="0"/></radialGradient>
</defs>`;

/* wall with faint brickwork + desk */
const room = (p) => {
  let bricks = "";
  for (let r = 0; r < 12; r++) {
    const y = r * 27;
    bricks += `<line x1="0" y1="${y}" x2="500" y2="${y}"/>`;
    for (let c = (r % 2) * 34; c < 500; c += 68) bricks += `<line x1="${c}" y1="${y}" x2="${c}" y2="${y + 27}"/>`;
  }
  return `<rect width="500" height="400" fill="url(#${p}wall)"/>
  <g stroke="#d9cfe6" stroke-width="1" opacity=".55">${bricks}</g>
  <rect y="${TABLE}" width="500" height="${400 - TABLE}" fill="url(#${p}desk)"/>
  <rect y="${TABLE}" width="500" height="2" fill="#fff"/>`;
};
const shadow = (p, cx, w) => `<ellipse cx="${cx}" cy="${TABLE + 3}" rx="${w / 2}" ry="6" fill="url(#${p}shadow)"/>`;

/* ---------- screen contents (draw inside x,y,w,h) ---------- */
const S = {
  site(p, x, y, w, h, title = "Web Design") {
    const fs = Math.min(h * .13, w * .12);
    const trees = Array.from({ length: 24 }, (_, i) => {
      const tx = x + (i / 23) * w, th = h * (.1 + ((i * 37) % 7) / 50);
      return `${tx - w / 48},${y + h * .9} ${tx},${y + h * .9 - th} ${tx + w / 48},${y + h * .9}`;
    }).join(" ");
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${p}sky)"/>
      <circle class="pulse" cx="${x + w * .72}" cy="${y + h * .34}" r="${h * .11}" fill="#f5d0fe" opacity=".5"/>
      <path d="M${x} ${y + h * .78} L${x + w * .16} ${y + h * .5} L${x + w * .3} ${y + h * .64} L${x + w * .48} ${y + h * .36} L${x + w * .66} ${y + h * .6} L${x + w * .82} ${y + h * .46} L${x + w} ${y + h * .66} V${y + h} H${x}Z" fill="#4c1d95" opacity=".9"/>
      <path d="M${x + w * .48} ${y + h * .36} L${x + w * .53} ${y + h * .43} L${x + w * .46} ${y + h * .42}Z" fill="#fff" opacity=".55"/>
      <polygon points="${trees}" fill="#1e0b45"/>
      <rect x="${x}" y="${y + h * .9}" width="${w}" height="${h * .1}" fill="#1e0b45"/>
      <rect x="${x}" y="${y + h * .55}" width="${w}" height="${h * .45}" fill="url(#${p}mist)"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h * .11}" fill="#120830" opacity=".45"/>
      <text x="${x + w * .05}" y="${y + h * .075}" ${F} font-weight="800" font-size="${h * .055}" fill="#fff">Website</text>
      ${[0, 1, 2, 3].map((i) => `<rect x="${x + w * (.42 + i * .1)}" y="${y + h * .045}" width="${w * .06}" height="${h * .02}" rx="1" fill="#fff" opacity=".75"/>`).join("")}
      <text x="${x + w / 2}" y="${y + h * .47}" text-anchor="middle" ${F} font-weight="800" font-size="${fs}" fill="#fff">${title}</text>
      <rect x="${x + w * .3}" y="${y + h * .53}" width="${w * .4}" height="${h * .025}" rx="1" fill="#fff" opacity=".7"/>
      <rect x="${x + w * .36}" y="${y + h * .58}" width="${w * .28}" height="${h * .02}" rx="1" fill="#fff" opacity=".45"/>
      <rect x="${x + w * .41}" y="${y + h * .65}" width="${w * .18}" height="${h * .065}" rx="${h * .03}" fill="#fff" opacity=".9"/>`;
  },
  code(p, x, y, w, h) {
    const cols = ["#c084fc", "#7dd3fc", "#f0abfc", "#a5b4fc", "#fde68a", "#e9d5ff"];
    let lines = "";
    const n = 11, lh = (h * .8) / n;
    for (let i = 0; i < n; i++) {
      const ind = [0, 1, 2, 2, 1, 2, 3, 3, 2, 1, 0][i] * w * .05, x0 = x + w * .2 + ind;
      const a = w * (.08 + ((i * 13) % 5) * .03), b = w * (.1 + ((i * 7) % 6) * .04);
      lines += `<rect x="${x0}" y="${y + h * .12 + i * lh}" width="${a}" height="${lh * .42}" rx="1" fill="${cols[i % 6]}"/>
        <rect x="${x0 + a + w * .02}" y="${y + h * .12 + i * lh}" width="${b}" height="${lh * .42}" rx="1" fill="#fff" opacity=".35"/>`;
    }
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#15112b"/>
      <rect x="${x}" y="${y}" width="${w * .15}" height="${h}" fill="#1f1840"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + w * .03}" y="${y + h * (.14 + i * .1)}" width="${w * .09}" height="${h * .035}" rx="1" fill="#8b7fd6" opacity="${i === 1 ? .95 : .4}"/>`).join("")}
      <rect x="${x}" y="${y}" width="${w}" height="${h * .07}" fill="#0d0a1d"/>
      <circle cx="${x + w * .03}" cy="${y + h * .035}" r="${h * .015}" fill="#f472b6"/><circle cx="${x + w * .06}" cy="${y + h * .035}" r="${h * .015}" fill="#fbbf24"/><circle cx="${x + w * .09}" cy="${y + h * .035}" r="${h * .015}" fill="#34d399"/>
      ${lines}
      <rect class="blink" x="${x + w * .62}" y="${y + h * .12 + 8 * lh}" width="${w * .008 + 1}" height="${lh * .7}" fill="#fff"/>`;
  },
  dash(p, x, y, w, h) {
    const bars = [.35, .55, .45, .7, .6, .85, .75];
    const bw = (w * .5) / bars.length;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${p}night)"/>
      ${[0, 1, 2].map((i) => `<rect x="${x + w * (.05 + i * .31)}" y="${y + h * .07}" width="${w * .28}" height="${h * .2}" rx="${h * .03}" fill="#fff" opacity=".08"/>
        <rect x="${x + w * (.08 + i * .31)}" y="${y + h * .12}" width="${w * .1}" height="${h * .03}" rx="1" fill="#c4b5fd" opacity=".8"/>
        <text x="${x + w * (.08 + i * .31)}" y="${y + h * .23}" ${F} font-weight="800" font-size="${h * .07}" fill="#fff">${["+24%", "1.2k", "98%"][i]}</text>`).join("")}
      <rect x="${x + w * .05}" y="${y + h * .34}" width="${w * .58}" height="${h * .58}" rx="${h * .03}" fill="#fff" opacity=".06"/>
      ${bars.map((v, i) => `<rect class="grow" style="animation-delay:${-i * .4}s" x="${x + w * .09 + i * bw}" y="${y + h * (.88 - v * .5)}" width="${bw * .6}" height="${h * v * .5}" rx="1.5" fill="${i % 2 ? "#a78bfa" : "#7c5cff"}"/>`).join("")}
      <rect x="${x + w * .67}" y="${y + h * .34}" width="${w * .28}" height="${h * .58}" rx="${h * .03}" fill="#fff" opacity=".06"/>
      <circle cx="${x + w * .81}" cy="${y + h * .58}" r="${Math.min(w, h) * .1}" fill="none" stroke="#3b2a7a" stroke-width="${h * .04}"/>
      <circle class="spin" cx="${x + w * .81}" cy="${y + h * .58}" r="${Math.min(w, h) * .1}" fill="none" stroke="#5b8cff" stroke-width="${h * .04}" stroke-dasharray="${Math.min(w, h) * .45} 999" stroke-linecap="round"/>
      <path d="M${x + w * .09} ${y + h * .5} L${x + w * .2} ${y + h * .44} L${x + w * .32} ${y + h * .47} L${x + w * .45} ${y + h * .38} L${x + w * .58} ${y + h * .4}" stroke="#f0abfc" stroke-width="${Math.max(1, h * .012)}" fill="none"/>`;
  },
  chat(p, x, y, w, h) {
    const b = (bx, by, bw, me) => `<rect x="${bx}" y="${by}" width="${bw}" height="${h * .1}" rx="${h * .05}" fill="${me ? `url(#${p}btn)` : "#ece6fb"}"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#faf7ff"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h * .12}" fill="#fff"/>
      <circle cx="${x + w * .07}" cy="${y + h * .06}" r="${h * .035}" fill="url(#${p}btn)"/>
      <text x="${x + w * .13}" y="${y + h * .08}" ${F} font-weight="700" font-size="${h * .05}" fill="#2a1a55">AI Assistant</text>
      ${b(x + w * .05, y + h * .2, w * .5, 0)}${b(x + w * .4, y + h * .35, w * .55, 1)}${b(x + w * .05, y + h * .5, w * .62, 0)}${b(x + w * .5, y + h * .65, w * .45, 1)}
      <rect x="${x + w * .05}" y="${y + h * .8}" width="${w * .22}" height="${h * .1}" rx="${h * .05}" fill="#ece6fb"/>
      ${[0, 1, 2].map((i) => `<circle class="pulse" style="animation-delay:${i * .3}s" cx="${x + w * (.1 + i * .06)}" cy="${y + h * .85}" r="${h * .018}" fill="#7c5cff"/>`).join("")}`;
  },
  shield(p, x, y, w, h) {
    const cx = x + w / 2, cy = y + h * .5, s = Math.min(w, h) * .34;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${p}night)"/>
      ${[1, 1.5, 2].map((k) => `<circle cx="${cx}" cy="${cy}" r="${s * k}" fill="none" stroke="#7c5cff" stroke-opacity="${.5 / k}"/>`).join("")}
      <path d="M${cx} ${cy - s} L${cx + s * .8} ${cy - s * .65} V${cy - s * .05} C${cx + s * .8} ${cy + s * .55} ${cx + s * .4} ${cy + s * .85} ${cx} ${cy + s} C${cx - s * .4} ${cy + s * .85} ${cx - s * .8} ${cy + s * .55} ${cx - s * .8} ${cy - s * .05} V${cy - s * .65}Z" fill="url(#${p}btn)"/>
      <rect x="${cx - s * .3}" y="${cy - s * .05}" width="${s * .6}" height="${s * .45}" rx="${s * .08}" fill="#fff"/>
      <path d="M${cx - s * .18} ${cy - s * .05} v-${s * .14} a${s * .18} ${s * .18} 0 0 1 ${s * .36} 0 v${s * .14}" fill="none" stroke="#fff" stroke-width="${s * .09}"/>
      <circle cx="${cx}" cy="${cy + s * .16}" r="${s * .07}" fill="#5b21b6"/>
      <rect class="scan" style="--scan:${h * .9}px" x="${x}" y="${y}" width="${w}" height="${h * .1}" fill="#7dd3fc" opacity=".22"/>
      <text x="${x + w * .05}" y="${y + h * .1}" ${F} font-weight="700" font-size="${h * .055}" fill="#a7f3d0">● Protected</text>`;
  },
  design(p, x, y, w, h) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#241a45"/>
      <rect x="${x}" y="${y}" width="${w * .16}" height="${h}" fill="#1a1236"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + w * .03}" y="${y + h * (.1 + i * .12)}" width="${w * .1}" height="${h * .05}" rx="1" fill="#8b7fd6" opacity=".5"/>`).join("")}
      <rect x="${x + w * .22}" y="${y + h * .1}" width="${w * .56}" height="${h * .8}" rx="2" fill="#fff"/>
      <circle class="pulse" cx="${x + w * .4}" cy="${y + h * .38}" r="${h * .14}" fill="#8a4dff"/>
      <rect x="${x + w * .45}" y="${y + h * .3}" width="${w * .2}" height="${h * .25}" rx="3" fill="#5b8cff" opacity=".85" transform="rotate(10 ${x + w * .55} ${y + h * .42})"/>
      <text x="${x + w * .5}" y="${y + h * .74}" text-anchor="middle" ${F} font-weight="800" font-size="${h * .08}" fill="#2a1a55">BRAND</text>
      <rect x="${x + w * .34}" y="${y + h * .79}" width="${w * .32}" height="${h * .025}" rx="1" fill="#c4b5fd"/>
      ${["#8a4dff", "#5b8cff", "#f0abfc", "#fde68a", "#2a1a55"].map((c, i) => `<rect x="${x + w * .83}" y="${y + h * (.12 + i * .13)}" width="${w * .12}" height="${h * .09}" rx="2" fill="${c}"/>`).join("")}`;
  },
  app(p, x, y, w, h) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f6f2ff"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h * .34}" fill="url(#${p}sky)"/>
      <text x="${x + w * .08}" y="${y + h * .2}" ${F} font-weight="800" font-size="${Math.min(h * .07, w * .12)}" fill="#fff">Hello!</text>
      <rect x="${x + w * .08}" y="${y + h * .24}" width="${w * .5}" height="${h * .025}" rx="1" fill="#fff" opacity=".7"/>
      ${[0, 1, 2].map((i) => `<rect x="${x + w * .08}" y="${y + h * (.4 + i * .17)}" width="${w * .84}" height="${h * .13}" rx="${h * .03}" fill="#fff" stroke="#e4dcf7"/>
        <circle cx="${x + w * .19}" cy="${y + h * (.465 + i * .17)}" r="${h * .035}" fill="${["#8a4dff", "#5b8cff", "#f0abfc"][i]}"/>
        <rect x="${x + w * .3}" y="${y + h * (.445 + i * .17)}" width="${w * .45}" height="${h * .025}" rx="1" fill="#2a1a55" opacity=".7"/>
        <rect x="${x + w * .3}" y="${y + h * (.48 + i * .17)}" width="${w * .3}" height="${h * .02}" rx="1" fill="#2a1a55" opacity=".3"/>`).join("")}`;
  },
};

/* ---------- devices ---------- */
let clipN = 0;
const screen = (p, kind, x, y, w, h, arg) => {
  const id = `${p}c${clipN++}`;
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/></clipPath>
    <g clip-path="url(#${id})">${S[kind](p, x, y, w, h, arg)}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${p}glare)"/></g>`;
};

// iMac-style monitor standing on the desk
const monitor = (p, kind, cx, top, w, arg) => {
  const h = w * .62, x = cx - w / 2, chin = h * .13;
  return `${shadow(p, cx, w * .5)}
    <path d="M${cx - w * .07} ${top + h + chin} L${cx + w * .07} ${top + h + chin} L${cx + w * .09} ${TABLE - 5} L${cx - w * .09} ${TABLE - 5}Z" fill="url(#${p}alu2)"/>
    <rect x="${cx - w * .2}" y="${TABLE - 6}" width="${w * .4}" height="6" rx="3" fill="url(#${p}alu)"/>
    <rect x="${x}" y="${top}" width="${w}" height="${h + chin}" rx="${w * .03}" fill="url(#${p}alu)"/>
    <rect x="${x}" y="${top}" width="${w}" height="${h}" rx="${w * .03}" fill="url(#${p}bez)"/>
    <rect x="${x}" y="${top + h - 4}" width="${w}" height="4" fill="url(#${p}bez)"/>
    ${screen(p, kind, x + w * .025, top + w * .025, w * .95, h - w * .05, arg)}`;
};
// laptop sitting on the desk, lid open
const laptop = (p, kind, cx, w, arg) => {
  const lidH = w * .62, base = 7, x = cx - w / 2, top = TABLE - base - lidH;
  return `${shadow(p, cx, w * 1.1)}
    <rect x="${x}" y="${top}" width="${w}" height="${lidH}" rx="${w * .035}" fill="url(#${p}bez)"/>
    ${screen(p, kind, x + w * .035, top + w * .035, w * .93, lidH - w * .06, arg)}
    <path d="M${x - w * .08} ${TABLE - base} H${x + w * 1.08} L${x + w * 1.04} ${TABLE} H${x - w * .04}Z" fill="url(#${p}alu)"/>
    <rect x="${cx - w * .1}" y="${TABLE - base}" width="${w * .2}" height="2.5" rx="1.2" fill="#9a9bab"/>`;
};
// tablet / phone propped upright on the desk (these hover gently)
const slab = (p, kind, cx, w, h, r, arg, cls = "float-b") => {
  const x = cx - w / 2, top = TABLE - h - 4, b = w * .06;
  return `${shadow(p, cx, w * .9)}<g class="${cls}">
    <rect x="${x}" y="${top}" width="${w}" height="${h}" rx="${r}" fill="url(#${p}bez)"/>
    <rect x="${x + .6}" y="${top + .6}" width="${w - 1.2}" height="${h - 1.2}" rx="${r}" fill="none" stroke="#6b6a78" stroke-width="1"/>
    ${screen(p, kind, x + b, top + b * 1.6, w - b * 2, h - b * 3.2, arg)}</g>`;
};
const tablet = (p, kind, cx, w, arg) => slab(p, kind, cx, w, w * 1.36, w * .08, arg);
const phone = (p, kind, cx, w, arg) => slab(p, kind, cx, w, w * 1.95, w * .16, arg, "float-a");

/* server tower (IT support) */
const tower = (p, cx, w) => {
  const h = w * 1.9, x = cx - w / 2, top = TABLE - h;
  return `${shadow(p, cx, w * 1.2)}
    <rect x="${x}" y="${top}" width="${w}" height="${h}" rx="6" fill="url(#${p}bez)"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + w * .12}" y="${top + h * (.08 + i * .15)}" width="${w * .76}" height="${h * .11}" rx="3" fill="#24232d" stroke="#45444f"/>
      <circle class="blink" style="animation-delay:${i * .35}s" cx="${x + w * .24}" cy="${top + h * (.135 + i * .15)}" r="2.6" fill="${i === 3 ? "#fbbf24" : "#4ade80"}"/>
      <rect x="${x + w * .42}" y="${top + h * (.128 + i * .15)}" width="${w * .36}" height="2.4" rx="1.2" fill="#6b6a78"/>`).join("")}
    <circle class="pulse" cx="${cx}" cy="${top + h * .9}" r="${w * .07}" fill="#8a4dff"/>`;
};


/* ---------- neon circuit-board scenes (dark, glowing) ---------- */
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const CX = 250, CY = 262;
const plane = `transform="translate(${CX} ${CY}) scale(1.3 .5) translate(${-CX} ${-CY})"`;
function circuit(p, c1, c2, seed) {
  const r = rnd(seed); let traces = "", flows = "", pads = "", parts = "";
  const N = 40;
  for (let i = 0; i < N; i++) {
    const th = (i / N) * Math.PI * 2 + r() * .1;
    let x = CX + Math.cos(th) * 78, y = CY + Math.sin(th) * 78;
    let d = Math.round(th / (Math.PI / 4)) * (Math.PI / 4);
    let path = `M${x.toFixed(1)} ${y.toFixed(1)}`;
    for (let s = 0; s < 3; s++) {
      const L = (s === 0 ? 20 : 30) + r() * (s === 0 ? 60 : 120);
      x += Math.cos(d) * L; y += Math.sin(d) * L; path += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
      d += (r() < .5 ? -1 : 1) * Math.PI / 4;
    }
    const hot = r() < .3, col = hot ? c2 : c1;
    traces += `<path d="${path}" stroke="${col}" stroke-opacity="${hot ? .75 : .5}"/>`;
    pads += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${col}" opacity=".9"/>`;
    if (i % 2 === 0) flows += `<path class="flow" style="animation-delay:${(-r() * 4).toFixed(2)}s" d="${path}" stroke="${hot ? "#fff" : c2}" stroke-dasharray="10 420"/>`;
  }
  for (let i = 0; i < 26; i++) {
    const x = 20 + r() * 460, y = 90 + r() * 340, w = 8 + r() * 22;
    if (Math.hypot(x - CX, y - CY) < 110) continue;
    parts += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(w * .5).toFixed(1)}" rx="1.5" fill="#1b1533" stroke="${c1}" stroke-opacity=".35"/>`
      + (r() < .5 ? `<circle class="blink" style="animation-delay:${(-r() * 2).toFixed(2)}s" cx="${(x + w / 2).toFixed(1)}" cy="${(y + w * .25).toFixed(1)}" r="2" fill="${c2}"/>` : "");
  }
  return `<g ${plane}>
    <g fill="none" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round">${traces}</g>
    ${parts}${pads}
    <g fill="none" stroke-width="2.4" stroke-linecap="round" filter="url(#${p}soft)">${flows}</g>
  </g>`;
}
function neonBase(p, c1, c2, seed) {
  const r = rnd(seed + 7);
  const bokeh = Array.from({ length: 14 }, () => `<circle cx="${(r() * 500).toFixed(0)}" cy="${(r() * 130).toFixed(0)}" r="${(8 + r() * 22).toFixed(0)}" fill="${r() < .55 ? c2 : c1}" opacity="${(.25 + r() * .35).toFixed(2)}"/>`).join("");
  const oct = Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return `${(CX + Math.cos(a) * 74).toFixed(1)},${(CY + Math.sin(a) * 74).toFixed(1)}`; }).join(" ");
  return `<defs>
      <radialGradient id="${p}nbg" cx=".5" cy=".62" r=".75"><stop offset="0" stop-color="#1d1038"/><stop offset=".6" stop-color="#0d0820"/><stop offset="1" stop-color="#05030d"/></radialGradient>
      <filter id="${p}blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="${p}soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4"/></filter>
      <filter id="${p}glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      <radialGradient id="${p}vig" cx=".5" cy=".5" r=".7"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
    </defs>
    <rect width="500" height="400" fill="url(#${p}nbg)"/>
    <g filter="url(#${p}blur)">${bokeh}</g>
    ${circuit(p, c1, c2, seed)}
    <g ${plane}>
      <polygon class="pulse" points="${oct}" fill="none" stroke="${c2}" stroke-width="14" filter="url(#${p}glow)"/>
      <polygon points="${oct}" fill="#120a24" stroke="${c2}" stroke-width="3" vector-effect="non-scaling-stroke"/>
      <circle cx="${CX}" cy="${CY}" r="56" fill="none" stroke="${c2}" stroke-opacity=".5" stroke-width="6" stroke-dasharray="1.5 4"/>
    </g>`;
}
const neonEnd = (p) => `<rect width="500" height="400" fill="url(#${p}vig)"/>`;

// pieces that stand on the glowing platform
const PIECES = {
  lock: (p) => `<defs><linearGradient id="${p}lk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f9a8d4"/></linearGradient></defs>
    <g class="float-a">
      <g class="pulse" filter="url(#${p}glow)"><path d="M224 196v-26a26 26 0 0 1 52 0v26" fill="none" stroke="#ff4fd8" stroke-width="18"/><rect x="208" y="192" width="84" height="66" rx="12" fill="#ff4fd8"/></g>
      <path d="M224 196v-26a26 26 0 0 1 52 0v26" fill="none" stroke="url(#${p}lk)" stroke-width="11" stroke-linecap="round"/>
      <rect x="208" y="192" width="84" height="66" rx="12" fill="url(#${p}lk)"/>
      <rect x="208" y="192" width="84" height="12" rx="6" fill="#fff" opacity=".7"/>
      <circle cx="250" cy="220" r="7" fill="#3b0a3a"/><rect x="247" y="222" width="6" height="18" rx="3" fill="#3b0a3a"/>
    </g>`,
  chip: (p) => `<defs><linearGradient id="${p}ch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5fd"/><stop offset="1" stop-color="#6d28d9"/></linearGradient></defs>
    <g class="float-a">
      <rect class="pulse" x="200" y="168" width="100" height="100" rx="16" fill="#a78bfa" filter="url(#${p}glow)"/>
      <g stroke="#ddd6fe" stroke-width="4" stroke-linecap="round">${[0, 1, 2, 3].map((i) => `<path d="M${215 + i * 23} 168v-14M${215 + i * 23} 268v14M200 ${183 + i * 23}h-14M300 ${183 + i * 23}h14"/>`).join("")}</g>
      <rect x="200" y="168" width="100" height="100" rx="16" fill="url(#${p}ch)"/>
      <rect x="212" y="180" width="76" height="76" rx="10" fill="#1b0f3d" opacity=".55"/>
      <text x="250" y="232" text-anchor="middle" ${F} font-weight="800" font-size="34" fill="#fff">AI</text>
      <path class="pulse" d="M312 150c2 10 6 14 16 16-10 2-14 6-16 16-2-10-6-14-16-16 10-2 14-6 16-16z" fill="#fff"/>
    </g>`,
  gear: (p) => {
    const teeth = 10, R = 50, r0 = 38;
    let d = "";
    for (let i = 0; i < teeth * 2; i++) { const a = (i / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? r0 : R; const a2 = a + Math.PI / teeth;
      d += `${i ? "L" : "M"}${(250 + Math.cos(a) * rr).toFixed(1)} ${(212 + Math.sin(a) * rr).toFixed(1)} L${(250 + Math.cos(a2 - .08) * rr).toFixed(1)} ${(212 + Math.sin(a2 - .08) * rr).toFixed(1)} `; }
    return `<defs><linearGradient id="${p}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>
      <g class="float-a">
        <circle class="pulse" cx="250" cy="212" r="56" fill="#38bdf8" filter="url(#${p}glow)"/>
        <g class="spin"><path d="${d}Z" fill="url(#${p}gr)"/></g>
        <circle cx="250" cy="212" r="24" fill="#0c1730"/>
        <path d="M238 212l9 9 16-17" fill="none" stroke="#7dd3fc" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;
  },
  brackets: (p) => `<g class="float-a">
      <g class="pulse" filter="url(#${p}glow)" stroke="#60a5fa" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M222 176l-36 36 36 36M278 176l36 36-36 36M262 164l-24 96"/></g>
      <g stroke="#e0e7ff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M222 176l-36 36 36 36M278 176l36 36-36 36M262 164l-24 96"/></g>
    </g>`,
};
const neonScene = (piece, c1, c2, seed) => (p) => `${neonBase(p, c1, c2, seed)}${PIECES[piece](p)}${neonEnd(p)}`;

/* ---------- one scene per service ---------- */
const SCENES = {
  "web-development": (p) => `${monitor(p, "site", 255, 36, 270)}${laptop(p, "site", 92, 150)}${tablet(p, "site", 400, 92)}${phone(p, "site", 466, 42)}`,
  "software-development": (p) => `${monitor(p, "code", 245, 36, 280)}${laptop(p, "app", 88, 140)}${phone(p, "app", 430, 54)}`,
  "cybersecurity": neonScene("lock", "#4f6dff", "#ff4fd8", 11),
  "ui-ux-design": (p) => `${laptop(p, "app", 120, 190)}${tablet(p, "app", 330, 120)}${phone(p, "app", 440, 58)}`,
  "graphic-design": (p) => `${monitor(p, "design", 240, 36, 290)}${tablet(p, "design", 430, 96)}`,
  "digital-solutions": (p) => `${monitor(p, "dash", 250, 36, 280)}${laptop(p, "dash", 84, 136)}${phone(p, "dash", 440, 54)}`,
  "ai-integration": neonScene("chip", "#5b6bff", "#a78bfa", 23),
  "it-support": (p) => `${monitor(p, "dash", 220, 36, 270)}${tower(p, 430, 70)}${phone(p, "chat", 60, 44)}`,
};

export function deviceScene(id) {
  const p = `ds${(uid++).toString(36)}`;
  const scene = SCENES[id] || SCENES["web-development"];
  const neonIds = ["cybersecurity", "ai-integration"];
  return neonIds.includes(id) ? `${defs(p)}${scene(p)}` : `${defs(p)}${room(p)}${scene(p)}`;
}
