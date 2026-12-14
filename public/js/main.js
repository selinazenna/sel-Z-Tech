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

/* ---------- Animated logo (original artwork, revealed by masks) ----------
   The Z is never redrawn: thick stroked paths act as a MASK over the
   original logo pixels, so the Z appears to draw itself. When the
   animation finishes the untouched original logo is shown. */
export function animatedLogo({ label = "Sel-Z-Tech" } = {}) {
  const src = "/assets/img/logo.png";
  const uid = "lg" + Math.random().toString(36).slice(2, 7);
  return `
  <div class="logo-anim" role="img" aria-label="${label} logo">
    <svg viewBox="0 0 605 347" aria-hidden="true">
      <defs>
        <clipPath id="${uid}-sel"><rect x="0" y="0" width="605" height="74"/></clipPath>
        <clipPath id="${uid}-tech"><rect x="0" y="284" width="605" height="63"/></clipPath>
        <clipPath id="${uid}-lines"><rect x="0" y="142" width="180" height="30"/><rect x="441" y="142" width="164" height="30"/></clipPath>
        <mask id="${uid}-z" maskUnits="userSpaceOnUse" x="0" y="0" width="605" height="347">
          <path class="la-stroke" style="--delay:.75s;--dur:.55s" stroke-width="40" d="M180 126 C190 106 218 90 262 87 L462 79"/>
          <path class="la-stroke" style="--delay:1.25s;--dur:.5s" stroke-width="52" d="M418 86 L178 240"/>
          <path class="la-stroke" style="--delay:1.7s;--dur:.7s" stroke-width="44" d="M116 270 C140 250 168 238 216 236 L432 233 C458 231 480 213 498 184"/>
        </mask>
      </defs>
      <g class="la-sel"><image href="${src}" width="605" height="347" clip-path="url(#${uid}-sel)"/></g>
      <g class="la-lines"><image href="${src}" width="605" height="347" clip-path="url(#${uid}-lines)"/></g>
      <g class="la-z-layer"><image href="/assets/img/logo-z.png" x="110" y="73" width="396" height="200" mask="url(#${uid}-z)"/></g>
      <g class="la-tech"><image href="${src}" width="605" height="347" clip-path="url(#${uid}-tech)"/></g>
      <image class="la-final" href="/assets/img/logo-z.png" x="110" y="73" width="396" height="200"/>
    </svg>
    <span class="la-shimmer" aria-hidden="true"></span>
  </div>`;
}

function initLogoStrokes(root = document) {
  root.querySelectorAll(".logo-anim .la-stroke").forEach((p) => {
    const len = Math.ceil(p.getTotalLength ? p.getTotalLength() : 600) + 4;
    p.style.setProperty("--len", len);
  });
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
        <img src="/assets/img/logo.png" alt="Sel-Z-Tech" width="94" height="54">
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
            <img class="footer-logo" src="/assets/img/logo.png" alt="Sel-Z-Tech" width="190" height="109" loading="lazy">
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
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute("aria-label", el.textContent.trim());
  el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(" ");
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
initLogoStrokes();
initReveals();
initTilt();
initCursor();
initWaveHosts();
initAccountsAndAnnouncements();
initAdminShortcut();
import("./jelly.js"); // Jelly, the little jellyfish companion, on every page
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
