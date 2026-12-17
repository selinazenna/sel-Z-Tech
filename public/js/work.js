import { CATEGORIES, projectCard, bindProjectCards, loadProjects } from "./data/projects.js";
import { initReveals, initTilt } from "./main.js";

const grid = document.getElementById("work-grid");
const filters = document.getElementById("filters");
const status = document.getElementById("filter-status");

let list = [];
function render() {
  grid.innerHTML = list.map(projectCard).join("");
  bindProjectCards(grid, list);
}
grid.innerHTML = `<p class="lead center" style="grid-column:1/-1;margin:30px auto">Loading projects…</p>`;
loadProjects().then((all) => {
  list = [...all.filter((p) => p.featured), ...all.filter((p) => !p.featured)];
  render(); renderFilters(); initReveals(grid); initTilt(grid);
  filters.querySelector('[aria-pressed="true"]')?.click();
});

// only offer filters for categories that actually have projects
function renderFilters() {
  const current = filters.querySelector('[aria-pressed="true"]')?.dataset.filter || "All";
  const cats = ["All", ...CATEGORIES.filter((c) => list.some((p) => p.category === c))];
  const sel = cats.includes(current) ? current : "All";
  filters.innerHTML = cats.map((c) => `<button class="chip" aria-pressed="${c === sel}" data-filter="${c}">${c}</button>`).join("");
}
renderFilters();

filters.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-filter]");
  if (!btn) return;
  const f = btn.dataset.filter;
  filters.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  let shown = 0;
  grid.querySelectorAll(".work-card").forEach((card, i) => {
    const match = f === "All" || card.dataset.category === f;
    card.hidden = !match;
    if (match) {
      shown++;
      card.classList.remove("in");
      card.style.setProperty("--d", `${(shown % 3) * 0.06}s`);
      requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add("in")));
    }
  });
  status.textContent = `${shown} project${shown === 1 ? "" : "s"} shown`;
  document.getElementById("empty-msg")?.remove();
  if (!shown) grid.insertAdjacentHTML("afterend", `<p id="empty-msg" class="lead center" style="margin:30px auto">No projects in this category yet — check back soon.</p>`);
});

