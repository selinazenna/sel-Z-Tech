import { icon3d } from "./icons3d.js";
import { ICONS } from "./icons.js";
import { initReveals, initTilt } from "./main.js";

const VALUES = [
  ["Innovation", "lightbulb", "We explore new ideas and modern tools to find better ways of solving problems."],
  ["Creativity", "sparkles", "Every solution deserves personality — thoughtful design that people remember."],
  ["Integrity", "shield", "Honest advice, transparent communication and promises we can keep."],
  ["Excellence", "star", "We sweat the details, from clean code to pixel-perfect interfaces."],
  ["Collaboration", "users", "Your knowledge plus our expertise — we build together, every step of the way."],
  ["Continuous learning", "book", "Technology never stands still, and neither do we."]
];

const host = document.getElementById("values");
host.innerHTML = VALUES.map(([t, icon, d], i) => `
  <article class="card lift value-card reveal" data-tilt style="--d:${(i % 3) * 0.08}s">
    <span class="v-icon">${icon3d(icon === "shield" ? "integrity" : icon)}</span>
    <h3>${t}</h3>
    <p>${d}</p>
  </article>`).join("");
initReveals(host);
initTilt(host);
