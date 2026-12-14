import { SERVICES } from "./data/services.js";
import { PROJECTS, projectCard, bindProjectCards } from "./data/projects.js";
import { ICONS } from "./icons.js";
import { initReveals, initTilt } from "./main.js";

const svc = document.getElementById("services-preview");
svc.innerHTML = SERVICES.map((s, i) => `
  <a class="card lift svc-card reveal" data-tilt href="/services#${s.id}" style="--accent:${s.accent};--d:${(i % 4) * 0.08}s">
    <span class="svc-icon">${ICONS[s.icon]}</span>
    <h3>${s.title}</h3>
    <p>${s.short}</p>
    <span class="link-arrow">Learn more</span>
  </a>`).join("");

const fw = document.getElementById("featured-work");
fw.innerHTML = PROJECTS.filter((p) => p.featured).slice(0, 3).map(projectCard).join("");
bindProjectCards(fw);

initReveals(document);
initTilt(svc); initTilt(fw);

import("./hero3d.js");
