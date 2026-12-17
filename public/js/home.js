import { icon3d } from "./icons3d.js";
import { SERVICES } from "./data/services.js";
import { projectCard, bindProjectCards, loadProjects } from "./data/projects.js";
import { ICONS } from "./icons.js";
import { initReveals, initTilt } from "./main.js";

const svc = document.getElementById("services-preview");
svc.innerHTML = SERVICES.map((s, i) => `
  <a class="card svc-tile reveal" href="/services#${s.id}" style="--accent:${s.accent};--d:${(i % 4) * 0.06}s">
    <span class="tile-icon">${icon3d(s.icon)}</span>
    <h3>${s.title}</h3>
    <p>${s.short}</p>
    <span class="tile-go" aria-hidden="true">${ICONS.arrow}</span>
  </a>`).join("");

const mark = document.getElementById("about-mark");
if (mark) mark.innerHTML = `<img src="/assets/img/brand/sel-z-signature.webp" width="1200" height="973" alt="" loading="lazy">`;
document.querySelectorAll(".val-ic[data-icon]").forEach((el) => { el.innerHTML = icon3d(el.dataset.icon); });

const fw = document.getElementById("featured-work");
loadProjects().then((all) => {
  const picks = all.filter((p) => p.featured).slice(0, 3);
  fw.innerHTML = picks.map(projectCard).join("");
  bindProjectCards(fw, picks);
  import("./main.js").then(({ initReveals, initTilt }) => { initReveals?.(fw); initTilt?.(fw); });
});

initReveals(document);
initTilt(fw);

import("./hero3d.js");
