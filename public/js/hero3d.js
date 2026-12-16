/* =========================================================
   SEL-Z-TECH — Home hero: purple particle helix around the logo sign
   ========================================================= */
import { createWaves } from "./waves.js";

const host = document.querySelector("#hero-stage");
const anchor = document.querySelector("#hero-logo");
if (host) createWaves(host, { variant: "helix", anchor, anchorFrac: 0.5 });
