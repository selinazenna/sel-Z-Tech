/* =========================================================
   Portfolio data.
   status: "live" | "in-progress" | "concept"
   - Real projects: set status to "live" or "in-progress".
   - "concept" = clearly-labelled SAMPLE concept work (not a client
     project). Replace these with real projects when available.
   image: optional path to a real screenshot (e.g. /assets/work/my-site.jpg).
          When empty, an on-brand illustration (art) is generated.
   link:  only set when a real, public project link exists.
   ========================================================= */
export const CATEGORIES = ["Websites", "Applications", "UI/UX", "Graphic Design", "Digital Tools", "Other Projects"];

export const PROJECTS = [
  {
    id: "sel-z-tech-website", title: "Sel-Z-Tech Website", category: "Websites", status: "in-progress",
    description: "Our own interactive studio website — live particle waves, an animated logo, a creative playground and a working project-inquiry system.",
    tech: ["HTML", "CSS", "JavaScript", "Three.js / WebGL", "Netlify"], link: "/", image: "", art: "web", featured: true
  },
  {
    id: "creative-playground", title: "Creative Playground", category: "Digital Tools", status: "in-progress",
    description: "A suite of browser design tools: a 3D mug designer, postcard designer, mini poster studio and avatar creator with PNG export.",
    tech: ["Canvas 2D", "Three.js", "Pointer Events"], link: "/playground", image: "", art: "tools", featured: true
  },
  {
    id: "concept-bakery", title: "Artisan Bakery Website", category: "Websites", status: "concept",
    description: "Sample concept: a warm, appetising website with an online menu, order enquiries and a location map for a neighbourhood bakery.",
    tech: ["Responsive design", "CMS-ready"], link: "", image: "", art: "bakery", featured: true
  },
  {
    id: "concept-clinic-app", title: "Clinic Appointment App", category: "Applications", status: "concept",
    description: "Sample concept: a mobile app that lets patients book, reschedule and receive reminders for appointments.",
    tech: ["Mobile app", "Notifications"], link: "", image: "", art: "app"
  },
  {
    id: "concept-finance-ui", title: "Personal Finance Dashboard UI", category: "UI/UX", status: "concept",
    description: "Sample concept: a calm, clear dashboard interface for tracking spending, savings goals and monthly budgets.",
    tech: ["UI design", "Prototype"], link: "", image: "", art: "dashboard"
  },
  {
    id: "concept-coffee-brand", title: "Coffee House Brand Identity", category: "Graphic Design", status: "concept",
    description: "Sample concept: logo, colour palette, cup sleeves and social media templates for a specialty coffee house.",
    tech: ["Branding", "Print", "Social media"], link: "", image: "", art: "brand"
  },
  {
    id: "concept-quote-calculator", title: "Project Quote Calculator", category: "Digital Tools", status: "concept",
    description: "Sample concept: an interactive calculator that estimates project costs from selected options in real time.",
    tech: ["Interactive tool", "Data logic"], link: "", image: "", art: "calculator"
  },
  {
    id: "concept-event-posters", title: "Tech Event Poster Series", category: "Graphic Design", status: "concept",
    description: "Sample concept: a bold poster and flyer series for a community technology meetup.",
    tech: ["Poster design", "Typography"], link: "", image: "", art: "poster"
  },
  {
    id: "concept-security-checklist", title: "Website Security Checklist", category: "Other Projects", status: "concept",
    description: "Sample concept: an interactive, plain-language checklist that helps small businesses review their website security basics.",
    tech: ["Security awareness", "Interactive checklist"], link: "", image: "", art: "security"
  }
];

/* ---------- On-brand generated illustrations (SVG) ---------- */
const BG = (a, b) => `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="gl" cx=".75" cy=".8" r=".6"><stop offset="0" stop-color="#ff6aa8" stop-opacity=".45"/><stop offset="1" stop-color="#ff6aa8" stop-opacity="0"/></radialGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect width="400" height="300" fill="url(#gl)"/>`;
const ART = {
  web: `${BG("#451026", "#1f0610")}<rect x="50" y="50" width="300" height="200" rx="12" fill="#1f0610" stroke="#ffc93c" stroke-opacity=".5"/><rect x="50" y="50" width="300" height="22" rx="12" fill="#641a35"/><circle cx="66" cy="61" r="4" fill="#ff6aa8"/><circle cx="80" cy="61" r="4" fill="#ffc93c"/><circle cx="94" cy="61" r="4" fill="#c27a4f"/><path d="M70 190 C120 120 160 230 210 160 S300 130 330 170" stroke="#ff6aa8" stroke-width="3" fill="none" stroke-dasharray="2 6" stroke-linecap="round"/><path d="M70 200 C120 140 170 240 220 175 S300 150 330 190" stroke="#d9479d" stroke-width="3" fill="none" stroke-dasharray="2 7" stroke-linecap="round"/><text x="200" y="125" fill="#ffe27a" font-family="Bodoni Moda, serif" font-size="30" text-anchor="middle" letter-spacing="6">SEL Z TECH</text>`,
  tools: `${BG("#641a35", "#270815")}<path d="M110 120h70v55a25 25 0 0 1-25 25h-20a25 25 0 0 1-25-25z" fill="#f6e7ef"/><path d="M180 135h10a18 18 0 0 1 0 36h-10" stroke="#f6e7ef" stroke-width="8" fill="none"/><path d="m145 150 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#ff6aa8"/><rect x="220" y="90" width="120" height="80" rx="8" fill="#f2a9bb"/><text x="280" y="138" font-family="Bodoni Moda, serif" font-style="italic" font-size="22" text-anchor="middle" fill="#1f0610">Thank you</text><rect x="230" y="185" width="60" height="80" rx="6" fill="#ffc93c"/><circle cx="315" cy="225" r="26" fill="#c27a4f"/><circle cx="315" cy="218" r="10" fill="#ffe27a"/>`,
  bakery: `${BG("#6a4533", "#1f0610")}<circle cx="200" cy="150" r="78" fill="#dd9a6f" opacity=".9"/><path d="M150 150c20-30 80-30 100 0" stroke="#6a4533" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M160 170c15-20 65-20 80 0" stroke="#6a4533" stroke-width="5" fill="none" stroke-linecap="round"/><text x="200" y="265" fill="#ffe27a" font-family="Bodoni Moda, serif" font-size="20" text-anchor="middle" letter-spacing="4">ARTISAN BAKERY</text>`,
  app: `${BG("#451026", "#1f0610")}<rect x="145" y="30" width="110" height="230" rx="20" fill="#1f0610" stroke="#f2a9bb" stroke-opacity=".6"/><rect x="160" y="60" width="80" height="12" rx="6" fill="#f2a9bb"/><g fill="#641a35"><rect x="160" y="85" width="80" height="40" rx="8"/><rect x="160" y="135" width="80" height="40" rx="8"/><rect x="160" y="185" width="80" height="40" rx="8"/></g><circle cx="176" cy="105" r="8" fill="#ffc93c"/><circle cx="176" cy="155" r="8" fill="#ff6aa8"/><circle cx="176" cy="205" r="8" fill="#c27a4f"/>`,
  dashboard: `${BG("#270815", "#451026")}<rect x="40" y="40" width="320" height="220" rx="14" fill="#1f0610" stroke="#ffc93c" stroke-opacity=".35"/><g fill="#ff6aa8"><rect x="70" y="190" width="22" height="40" rx="4"/><rect x="104" y="160" width="22" height="70" rx="4" fill="#ffc93c"/><rect x="138" y="140" width="22" height="90" rx="4"/><rect x="172" y="170" width="22" height="60" rx="4" fill="#c27a4f"/></g><circle cx="280" cy="150" r="48" fill="none" stroke="#641a35" stroke-width="14"/><circle cx="280" cy="150" r="48" fill="none" stroke="#f2a9bb" stroke-width="14" stroke-dasharray="200 302" transform="rotate(-90 280 150)"/><rect x="70" y="65" width="120" height="12" rx="6" fill="#ffe27a"/>`,
  brand: `${BG("#1f0610", "#6a4533")}<circle cx="200" cy="140" r="70" fill="none" stroke="#ffc93c" stroke-width="3"/><path d="M175 120h50v30a25 25 0 0 1-50 0z" fill="#f2a9bb"/><path d="M190 100c0-10 10-10 10-20M205 100c0-10 10-10 10-20" stroke="#ffe27a" stroke-width="3" fill="none" stroke-linecap="round"/><text x="200" y="250" fill="#ffe27a" font-family="Bodoni Moda, serif" font-size="18" text-anchor="middle" letter-spacing="6">COFFEE HOUSE</text>`,
  calculator: `${BG("#641a35", "#1f0610")}<rect x="130" y="40" width="140" height="220" rx="18" fill="#1f0610" stroke="#f2a9bb" stroke-opacity=".5"/><rect x="148" y="60" width="104" height="44" rx="8" fill="#451026"/><text x="240" y="90" fill="#ffe27a" font-family="Jost, sans-serif" font-size="20" text-anchor="end">1,250</text><g fill="#641a35">${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${148+c*36}" y="${118+r*42}" width="30" height="34" rx="8"/>`).join("")).join("")}</g><rect x="148" y="244" width="102" height="0" fill="#ff6aa8"/><rect x="220" y="202" width="30" height="34" rx="8" fill="#ff6aa8"/>`,
  poster: `${BG("#d9479d", "#1f0610")}<rect x="120" y="30" width="160" height="240" rx="6" fill="#1f0610"/><circle cx="200" cy="120" r="50" fill="none" stroke="#ffc93c" stroke-width="2"/><circle cx="200" cy="120" r="30" fill="#ff6aa8" opacity=".8"/><text x="200" y="205" fill="#ffe27a" font-family="Bodoni Moda, serif" font-size="22" text-anchor="middle">TECH MEETUP</text><rect x="150" y="220" width="100" height="6" rx="3" fill="#f2a9bb"/><rect x="165" y="234" width="70" height="6" rx="3" fill="#c27a4f"/>`,
  security: `${BG("#451026", "#1f0610")}<path d="M200 50 140 74v52c0 44 26 74 60 82 34-8 60-38 60-82V74z" fill="none" stroke="#ffc93c" stroke-width="4"/><path d="m176 140 16 16 34-34" stroke="#ff6aa8" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g fill="#f2a9bb" opacity=".5"><rect x="60" y="230" width="80" height="8" rx="4"/><rect x="160" y="230" width="80" height="8" rx="4"/><rect x="260" y="230" width="80" height="8" rx="4"/></g>`
};

export function projectArt(p) {
  if (p.image) return `<img src="${p.image}" alt="${p.title} preview" loading="lazy">`;
  const u = Math.random().toString(36).slice(2, 8);
  const art = (ART[p.art] || ART.web).replace('id="bg"', `id="bg${u}"`).replace('id="gl"', `id="gl${u}"`)
    .replace("url(#bg)", `url(#bg${u})`).replace("url(#gl)", `url(#gl${u})`);
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.title} illustration">${art}</svg>`;
}

/* ---------- Project detail dialog ---------- */
export function openProjectModal(p) {
  let modal = document.getElementById("project-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "project-modal"; modal.className = "modal";
    modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-labelledby", "pm-title");
    modal.innerHTML = `<div class="modal-box" style="position:relative"><button class="modal-close" aria-label="Close">×</button><div class="pm-inner"></div></div>`;
    document.body.append(modal);
    const close = () => { modal.classList.remove("open"); document.body.style.overflow = ""; modal._opener?.focus(); };
    modal.querySelector(".modal-close").addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("open")) close(); });
  }
  modal._opener = document.activeElement;
  const external = p.link && /^https?:/.test(p.link);
  modal.querySelector(".pm-inner").innerHTML = `
    <div class="modal-media">${projectArt(p)}</div>
    <div class="modal-content">
      <div class="badges" style="margin-bottom:14px">${statusBadge(p)}<span class="badge">${p.category}</span></div>
      <h2 id="pm-title" style="font-size:clamp(1.8rem,3vw,2.4rem)">${p.title}</h2>
      <p>${p.description}</p>
      ${p.tech?.length ? `<p class="tech-list"><strong style="color:var(--ink-soft)">Technologies:</strong> ${p.tech.join(", ")}</p>` : ""}
      ${p.status === "concept" ? `<p class="notice">This is a sample concept created to illustrate the kind of work Sel-Z-Tech can deliver. It is not a completed client project.</p>` : ""}
      <div class="btn-row" style="margin-top:22px">
        ${p.link ? `<a class="btn btn-primary" href="${p.link}" ${external ? 'target="_blank" rel="noopener"' : ""}>View Project</a>` : ""}
        <a class="btn btn-ghost" href="/contact#inquiry">Start a similar project</a>
      </div>
    </div>`;
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-close").focus();
}

export function bindProjectCards(root, list = PROJECTS) {
  root.querySelectorAll("[data-project]").forEach((el) => {
    el.addEventListener("click", () => {
      const p = list.find((x) => x.id === el.dataset.project);
      if (p) openProjectModal(p);
    });
  });
}

export function statusBadge(p) {
  if (p.status === "concept") return `<span class="badge concept">Sample concept</span>`;
  if (p.status === "in-progress") return `<span class="badge progress">In progress</span>`;
  return `<span class="badge live">Completed</span>`;
}

export function projectCard(p) {
  return `
  <button class="card lift work-card reveal" data-tilt data-project="${p.id}" data-category="${p.category}" aria-haspopup="dialog">
    <div class="work-thumb">${projectArt(p)}<div class="badges">${statusBadge(p)}</div></div>
    <div class="work-body">
      <span class="badge" style="align-self:flex-start">${p.category}</span>
      <h3>${p.title}</h3>
      <p>${p.description}</p>
      ${p.tech?.length ? `<span class="tech-list">${p.tech.join(" · ")}</span>` : ""}
    </div>
  </button>`;
}
