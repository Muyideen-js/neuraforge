// Generates public/og.png (1200x630) for link previews (Telegram / X).
// Run: npm run og   (re-run after changing brand name, ticker or colours)
import sharp from "sharp";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/config.ts", import.meta.url), "utf8");
const get = (k, d) => (src.match(new RegExp(`${k}:\\s*"([^"]*)"`)) || [])[1] ?? d;
const brand = get("brandName", "NEURAFORGE");
const ticker = get("ticker", "FORGE");
const bg = get("bg", "#05080A");
const primary = get("primary", "#00F5A0");
const accent = get("accent", "#00B3FF");

// deterministic node network
let s = 7;
const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const nodes = Array.from({ length: 46 }, () => ({ x: 620 + rnd() * 580, y: rnd() * 630 }));
let lines = "";
for (let i = 0; i < nodes.length; i++)
  for (let j = i + 1; j < nodes.length; j++) {
    const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
    if (d < 130) lines += `<line x1="${nodes[i].x}" y1="${nodes[i].y}" x2="${nodes[j].x}" y2="${nodes[j].y}" stroke="${primary}" stroke-opacity="${(0.3 * (1 - d / 130)).toFixed(2)}"/>`;
  }
const dots = nodes.map((n, i) => `<circle cx="${n.x}" cy="${n.y}" r="${i % 6 === 0 ? 3.5 : 2.2}" fill="${i % 6 === 0 ? accent : primary}" fill-opacity="0.85"/>`).join("");

const half = Math.ceil(brand.length / 2);
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="g1" cx="85%" cy="40%" r="60%"><stop offset="0" stop-color="${primary}" stop-opacity="0.22"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></radialGradient>
    <linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="${primary}"/><stop offset="1" stop-color="${accent}"/></linearGradient>
    <pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke="${primary}" stroke-opacity="0.06"/></pattern>
    <linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="${bg}"/><stop offset="0.55" stop-color="${bg}" stop-opacity="0.85"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="${bg}"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#g1)"/>
  ${lines}${dots}
  <rect width="760" height="630" fill="url(#fade)"/>
  <g transform="translate(80 80)">
    <path d="M30 2l26 15v30L30 62 4 47V17z" fill="${primary}" fill-opacity="0.1" stroke="${primary}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="30" cy="32" r="7" fill="${primary}"/>
    <path d="M30 25V14M36 36l9 5M24 36l-9 5" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
    <text x="78" y="44" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="38" fill="#E8F1F2" letter-spacing="3">${brand.slice(0, half)}<tspan fill="${primary}">${brand.slice(half)}</tspan></text>
  </g>
  <text x="80" y="290" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="78" fill="#E8F1F2">The forge for</text>
  <text x="80" y="380" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="78" fill="url(#t)">autonomous finance.</text>
  <text x="80" y="446" font-family="Segoe UI, Arial, sans-serif" font-size="29" fill="#7A8A90">Deploy AI agents that trade, earn and launch.</text>
  <g transform="translate(80 500)" font-family="Consolas, monospace" font-size="20">
    <rect width="330" height="56" rx="12" fill="#030506" stroke="#ffffff" stroke-opacity="0.1"/>
    <text x="22" y="35" fill="${accent}">$</text>
    <text x="44" y="35" fill="${primary}">npx neuraforge launch</text>
    <rect x="350" width="200" height="56" rx="28" fill="${primary}" fill-opacity="0.12" stroke="${primary}" stroke-opacity="0.5"/>
    <circle cx="378" cy="28" r="6" fill="${primary}"/>
    <text x="394" y="35" fill="#E8F1F2" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="22">$${ticker}</text>
  </g>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile(new URL("../public/og.png", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
console.log("public/og.png written");
