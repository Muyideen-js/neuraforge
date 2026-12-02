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
    <svg width="64" height="64" viewBox="0 0 40 40">
      <defs><linearGradient id="lm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7CFFC7"/><stop offset=".55" stop-color="#14F195"/><stop offset="1" stop-color="#0A9E62"/></linearGradient></defs>
      <path d="M20 4c2 6 10 9.5 10 18.5A10 10 0 0 1 10 22.5c0-4.5 2.5-7.5 5-9.5.5 3 2 4.5 4 5C18 12.5 19 8 20 4z" fill="url(#lm)"/>
      <circle cx="20" cy="25" r="3.6" fill="${bg}"/>
      <path d="M20 25 13 33M20 25l7 8" stroke="${bg}" stroke-width="2.2" stroke-linecap="round"/>
    </svg>
    <text x="76" y="44" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="40" fill="#F5F5F5" letter-spacing="-0.5">${brand.toLowerCase()}</text>
  </g>
  <text x="80" y="290" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="78" fill="#F5F5F5">The Forge for</text>
  <text x="80" y="380" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="78" fill="${primary}">Autonomous Finance.</text>
  <text x="80" y="446" font-family="Segoe UI, Arial, sans-serif" font-size="29" fill="#9CA39C">Give agents wallets, tools, and ways to earn.</text>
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
