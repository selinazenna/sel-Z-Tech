/* =========================================================
   SEL-Z-TECH — glossy "3D" icon set (mockup style)
   Filled shapes with blue/violet gradients, white highlights and
   soft shading. Each call gets unique gradient ids.
   ========================================================= */
let n = 0;
const defs = (u) => `
  <defs>
    <linearGradient id="${u}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a08cff"/><stop offset="1" stop-color="#5a36ea"/></linearGradient>
    <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2ff"/><stop offset="1" stop-color="#2f59f5"/></linearGradient>
    <linearGradient id="${u}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d33c9"/><stop offset="1" stop-color="#1f1a7a"/></linearGradient>
    <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c4c8dc"/></linearGradient>
    <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="${u}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fb2ff"/><stop offset="1" stop-color="#8a4dff"/></linearGradient>
  </defs>`;

const ART = {
  // laptop with code on screen
  laptop: (u) => `
    <rect x="11" y="12" width="42" height="30" rx="4" fill="url(#${u}d)"/>
    <rect x="14" y="15" width="36" height="24" rx="2" fill="url(#${u}m)"/>
    <path d="M14 17a2 2 0 0 1 2-2h32a2 2 0 0 1 2 2v7C38 20 26 21 14 27z" fill="url(#${u}g)"/>
    <path d="M27.5 23.5 23.5 27l4 3.5M36.5 23.5l4 3.5-4 3.5M33.5 22l-3 10" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5 44h54l-3.5 6.5a3 3 0 0 1-2.6 1.5H11.1a3 3 0 0 1-2.6-1.5z" fill="url(#${u}s)"/>
    <rect x="26" y="44" width="12" height="2" rx="1" fill="#9aa0bb"/>`,
  // app window with code lines
  window: (u) => `
    <rect x="8" y="11" width="48" height="42" rx="8" fill="url(#${u}v)"/>
    <path d="M8 19a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v3H8z" fill="#fff" opacity=".28"/>
    <circle cx="15" cy="17" r="2" fill="#fff"/><circle cx="21" cy="17" r="2" fill="#fff" opacity=".8"/><circle cx="27" cy="17" r="2" fill="#fff" opacity=".6"/>
    <path d="M24 30l-6 5.5 6 5.5M40 30l6 5.5-6 5.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M35 28l-6 15" stroke="#cfe0ff" stroke-width="3" stroke-linecap="round"/>
    <path d="M8 25h48v4C40 24 24 24 8 30z" fill="url(#${u}g)" opacity=".6"/>`,
  // shield with padlock
  shield: (u) => `
    <path d="M32 5l21 7.5v15.5c0 13.5-8.8 23-21 29-12.2-6-21-15.5-21-29V12.5z" fill="url(#${u}m)"/>
    <path d="M32 5l21 7.5v6C40 13 24 15 11 24v-11.5z" fill="url(#${u}g)"/>
    <path d="M26.5 29v-4a5.5 5.5 0 0 1 11 0v4" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>
    <rect x="22.5" y="28.5" width="19" height="15" rx="3.5" fill="url(#${u}s)"/>
    <circle cx="32" cy="34.5" r="2.3" fill="#3d33c9"/><rect x="31" y="35.5" width="2" height="4.5" rx="1" fill="#3d33c9"/>`,
  // phone + card (UI/UX)
  screens: (u) => `
    <rect x="9" y="10" width="30" height="42" rx="6" fill="url(#${u}v)"/>
    <rect x="13" y="16" width="22" height="9" rx="2.5" fill="#fff" opacity=".9"/>
    <rect x="13" y="29" width="14" height="3" rx="1.5" fill="#fff" opacity=".7"/>
    <rect x="13" y="35" width="18" height="3" rx="1.5" fill="#fff" opacity=".5"/>
    <path d="M9 18a6 6 0 0 1 6-6h18a6 6 0 0 1 6 6v3C28 17 18 19 9 25z" fill="url(#${u}g)"/>
    <rect x="31" y="24" width="25" height="31" rx="6" fill="url(#${u}b)"/>
    <circle cx="43.5" cy="34" r="5" fill="#fff"/>
    <rect x="36" y="43" width="15" height="3" rx="1.5" fill="#fff" opacity=".85"/>
    <rect x="38.5" y="48.5" width="10" height="2.5" rx="1.25" fill="#fff" opacity=".6"/>`,
  // paint palette + brush
  palette: (u) => `
    <path d="M31 7C17 7 7 17 7 30c0 12.5 9.5 22 21 22 4.5 0 6-2.6 6-5.2s-2.4-4.3 0-6.6c2.3-2.2 6.8-1.2 10.2-1.2C52 39 57 33.5 57 26 57 15 45.5 7 31 7z" fill="url(#${u}v)"/>
    <path d="M31 7C17 7 7 17 7 30c0 2 .3 4 .8 5.8C13 22 28 14 52 16 47 10 39.5 7 31 7z" fill="url(#${u}g)"/>
    <circle cx="19" cy="27" r="4.2" fill="#ff7ab3"/><circle cx="27" cy="18" r="4.2" fill="#ffd66e"/>
    <circle cx="38" cy="17" r="4.2" fill="#7fe3c4"/><circle cx="47" cy="25" r="4.2" fill="#7fb2ff"/>
    <circle cx="20" cy="39" r="4.2" fill="#fff"/>
    <path d="M58 40 44 54" stroke="url(#${u}s)" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M44 54c-1.8 1.8-5 2-6.5 4 3.2.4 7.5-.5 9-3z" fill="#3d33c9"/>`,
  // rising bar chart
  chart: (u) => `
    <rect x="8" y="52" width="48" height="4" rx="2" fill="url(#${u}s)"/>
    <rect x="11" y="36" width="10" height="16" rx="3" fill="url(#${u}b)"/>
    <rect x="25" y="27" width="10" height="25" rx="3" fill="url(#${u}m)"/>
    <rect x="39" y="16" width="10" height="36" rx="3" fill="url(#${u}v)"/>
    <path d="M11 38h10v4H11zM25 29h10v5H25zM39 18h10v6H39z" fill="#fff" opacity=".35"/>
    <path d="M10 28 24 17l8 5 15-13" fill="none" stroke="#3d33c9" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M42 8.5h6v6" fill="none" stroke="#3d33c9" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  // AI chip with sparkle
  chip: (u) => `
    <path d="M22 8v7M32 8v7M42 8v7M22 49v7M32 49v7M42 49v7M8 22h7M8 32h7M8 42h7M49 22h7M49 32h7M49 42h7" stroke="url(#${u}s)" stroke-width="3" stroke-linecap="round"/>
    <rect x="14" y="14" width="36" height="36" rx="8" fill="url(#${u}m)"/>
    <path d="M14 22a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v2C38 19 26 20 14 28z" fill="url(#${u}g)"/>
    <path d="M32 21c1.2 5.6 3.4 7.8 9 9-5.6 1.2-7.8 3.4-9 9-1.2-5.6-3.4-7.8-9-9 5.6-1.2 7.8-3.4 9-9z" fill="#fff"/>
    <circle cx="41" cy="22.5" r="1.8" fill="#fff" opacity=".85"/>`,
  // server stack
  servers: (u) => `
    <rect x="10" y="8" width="44" height="14" rx="4" fill="url(#${u}b)"/>
    <rect x="10" y="25" width="44" height="14" rx="4" fill="url(#${u}m)"/>
    <rect x="10" y="42" width="44" height="14" rx="4" fill="url(#${u}v)"/>
    <path d="M14 8h36a4 4 0 0 1 4 4v1H10v-1a4 4 0 0 1 4-4zM14 25h36a4 4 0 0 1 4 4v1H10v-1a4 4 0 0 1 4-4zM14 42h36a4 4 0 0 1 4 4v1H10v-1a4 4 0 0 1 4-4z" fill="#fff" opacity=".35"/>
    <circle cx="17" cy="15" r="2" fill="#7fffd0"/><circle cx="17" cy="32" r="2" fill="#7fffd0"/><circle cx="17" cy="49" r="2" fill="#ffd66e"/>
    <path d="M36 15h12M36 32h12M36 49h12" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`,
  // light bulb
  bulb: (u) => `
    <path d="M32 6c-10.5 0-18 7.7-18 17.5 0 6.4 3.3 10.6 6.5 13.8 2.2 2.2 3.5 4.3 3.5 7.2h16c0-2.9 1.3-5 3.5-7.2C46.7 34.1 50 29.9 50 23.5 50 13.7 42.5 6 32 6z" fill="url(#${u}m)"/>
    <path d="M32 6c-10.5 0-18 7.7-18 17.5 0 1.5.2 2.9.5 4.2C17 17 27 11 42 11.5 39.3 8 35.9 6 32 6z" fill="url(#${u}g)"/>
    <path d="M27 31l5 5 5-5" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
    <rect x="23.5" y="46" width="17" height="5" rx="2.5" fill="url(#${u}s)"/>
    <rect x="25.5" y="52.5" width="13" height="5" rx="2.5" fill="url(#${u}s)"/>`,
  // big + small sparkle
  sparkles: (u) => `
    <path d="M27 6c2.2 11 6.4 15.3 17.5 17.5C33.4 25.7 29.2 30 27 41c-2.2-11-6.4-15.3-17.5-17.5C20.6 21.3 24.8 17 27 6z" fill="url(#${u}v)"/>
    <path d="M27 6c2.2 11 6.4 15.3 17.5 17.5-8 .4-13 0-17.5 3-2-4-6-6-17.5-3C20.6 21.3 24.8 17 27 6z" fill="url(#${u}g)"/>
    <path d="M46 33c1.3 6.6 3.8 9.2 10.5 10.5-6.7 1.3-9.2 3.9-10.5 10.5-1.3-6.6-3.8-9.2-10.5-10.5 6.7-1.3 9.2-3.9 10.5-10.5z" fill="url(#${u}b)"/>
    <circle cx="14" cy="47" r="3.5" fill="url(#${u}m)"/>`,
  // shield with check
  check: (u) => `
    <path d="M32 5l21 7.5v15.5c0 13.5-8.8 23-21 29-12.2-6-21-15.5-21-29V12.5z" fill="url(#${u}v)"/>
    <path d="M32 5l21 7.5v6C40 13 24 15 11 24v-11.5z" fill="url(#${u}g)"/>
    <path d="M22.5 31.5l6.5 6.5 13-13.5" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  // star
  star: (u) => `
    <path d="M32 5.5l7.9 16 17.6 2.6-12.8 12.4 3 17.5L32 45.8l-15.7 8.2 3-17.5L6.5 24.1l17.6-2.6z" fill="url(#${u}m)"/>
    <path d="M32 5.5l7.9 16 17.6 2.6-6 5.8C40 25 28 25 12.6 30L6.5 24.1l17.6-2.6z" fill="url(#${u}g)"/>`,
  // two people
  people: (u) => `
    <circle cx="23" cy="20" r="9" fill="url(#${u}v)"/>
    <path d="M6 52c0-10 7.6-17 17-17s17 7 17 17z" fill="url(#${u}v)"/>
    <circle cx="44" cy="24" r="7.5" fill="url(#${u}b)"/>
    <path d="M33 54c.5-8.6 5.4-14.5 11-14.5S58 45.4 58 54z" fill="url(#${u}b)"/>
    <circle cx="20" cy="16.5" r="3" fill="#fff" opacity=".5"/><circle cx="41.5" cy="21" r="2.5" fill="#fff" opacity=".5"/>`,
  // open book
  book: (u) => `
    <path d="M32 16c-6-4.5-14-6-24-5v38c10-1 18 .5 24 5z" fill="url(#${u}v)"/>
    <path d="M32 16c6-4.5 14-6 24-5v38c-10-1-18 .5-24 5z" fill="url(#${u}b)"/>
    <path d="M32 16v38" stroke="#2a2390" stroke-width="2"/>
    <path d="M13 20c5-.3 9.5.6 13.5 2.6M13 27c5-.3 9.5.6 13.5 2.6M51 20c-5-.3-9.5.6-13.5 2.6M51 27c-5-.3-9.5.6-13.5 2.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`,
};

// map the existing icon names used across the site to the glossy art
const ALIAS = { globe: "laptop", code: "window", shield: "shield", layout: "screens", pen: "palette", chart: "chart",
  sparkles: "sparkles", wrench: "servers", lightbulb: "bulb", star: "star", users: "people", user: "people", book: "book", integrity: "check" };

export function icon3d(name) {
  const key = ART[name] ? name : ALIAS[name];
  if (!key) return "";
  const u = `i3${(n++).toString(36)}`;
  return `<svg class="ico3d" viewBox="0 0 64 64" aria-hidden="true">${defs(u)}${ART[key](u)}</svg>`;
}
