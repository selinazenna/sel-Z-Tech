import { PROJECTS, CATEGORIES, projectCard, bindProjectCards } from "./data/projects.js";
import { initReveals, initTilt, esc } from "./main.js";

const grid = document.getElementById("work-grid");
const filters = document.getElementById("filters");
const status = document.getElementById("filter-status");

const safeUrl = (u) => (/^(https?:\/\/|\/|data:image\/)/i.test(u || "") ? u : "");
// Projects added by the admin in the dashboard (escaped: admin-entered text is never trusted as HTML)
function fromBackend(p) {
  return {
    id: "db-" + esc(p.id), title: esc(p.title), category: CATEGORIES.includes(p.category) ? p.category : "Other Projects",
    status: ["live", "in-progress", "concept"].includes(p.status) ? p.status : "live",
    description: esc(p.description), tech: (p.tech || []).map(esc), link: esc(safeUrl(p.link)), image: esc(safeUrl(p.image_url)),
    art: "web", featured: !!p.featured
  };
}
let list = PROJECTS;
function render() {
  grid.innerHTML = list.map(projectCard).join("");
  bindProjectCards(grid, list);
}
render();
import("./backend.js").then(async ({ api, startBackend }) => {
  await startBackend();
  const extra = (await api.listProjects()).map(fromBackend);
  if (!extra.length) return;
  list = [...extra.filter((p) => p.featured), ...extra.filter((p) => !p.featured), ...PROJECTS];
  render(); renderFilters(); initReveals(grid); initTilt(grid);
  filters.querySelector('[aria-pressed="true"]')?.click();
}).catch((e) => console.warn("Projects from the dashboard unavailable:", e));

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

initReveals(grid);
initTilt(grid);
