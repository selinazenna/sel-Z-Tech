import { SERVICES } from "./data/services.js";
import { ICONS } from "./icons.js";
import { initReveals, initTilt } from "./main.js";

const GOLD = "#e3b45a", PINK = "#ff6aa8", COPPER = "#c27a4f", NAVY = "#01112d", NAVY2 = "#173a70", LIGHT = "#f6d98f";

/* An individual illustrated identity for each service (same brand palette). */
const VISUALS = {
  "web-development": (a) => `
    <g class="float-a"><rect x="70" y="70" width="360" height="250" rx="16" fill="${NAVY}" stroke="${a}" stroke-opacity=".5"/>
    <rect x="70" y="70" width="360" height="30" rx="16" fill="${NAVY2}"/><circle cx="92" cy="85" r="5" fill="${PINK}"/><circle cx="110" cy="85" r="5" fill="${GOLD}"/><circle cx="128" cy="85" r="5" fill="${COPPER}"/>
    <rect x="95" y="125" width="150" height="16" rx="8" fill="${a}"/><rect x="95" y="152" width="110" height="10" rx="5" fill="#fff" opacity=".3"/><rect x="95" y="172" width="130" height="10" rx="5" fill="#fff" opacity=".2"/>
    <rect x="95" y="200" width="90" height="30" rx="15" fill="${GOLD}"/><rect x="270" y="120" width="135" height="170" rx="10" fill="${NAVY2}"/>
    <circle class="pulse" cx="337" cy="190" r="40" fill="${a}" opacity=".6"/></g>
    <g class="float-b"><rect x="350" y="230" width="90" height="140" rx="14" fill="${NAVY}" stroke="${GOLD}" stroke-opacity=".6"/><rect x="365" y="252" width="60" height="8" rx="4" fill="${a}"/><rect x="365" y="270" width="45" height="6" rx="3" fill="#fff" opacity=".3"/><rect x="365" y="290" width="60" height="50" rx="6" fill="${NAVY2}"/></g>`,
  "software-development": (a) => `
    <g class="float-a"><rect x="60" y="80" width="380" height="240" rx="14" fill="${NAVY}" stroke="${a}" stroke-opacity=".45"/>
    ${[[90,120,60,PINK],[160,120,120,"#fff"],[110,150,90,a],[210,150,140,"#fff"],[110,180,70,COPPER],[190,180,100,"#fff"],[90,210,40,PINK],[140,210,160,"#fff"],[110,240,120,a],[90,270,50,PINK]].map(([x,y,w,c])=>`<rect x="${x}" y="${y}" width="${w}" height="10" rx="5" fill="${c}" opacity="${c==="#fff"?.25:.9}"/>`).join("")}</g>
    <g class="float-b"><circle cx="390" cy="290" r="54" fill="${NAVY2}" stroke="${GOLD}" stroke-width="2"/><path d="M370 275l-15 15 15 15M410 275l15 15-15 15M397 268l-14 44" stroke="${LIGHT}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  "cybersecurity": (a) => `
    <circle class="spin" cx="250" cy="200" r="140" fill="none" stroke="${a}" stroke-opacity=".35" stroke-dasharray="4 12"/>
    <circle class="pulse" cx="250" cy="200" r="100" fill="${a}" opacity=".12"/>
    <g class="float-a"><path d="M250 90 170 122v70c0 60 34 100 80 112 46-12 80-52 80-112v-70z" fill="${NAVY}" stroke="${GOLD}" stroke-width="4"/>
    <rect x="222" y="185" width="56" height="46" rx="8" fill="${a}"/><path d="M234 185v-14a16 16 0 0 1 32 0v14" stroke="${a}" stroke-width="7" fill="none"/><circle cx="250" cy="206" r="6" fill="${NAVY}"/></g>`,
  "ui-ux-design": (a) => `
    <g class="float-b"><rect x="60" y="90" width="150" height="230" rx="18" fill="${NAVY}" stroke="#fff" stroke-opacity=".2" stroke-dasharray="6 6"/>
    <rect x="80" y="115" width="110" height="60" rx="8" fill="#fff" opacity=".08"/><rect x="80" y="190" width="80" height="10" rx="5" fill="#fff" opacity=".2"/><rect x="80" y="210" width="100" height="10" rx="5" fill="#fff" opacity=".2"/><rect x="80" y="270" width="110" height="28" rx="14" fill="#fff" opacity=".12"/></g>
    <path d="M215 200 C250 160 260 240 290 200" stroke="${GOLD}" stroke-width="3" fill="none" stroke-dasharray="4 6"/>
    <g class="float-a"><rect x="290" y="80" width="160" height="250" rx="20" fill="${NAVY2}" stroke="${a}" stroke-opacity=".7"/>
    <rect x="310" y="105" width="120" height="70" rx="10" fill="${a}" opacity=".85"/><rect x="310" y="190" width="90" height="10" rx="5" fill="${LIGHT}"/><rect x="310" y="210" width="110" height="8" rx="4" fill="#fff" opacity=".35"/><rect x="310" y="285" width="120" height="30" rx="15" fill="${GOLD}"/></g>
    <path class="pulse" d="M395 230 l0 30 8-8 6 14 6-3-6-13 11-1z" fill="#fff"/>`,
  "graphic-design": (a) => `
    <g class="float-a"><circle cx="190" cy="190" r="90" fill="${a}" opacity=".85"/><rect x="220" y="150" width="150" height="150" rx="16" fill="${PINK}" opacity=".75" transform="rotate(12 295 225)"/>
    <path d="M150 300 L230 160 L310 300z" fill="${COPPER}" opacity=".85"/></g>
    <g class="float-b"><path d="M380 80 l40 40 -120 120 -50 10 10-50z" fill="${NAVY}" stroke="${GOLD}" stroke-width="3"/><path d="M260 250l10-50 40 40z" fill="${GOLD}"/></g>
    <text x="250" y="365" text-anchor="middle" font-family="Bodoni Moda, serif" font-size="22" letter-spacing="8" fill="${LIGHT}">YOUR BRAND</text>`,
  "digital-solutions": (a) => `
    <g class="float-a"><rect x="60" y="70" width="380" height="260" rx="18" fill="${NAVY}" stroke="${a}" stroke-opacity=".45"/>
    ${[60,110,80,150,120,180].map((h,i)=>`<rect x="${95+i*42}" y="${290-h}" width="26" height="${h}" rx="6" fill="${[a,GOLD,PINK][i%3]}" opacity=".9"/>`).join("")}
    <path d="M95 160 L150 130 L210 150 L270 100 L340 120" stroke="${LIGHT}" stroke-width="3" fill="none"/><circle class="pulse" cx="340" cy="120" r="7" fill="${LIGHT}"/></g>
    <g class="float-b"><rect x="340" y="200" width="100" height="120" rx="14" fill="${NAVY2}" stroke="${GOLD}" stroke-opacity=".6"/><text x="390" y="245" text-anchor="middle" font-family="Jost, sans-serif" font-weight="700" font-size="20" fill="${LIGHT}">+24%</text><rect x="355" y="265" width="70" height="8" rx="4" fill="#fff" opacity=".25"/></g>`,
  "ai-integration": (a) => {
    const nodes = [[120,120],[120,200],[120,280],[250,150],[250,250],[380,200]];
    const links = [[0,3],[0,4],[1,3],[1,4],[2,3],[2,4],[3,5],[4,5]];
    return `<g class="float-a">${links.map(([i,j])=>`<line x1="${nodes[i][0]}" y1="${nodes[i][1]}" x2="${nodes[j][0]}" y2="${nodes[j][1]}" stroke="${a}" stroke-opacity=".5" stroke-width="2"/>`).join("")}
    ${nodes.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===5?26:16}" fill="${i===5?GOLD:NAVY2}" stroke="${i===5?LIGHT:a}" stroke-width="3"/>`).join("")}</g>
    <circle class="pulse" cx="380" cy="200" r="46" fill="none" stroke="${GOLD}" stroke-opacity=".6"/>
    <g class="float-b"><rect x="300" y="290" width="150" height="56" rx="18" fill="${NAVY}" stroke="${a}" stroke-opacity=".6"/><circle cx="330" cy="318" r="5" fill="${PINK}"/><circle cx="348" cy="318" r="5" fill="${GOLD}"/><circle cx="366" cy="318" r="5" fill="${COPPER}"/></g>`;
  },
  "it-support": (a) => `
    <g class="float-a"><rect x="110" y="90" width="280" height="180" rx="14" fill="${NAVY}" stroke="${a}" stroke-opacity=".6"/><rect x="125" y="105" width="250" height="150" rx="6" fill="${NAVY2}"/>
    <rect x="215" y="270" width="70" height="30" fill="${NAVY2}"/><rect x="180" y="300" width="140" height="12" rx="6" fill="${a}" opacity=".7"/>
    <path d="M200 180 l30 30 60-60" stroke="${LIGHT}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g class="spin" style="transform-origin:400px 300px"><circle cx="400" cy="300" r="38" fill="none" stroke="${GOLD}" stroke-width="10" stroke-dasharray="14 9"/></g><circle cx="400" cy="300" r="18" fill="${COPPER}"/>`
};

const chips = document.getElementById("svc-chips");
const list = document.getElementById("svc-list");

chips.innerHTML = SERVICES.map((s) => `<a class="chip" href="#${s.id}" data-chip="${s.id}">${s.title.replace(" & Technical Services", "").replace(" & Application Development", " Development")}</a>`).join("");

list.innerHTML = SERVICES.map((s, i) => `
  <article class="svc-block" id="${s.id}" style="--accent:${s.accent}" aria-labelledby="${s.id}-title">
    <div class="svc-visual reveal" aria-hidden="true"><svg viewBox="0 0 500 400" preserveAspectRatio="xMidYMid meet">${VISUALS[s.id](s.accent)}</svg></div>
    <div class="reveal" style="--d:.1s">
      <span class="svc-num">${String(i + 1).padStart(2, "0")}</span>
      <div class="row" style="margin:10px 0 14px"><span class="svc-icon">${ICONS[s.icon]}</span><h2 id="${s.id}-title" style="margin:0;font-size:clamp(1.7rem,3vw,2.5rem)">${s.title}</h2></div>
      <p class="lead">${s.description}</p>
      <button class="expand-btn" aria-expanded="${i < 1 ? "true" : "false"}" aria-controls="${s.id}-details">What's included</button>
      <div class="expand-panel ${i < 1 ? "open" : ""}" id="${s.id}-details">
        <div>
          <div class="svc-cols">
            <div><h4>Includes</h4><ul class="tick-list">${s.includes.map((x) => `<li>${x}</li>`).join("")}</ul></div>
            <div><h4>Potential applications</h4><ul class="tick-list">${s.applications.map((x) => `<li>${x}</li>`).join("")}</ul></div>
          </div>
          ${s.note ? `<p class="notice">${s.note}</p>` : ""}
        </div>
      </div>
      <div class="btn-row" style="margin-top:22px">
        <a class="btn btn-primary" href="/contact?service=${s.id}#inquiry">Request This Service ${ICONS.arrow}</a>
      </div>
    </div>
  </article>`).join("");

list.querySelectorAll(".expand-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    document.getElementById(btn.getAttribute("aria-controls")).classList.toggle("open", open);
  });
});

// open details when arriving via a #service link
const openFromHash = () => {
  const el = location.hash && document.getElementById(location.hash.slice(1));
  if (el && el.classList.contains("svc-block")) {
    const btn = el.querySelector(".expand-btn");
    btn.setAttribute("aria-expanded", "true");
    el.querySelector(".expand-panel").classList.add("open");
    setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }
};
window.addEventListener("hashchange", openFromHash);
openFromHash();

// highlight current category chip
const blocks = [...list.querySelectorAll(".svc-block")];
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      chips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.chip === e.target.id));
      const active = chips.querySelector(".chip.active");
      if (active) chips.scrollTo({ left: active.offsetLeft - chips.clientWidth / 2 + active.clientWidth / 2, behavior: "smooth" });
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
blocks.forEach((b) => io.observe(b));

initReveals(list);
initTilt(list);
