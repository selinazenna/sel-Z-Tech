/* Announcement themes — Black Friday, festive, launches, promos. Shared by site & admin preview. */
export const THEMES = {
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
  return `<span class="ann-sparks" aria-hidden="true">${sparks}</span>`;
}

/** Big showcase card */
export function announcementCard(a) {
  const t = THEMES[a.theme] ? a.theme : "black-friday";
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
  const t = THEMES[a.theme] ? a.theme : "black-friday";
  const cta = safeUrl(a.cta_url) || "/#announcements";
  return `
  <aside class="ann-ribbon ann--${t}" role="complementary" aria-label="Announcement">
    <a href="${esc(cta)}" class="ann-ribbon-link"><span class="ann-ribbon-tag">${esc(a.subtitle || THEMES[t].tag)}</span><strong>${esc(a.title)}</strong></a>
    <button type="button" class="ann-ribbon-x" aria-label="Dismiss announcement">×</button>
  </aside>`;
}
