import { deviceScene } from "./device-scenes.js";
import { icon3d } from "./icons3d.js";
import { SERVICES } from "./data/services.js";
import { ICONS } from "./icons.js";
import { initReveals, initTilt } from "./main.js";

const chips = document.getElementById("svc-chips");
const list = document.getElementById("svc-list");

chips.innerHTML = SERVICES.map((s) => `<a class="chip" href="#${s.id}" data-chip="${s.id}">${s.title.replace(" & Technical Services", "").replace(" & Application Development", " Development")}</a>`).join("");

list.innerHTML = SERVICES.map((s, i) => `
  <article class="svc-block" id="${s.id}" style="--accent:${s.accent}" aria-labelledby="${s.id}-title">
    <div class="svc-visual reveal" aria-hidden="true"><svg viewBox="0 0 500 400" preserveAspectRatio="xMidYMid slice">${deviceScene(s.id)}</svg></div>
    <div class="reveal" style="--d:.1s">
      <span class="svc-num">${String(i + 1).padStart(2, "0")}</span>
      <div class="row" style="margin:10px 0 14px"><span class="svc-icon">${icon3d(s.icon)}</span><h2 id="${s.id}-title" style="margin:0;font-size:clamp(1.7rem,3vw,2.5rem)">${s.title}</h2></div>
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
