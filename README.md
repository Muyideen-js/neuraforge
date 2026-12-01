# NEURAFORGE: AI-agent launchpad ($FORGE)

Vite + React 18 + TypeScript + Tailwind v3 + Framer Motion + Recharts. Static build, all demo data, no wallet needed.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs dist/
```

## Change per launch: `src/config.ts`

| Field | What it does |
|---|---|
| `TOKEN_CA` | Empty = "CA: Coming soon" everywhere (navbar, hero, tokenomics, footer). Paste the address = copy button + pump.fun / DexScreener / Solscan links. |
| `brandName`, `ticker`, `tagline`, `description` | Used across the UI **and** injected into `<title>` / Open Graph tags at build. |
| `cliName`, `mcpUrl` | Shown in the terminal animation, SDK snippets and MCP card. |
| `socials.x`, `socials.telegram` | All X / Telegram buttons. |
| `announcement` | Top bar text + link. Set `text: ""` to hide it. |
| `siteUrl` | Absolute URL for link previews. Auto-detected on Vercel; set it for a custom domain. |
| `totalSupply`, `allocation`, `feeSplit`, `launchType`, `teamAllocation`, `buySellTax` | Tokenomics, flywheel, builder "Tokenize" panel, agent fee split. |
| `colors` | Whole theme (CSS variables). |

After changing brand name / ticker / colours, regenerate the link-preview image: `npm run og` (writes `public/og.png`).

Preview the "launched" CA state locally: `npm run dev`, then open `http://localhost:5173/?previewCA=<any-address>` (dev only; ignored in production builds).

Mock data lives in `src/data/`: models, skills and 48 tools (`catalog.ts`), 30 agents (`agents.ts`), activity/trade generators (`feed.ts`), FAQ/roadmap/toolkit copy (`content.ts`). All figures are demo placeholders; the footer states "Demo data shown before launch."

## Deploy (Vercel)

Import the folder → Framework preset **Vite** → Build `npm run build` → Output `dist`. `vercel.json` already contains the SPA rewrite.
Or: `npm run build` and drag the `dist/` folder into Vercel / Netlify.
