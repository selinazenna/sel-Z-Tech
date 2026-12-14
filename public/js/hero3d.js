/* =========================================================
   SEL-Z-TECH — Home hero: interactive pink particle helix
   (the floating 3D objects were removed — the waves and animated logo carry the hero)
   ========================================================= */
import { createWaves } from "./waves.js";

const host = document.querySelector("#hero-stage");
const anchor = document.querySelector("#hero-logo");

if (host) {
  createWaves(host, { variant: "helix", anchor, anchorFrac: 0.47 });
}
