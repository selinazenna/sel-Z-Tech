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
initReveals();
initTilt();
initCursor();
initWaveHosts();
initAccountsAndAnnouncements();
initAdminShortcut();
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
