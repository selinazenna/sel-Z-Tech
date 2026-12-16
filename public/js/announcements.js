/* Announcement themes — Black Friday, festive, launches, promos. Shared by site & admin preview. */
export const THEMES = {
  "violet": { label: "Sel-Z violet (brand)", tag: "Sel-Z-Tech" },
  "christmas": { label: "Christmas", tag: "Merry Christmas" },
  "easter": { label: "Easter", tag: "Happy Easter" },
  "birthday": { label: "Birthday sale", tag: "Birthday Sale" },
  "black-friday": { label: "Black Friday", tag: "Black Friday" },
  "cyber": { label: "Cyber Monday / Tech deal", tag: "Cyber Deal" },
  "holiday": { label: "Festive / Holiday", tag: "Season's Greetings" },
  "launch": { label: "New launch", tag: "Now Launching" },
  "pink-promo": { label: "Pink promo", tag: "Special Offer" },
  "gold-luxe": { label: "Gold luxe", tag: "Exclusive" }
};

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const safeUrl = (u) => (/^(https?:\/\/|\/|mailto:)/i.test(u || "") ? u : "");
const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "long" });

function decor(theme) {
  const sparks = Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--y:${(i * 53) % 100}%;--s:${0.4 + ((i * 7) % 10) / 10};--d:${(i % 7) * 0.6}s"></i>`).join("");
  if (theme === "holiday") return `<span class="ann-snow" aria-hidden="true">${sparks}${sparks}</span>`;
  if (theme === "christmas") {
    const bulbs = Array.from({ length: 22 }, (_, i) => `<i style="--x:${2 + i * 4.6}%;--c:${["#ff4d5e", "#ffd166", "#4ade80", "#60a5fa"][i % 4]};--d:${(i % 5) * 0.35}s"></i>`).join("");
    return `<span class="ann-snow" aria-hidden="true">${sparks}${sparks}</span><span class="ann-lights" aria-hidden="true">${bulbs}</span>`;
  }
  if (theme === "birthday") {
    const cols = ["#f472b6", "#a78bfa", "#facc15", "#38bdf8", "#fb7185", "#4ade80"];
    const bits = Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--c:${cols[i % 6]};--r:${(i * 67) % 360}deg;--d:${((i * 13) % 20) / 4}s;--t:${6 + (i % 5)}s"></i>`).join("");
    const balloons = [["8%", "#f472b6", 0], ["86%", "#a78bfa", 1.2], ["93%", "#facc15", 2.1]].map(([x, c, d]) => `<b style="--x:${x};--c:${c};--d:${d}s"></b>`).join("");
    return `<span class="ann-confetti" aria-hidden="true">${bits}${balloons}</span>`;
  }
  if (theme === "easter") {
    const eggs = Array.from({ length: 9 }, (_, i) => `<i style="--x:${4 + ((i * 41) % 92)}%;--y:${8 + ((i * 29) % 80)}%;--s:${0.7 + ((i * 3) % 5) / 6};--r:${((i * 47) % 50) - 25}deg;--c1:${["#fbcfe8", "#bae6fd", "#ddd6fe", "#fde68a", "#bbf7d0"][i % 5]};--c2:${["#f9a8d4", "#7dd3fc", "#c4b5fd", "#fcd34d", "#86efac"][i % 5]};--d:${(i % 4) * 0.8}s"></i>`).join("");
    return `<span class="ann-eggs" aria-hidden="true">${eggs}</span>`;
  }
  return `<span class="ann-sparks" aria-hidden="true">${sparks}</span>`;
}

/** Big showcase card */
export function announcementCard(a) {
  const t = THEMES[a.theme] ? a.theme : "violet";
  const cta = safeUrl(a.cta_url);
  return `
  <article class="ann ann--${t}" aria-label="${esc(a.title)}">
    ${decor(t)}
    <div class="ann-inner">
      <span class="ann-tag">${esc(a.subtitle || THEMES[t].tag)}</span>
      <h2 class="ann-title">${esc(a.title)}</h2>
      ${a.body ? `<p class="ann-body">${esc(a.body)}</p>` : ""}
      <div class="ann-foot">
        ${cta && a.cta_label ? `<a class="btn ann-btn" href="${esc(cta)}">${esc(a.cta_label)}</a>` : ""}
        ${a.ends_at ? `<span class="ann-date">Ends ${fmtDate(a.ends_at)}</span>` : ""}
      </div>
    </div>
  </article>`;
}

/** Small floating ribbon (site-wide, dismissible) */
export function announcementRibbon(a) {
  const t = THEMES[a.theme] ? a.theme : "violet";
  const cta = safeUrl(a.cta_url) || "/#announcements";
  return `
  <aside class="ann-ribbon ann--${t}" role="complementary" aria-label="Announcement">
    <a href="${esc(cta)}" class="ann-ribbon-link"><span class="ann-ribbon-tag">${esc(a.subtitle || THEMES[t].tag)}</span><strong>${esc(a.title)}</strong></a>
    <button type="button" class="ann-ribbon-x" aria-label="Dismiss announcement">×</button>
  </aside>`;
}
