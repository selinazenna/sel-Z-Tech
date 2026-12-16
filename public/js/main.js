/* =========================================================
   SEL-Z-TECH — Shared layout & interactions
   (header, footer, cursor, reveals, tilt, animated logo)
   ========================================================= */
import { SITE } from "./config.js";
import { ICONS } from "./icons.js";
import { SERVICES } from "./data/services.js";

export const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = window.matchMedia("(pointer: fine)").matches;

const NAV = [
  { href: "/", label: "Home", page: "home" },
  { href: "/about", label: "About Us", page: "about" },
  { href: "/services", label: "Services", page: "services" },
  { href: "/work", label: "Our Work", page: "work" },
  { href: "/playground", label: "Creative Playground", page: "playground" },
  { href: "/contact", label: "Contact", page: "contact" }
];
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export { esc };

/* ---------- Logo (vector, so it recolours with the theme) ----------
   The SZ monogram: a blue→violet Z, a chrome S swash, and a chrome orbit
   ring with a blue sphere, over the SEL-Z / TECH wordmark. The home hero
   shows the same mark in 3D (logo3d.js). Reference art: assets/brand-source/. */
const SZ_Z = "M220 62 L396 62 L396 92.4 L276 206 L384 206 L368 238 L204 238 L204 207.6 L324 94 L236 94 Z";
const SZ_S = "M385.0 34.2 L380.0 31.1 L374.5 28.3 L368.7 25.9 L362.6 23.7 L356.3 21.8 L349.7 20.1 L343.0 18.8 L336.1 17.7 L329.1 16.8 L322.0 16.3 L314.8 16.0 L307.6 15.9 L300.3 16.1 L293.0 16.6 L285.7 17.3 L278.5 18.3 L271.3 19.5 L264.2 21.0 L257.2 22.8 L250.3 24.8 L243.6 27.1 L237.1 29.6 L230.7 32.4 L224.6 35.5 L218.7 38.8 L213.1 42.5 L207.7 46.4 L202.7 50.7 L198.0 55.3 L193.8 60.2 L189.9 65.5 L186.6 71.2 L183.8 77.2 L181.7 83.6 L180.3 90.3 L179.6 97.2 L179.6 104.3 L180.5 111.4 L182.1 118.7 L184.7 126.3 L188.1 132.6 L192.0 137.9 L196.4 142.5 L201.2 146.7 L206.4 150.5 L211.9 154.0 L217.7 157.1 L223.7 160.0 L230.0 162.7 L236.5 165.2 L243.1 167.6 L250.0 169.8 L257.0 171.9 L264.1 173.9 L271.2 175.8 L278.4 177.7 L285.7 179.5 L292.9 181.2 L300.1 182.9 L307.2 184.6 L314.2 186.3 L321.1 187.9 L327.8 189.6 L334.2 191.2 L340.4 193.0 L346.3 194.7 L351.8 196.5 L357.0 198.3 L361.7 200.1 L365.9 201.9 L369.6 203.8 L372.7 205.6 L375.2 207.3 L377.0 208.8 L378.2 210.1 L378.9 211.0 L379.3 211.7 L379.6 212.3 L379.7 213.1 L379.6 214.7 L379.1 217.2 L378.2 219.8 L377.0 222.3 L375.4 225.0 L373.4 227.7 L370.9 230.5 L368.0 233.2 L364.7 236.0 L360.9 238.7 L356.8 241.3 L352.2 243.9 L347.4 246.4 L342.2 248.7 L336.8 251.0 L331.0 253.1 L325.1 255.0 L318.9 256.8 L312.6 258.5 L306.1 260.0 L299.5 261.3 L292.8 262.4 L286.0 263.4 L279.2 264.2 L272.3 264.9 L265.4 265.3 L258.6 265.6 L251.8 265.6 L245.0 265.5 L238.4 265.2 L231.9 264.7 L225.5 264.0 L219.2 263.0 L213.2 261.9 L207.4 260.6 L201.7 259.0 L196.4 257.3 L191.3 255.3 L186.4 253.1 L181.9 250.7 L177.5 248.1 L174.5 251.9 L178.3 255.7 L182.7 259.2 L187.4 262.5 L192.6 265.6 L198.0 268.4 L203.8 271.0 L209.9 273.4 L216.1 275.6 L222.7 277.6 L229.4 279.3 L236.3 280.8 L243.3 282.1 L250.5 283.2 L257.8 284.1 L265.2 284.7 L272.6 285.2 L280.1 285.4 L287.6 285.4 L295.0 285.2 L302.5 284.7 L309.9 284.0 L317.2 283.2 L324.5 282.0 L331.6 280.7 L338.6 279.1 L345.5 277.3 L352.2 275.3 L358.6 273.0 L364.9 270.5 L371.0 267.7 L376.8 264.6 L382.3 261.2 L387.6 257.5 L392.5 253.5 L397.1 249.1 L401.2 244.3 L404.9 239.2 L408.1 233.6 L410.6 227.6 L412.4 221.3 L413.3 214.7 L413.2 207.8 L411.7 201.2 L409.2 195.0 L405.8 189.4 L401.8 184.6 L397.2 180.4 L392.4 176.6 L387.2 173.3 L381.7 170.2 L376.0 167.5 L370.0 164.9 L363.8 162.5 L357.4 160.3 L350.8 158.1 L344.0 156.1 L337.1 154.2 L330.0 152.3 L322.9 150.6 L315.8 148.8 L308.6 147.1 L301.4 145.4 L294.2 143.7 L287.2 142.1 L280.2 140.4 L273.4 138.7 L266.8 137.0 L260.4 135.2 L254.2 133.4 L248.4 131.5 L242.9 129.6 L237.8 127.6 L233.1 125.6 L228.9 123.5 L225.2 121.5 L222.1 119.4 L219.5 117.5 L217.5 115.6 L216.1 113.9 L215.3 112.9 L213.7 109.0 L212.5 105.1 L211.8 101.3 L211.5 97.8 L211.6 94.4 L212.0 91.1 L212.8 87.8 L214.0 84.5 L215.6 81.2 L217.6 77.8 L220.0 74.5 L222.8 71.1 L226.1 67.8 L229.7 64.6 L233.7 61.4 L238.1 58.3 L242.8 55.3 L247.8 52.5 L253.1 49.8 L258.7 47.2 L264.4 44.8 L270.4 42.6 L276.5 40.5 L282.8 38.6 L289.2 37.0 L295.7 35.5 L302.3 34.2 L308.9 33.2 L315.5 32.3 L322.1 31.7 L328.7 31.3 L335.2 31.1 L341.7 31.2 L348.0 31.5 L354.3 32.1 L360.3 32.9 L366.3 33.9 L372.0 35.2 L377.5 36.8 L383.0 38.6Z";
export function logoSVG({ cls = "", animated = false, label = "Sel-Z-Tech", wordmark = true } = {}) {
  const u = "lg" + Math.random().toString(36).slice(2, 7);
  const vb = wordmark ? "0 -6 600 400" : "100 -6 400 310";
  return `
  <svg class="sz-logo ${animated ? "sz-anim" : ""} ${cls}" viewBox="${vb}" role="img" aria-label="${label}">
    <defs>
      <linearGradient id="${u}-z" x1="396" y1="62" x2="204" y2="238" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#3d7bff"/><stop offset=".45" stop-color="#4f55ff"/><stop offset="1" stop-color="#8a2be2"/>
      </linearGradient>
      <linearGradient id="${u}-c" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c9cdd9"/><stop offset=".7" stop-color="#8a8fa3"/><stop offset="1" stop-color="#eef0f6"/>
      </linearGradient>
      <radialGradient id="${u}-b" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#9fc0ff"/><stop offset=".5" stop-color="#2457ff"/><stop offset="1" stop-color="#0d2a99"/></radialGradient>
      <linearGradient id="${u}-l" x1="0" x2="1"><stop offset="0" stop-color="var(--logo-tech)" stop-opacity="0"/><stop offset="1" stop-color="var(--logo-tech)"/></linearGradient>
      <linearGradient id="${u}-r" x1="0" x2="1"><stop offset="0" stop-color="var(--logo-tech)"/><stop offset="1" stop-color="var(--logo-tech)" stop-opacity="0"/></linearGradient>
    </defs>
    <g class="lg-mark">
      <g transform="translate(300 150) rotate(-20.6)"><path class="lg-ring" d="M-180 0 A180 62 0 0 1 180 0" stroke="url(#${u}-c)"/></g>
      <path class="lg-s" d="${SZ_S}" fill="url(#${u}-c)"/>
      <path class="lg-zfill" d="${SZ_Z}" fill="url(#${u}-z)"/>
      <g transform="translate(300 150) rotate(-20.6)">
        <path class="lg-ring" d="M180 0 A180 62 0 0 1 -180 0" stroke="url(#${u}-c)"/>
        <circle class="lg-ball" cx="163" cy="-26" r="13" fill="url(#${u}-b)"/>
      </g>
    </g>
    ${wordmark ? `<text class="lg-word lg-sel" x="300" y="338" text-anchor="middle">SEL-Z</text>
    <g class="lg-lines"><rect x="96" y="370" width="130" height="3" rx="1.5" fill="url(#${u}-l)"/><rect x="374" y="370" width="130" height="3" rx="1.5" fill="url(#${u}-r)"/></g>
    <text class="lg-word lg-tech" x="302" y="382" text-anchor="middle">TECH</text>` : ""}
  </svg>`;
}
export function animatedLogo() {
  return `<div class="logo-anim">${logoSVG({ animated: true })}</div>`;
}

/* ---------- Light / dark theme ----------
   The <head> script sets data-theme before paint; this button flips it,
   remembers the choice and tells the canvases (waves, jelly) to recolour. */
export const currentTheme = () => document.documentElement.dataset.theme === "light" ? "light" : "dark";
function initThemeToggle(btn) {
  if (!btn) return;
  const sync = () => {
    const light = currentTheme() === "light";
    btn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    btn.title = light ? "Dark mode" : "Light mode";
  };
  btn.addEventListener("click", () => {
    const next = currentTheme() === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    sync();
    window.dispatchEvent(new CustomEvent("themechange", { detail: next }));
  });
  sync();
}

/* ---------- Header ---------- */
function renderHeader() {
  const host = document.getElementById("site-header");
  if (!host) return;
  const page = document.body.dataset.page;
  host.outerHTML = `
  <header class="site-header" id="top-header">
    <a class="skip-link" href="#main">Skip to content</a>
    <nav class="container nav" aria-label="Main">
      <a class="brand" href="/" aria-label="Sel-Z-Tech home">
        <span class="sig-lockup"><img class="sig-img" src="/assets/img/brand/sel-z-signature-sm.webp" width="300" height="243" alt=""><span class="sig-tech">TECHNOLOGIES</span></span>
      </a>
      <div class="nav-menu" id="nav-menu">
        <ul class="nav-links">
          ${NAV.map((n) => `<li><a href="${n.href}" ${n.page === page ? 'aria-current="page"' : ""}>${n.label}</a></li>`).join("")}
        </ul>
        <a class="btn btn-ghost btn-sm nav-account" href="/admin" id="nav-account" hidden>${ICONS.user}<span>Admin</span></a>
        <a class="btn btn-primary btn-sm nav-cta" href="/contact#inquiry">Get a Quote ${ICONS.arrow}</a>
      </div>
      <button class="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="nav-menu">
        <span></span><span></span><span></span>
      </button>
    </nav>
  </header>`;

  const header = document.getElementById("top-header");
  const toggle = header.querySelector(".nav-toggle");
  const setOpen = (open) => {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("nav-open")));
  header.querySelectorAll(".nav-menu a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- Footer ---------- */
export function socialLinks() {
  return Object.entries(SITE.social)
    .filter(([, url]) => url && url.trim())
    .map(([key, url]) => `<a href="${url}" target="_blank" rel="noopener" aria-label="Sel-Z-Tech on ${key}">${ICONS[key] || ICONS.globe}</a>`)
    .join("");
}

function renderFooter() {
  const host = document.getElementById("site-footer");
  if (!host) return;
  const year = new Date().getFullYear();
  const socials = socialLinks();
  host.outerHTML = `
  <footer class="site-footer">
    <div class="footer-waves wave-host" data-waves="field" aria-hidden="true"></div>
    <div class="footer-body">
      <div class="container">
        <div class="footer-grid">
          <div>
            <span class="footer-logo sig-lockup sig-lg" role="img" aria-label="Sel-Z-Tech"><img class="sig-img" src="/assets/img/brand/sel-z-signature.webp" width="1200" height="973" alt=""><span class="sig-tech">TECHNOLOGIES</span></span>
            <p style="font-size:.93rem;max-width:34ch">A creative technology company delivering innovative websites, software, design and digital solutions.</p>
            <p class="signature">Innovate · Build · Transform</p>
            ${socials ? `<div class="socials">${socials}</div>` : ""}
          </div>
          <div>
            <h4>Explore</h4>
            <ul>${NAV.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}</ul>
          </div>
          <div>
            <h4>Services</h4>
            <ul>${SERVICES.map((s) => `<li><a href="/services#${s.id}">${s.title.replace(" & Technical Services", "").replace(" & Application Development", " Development")}</a></li>`).join("")}</ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
              ${SITE.phone ? `<li><a href="tel:${SITE.phone.replace(/\s/g, "")}">${SITE.phone}</a></li>` : ""}
              ${SITE.whatsapp ? `<li><a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>` : ""}
              <li><a href="/contact#inquiry">Start a project</a></li>
            </ul>
            <a class="btn btn-ghost btn-sm" style="margin-top:20px" href="/contact#inquiry">Get a Quote ${ICONS.arrow}</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} Sel-Z-Tech. All rights reserved.</span>
          <span class="powered">Powered by Sel-Z-Tech</span>
        </div>
      </div>
    </div>
  </footer>`;
}

/* ---------- Reveal on scroll ---------- */
function splitWords(el) {
  // split plain text into animated words; an inline element (e.g. a gradient word) stays whole
  el.setAttribute("aria-label", el.textContent.trim().replace(/\s+/g, " "));
  let i = 0; const parts = [];
  const wrap = (html) => `<span class="w" aria-hidden="true"><span style="--i:${i++}">${html}</span></span>`;
  el.childNodes.forEach((n) => {
    if (n.nodeType === 3) n.textContent.split(/\s+/).filter(Boolean).forEach((w) => parts.push(wrap(esc(w))));
    else if (n.nodeType === 1) parts.push(wrap(n.outerHTML));
  });
  el.innerHTML = parts.join(" ");
}

export function initReveals(root = document) {
  root.querySelectorAll("[data-split]").forEach((el) => { if (!el.dataset.splitDone) { splitWords(el); el.dataset.splitDone = "1"; el.classList.add("split-words"); } });
  const els = root.querySelectorAll(".reveal, .split-words");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  els.forEach((e) => io.observe(e));
}

/* ---------- Card tilt (subtle, desktop only) ---------- */
export function initTilt(root = document) {
  if (!finePointer || prefersReducedMotion) return;
  root.querySelectorAll("[data-tilt]").forEach((el) => {
    el.classList.add("tilt");
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}

/* ---------- Custom cursor accent (native cursor stays visible) ---------- */
function initCursor() {
  if (!finePointer || prefersReducedMotion) return;
  const dot = document.createElement("div"); dot.className = "cursor-dot";
  const glow = document.createElement("div"); glow.className = "cursor-glow";
  document.body.append(dot, glow);
  let x = -100, y = -100, gx = -100, gy = -100, running = false;
  const loop = () => {
    gx += (x - gx) * 0.16; gy += (y - gy) * 0.16;
    dot.style.transform = `translate(${x}px, ${y}px)`;
    glow.style.transform = `translate(${gx}px, ${gy}px)`;
    if (Math.abs(x - gx) + Math.abs(y - gy) > 0.3) requestAnimationFrame(loop); else running = false;
  };
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    document.body.classList.add("cursor-on");
    const interactive = e.target.closest && e.target.closest("a, button, [role=button], input, select, textarea, label, canvas.stage-canvas");
    document.body.classList.toggle("cursor-hover", !!interactive);
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.addEventListener("pointerleave", () => document.body.classList.remove("cursor-on"));
}

/* ---------- Toast ---------- */
let toastTimer;
export function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.append(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- Lazy wave hosts ---------- */
function initWaveHosts() {
  const hosts = document.querySelectorAll("[data-waves]");
  if (!hosts.length) return;
  const start = (host) => import("./waves.js").then(({ createWaves }) => {
    createWaves(host, {
      variant: host.dataset.waves,
      density: parseFloat(host.dataset.density || "1"),
      anchor: host.dataset.anchor ? document.querySelector(host.dataset.anchor) : null
    });
  });
  if (!("IntersectionObserver" in window)) { hosts.forEach(start); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } });
  }, { rootMargin: "300px" });
  hosts.forEach((h) => io.observe(h));
}

/* ---------- Accounts (nav state) & announcements ---------- */
function initAccountsAndAnnouncements() {
  const page = document.body.dataset.page;
  import("./backend.js").then(({ startBackend, onAuth, api }) => {
    onAuth(({ user, profile }) => {
      const a = document.getElementById("nav-account");
      if (!a) return;
      // only the signed-in admin ever sees this button
      a.hidden = !(user && profile?.role === "admin");
      if (page === "admin") a.setAttribute("aria-current", "page");
    });
    startBackend();
    if (page === "admin") return;
    api.listAnnouncements().then((list) => {
      if (!list?.length) return;
      import("./announcements.js").then(({ announcementRibbon, announcementCard }) => {
        const showcase = document.getElementById("announcements");
        if (showcase) { showcase.hidden = false; showcase.querySelector(".ann-list").innerHTML = list.map(announcementCard).join(""); }
        const top = list[0];
        const dismissed = JSON.parse(localStorage.getItem("selz-dismissed") || "[]");
        if (dismissed.includes(top.id) || page === "home") return;
        document.body.insertAdjacentHTML("beforeend", announcementRibbon(top));
        const r = document.body.lastElementChild;
        requestAnimationFrame(() => r.classList.add("show"));
        r.querySelector(".ann-ribbon-x").addEventListener("click", () => {
          localStorage.setItem("selz-dismissed", JSON.stringify([...dismissed, top.id]));
          r.classList.remove("show"); setTimeout(() => r.remove(), 500);
        });
      });
    }).catch((e) => console.warn("Announcements unavailable:", e.message));
  });
}

/* ---------- Hidden admin shortcut ----------
   Not linked anywhere for visitors. Desktop: Alt+Shift+A. Phone/tablet: press and hold the footer logo for 2 seconds.
   This is only a convenience: the dashboard itself requires an admin account, enforced by the database. */
function initAdminShortcut() {
  const go = () => { if (document.body.dataset.page !== "admin") location.href = "/admin"; };
  document.addEventListener("keydown", (e) => {
    if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === "KeyA") { e.preventDefault(); go(); }
  });
  const logo = document.querySelector(".footer-logo");
  if (!logo) return;
  let t;
  const cancel = () => clearTimeout(t);
  logo.addEventListener("pointerdown", () => { cancel(); t = setTimeout(go, 2000); });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => logo.addEventListener(ev, cancel));
  logo.addEventListener("contextmenu", (e) => e.preventDefault());
  logo.style.webkitTouchCallout = "none";
}

/* ---------- Boot ---------- */
renderHeader();
renderFooter();
document.querySelectorAll("[data-logo-anim]").forEach((el) => { el.innerHTML = animatedLogo(); });
initReveals();
initTilt();
initCursor();
initWaveHosts();
initAccountsAndAnnouncements();
initAdminShortcut();
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
