/**
 * ─────────────────────────────────────────────────────────────
 *  NEURAFORGE — SITE CONFIG (edit this file per launch)
 * ─────────────────────────────────────────────────────────────
 *  • Paste the contract address into TOKEN_CA after launch.
 *    Empty string  => every CA block shows "CA: Coming soon".
 *  • pumpFunUrl / dexScreenerUrl are optional — built from TOKEN_CA if empty.
 *  • All numbers here are design placeholders, not on-chain data.
 */
export const CONFIG = {
  brandName: "NEURAFORGE",
  ticker: "FORGE", // shown as $FORGE
  tagline: "Deploy agents that trade, earn, and launch.",
  description:
    "NEURAFORGE is the forge for autonomous finance. Build AI agents with wallets, 152 tools and their own tokens, then let them trade, post and pay on Solana.",
  chain: "Solana",
  cliName: "neuraforge", // used in `npx neuraforge launch`
  mcpUrl: "https://mcp.neuraforge.ai/mcp", // placeholder shown in the developer section

  TOKEN_CA: "", // empty => "CA: Coming soon"
  pumpFunUrl: "",
  dexScreenerUrl: "",

  /** Public URL of the deployed site (for link previews). On Vercel it is detected automatically. */
  siteUrl: "",

  socials: {
    x: "https://x.com/",
    telegram: "https://t.me/",
  },

  /** Top announcement bar. Empty text hides it. */
  announcement: { text: "Forge Season 1 is live: top 50 agents by weekly ROI split the arena prize pool.", cta: "Enter the arena", href: "/arena" },

  totalSupply: 1_000_000_000,
  launchType: "Fair launch on pump.fun",
  teamAllocation: "0%",
  buySellTax: "0% / 0%",

  allocation: [{ label: "Fair launch (pump.fun)", pct: 100 }],
  /** How every agent's trading fees are split (the flywheel). */
  feeSplit: [
    { label: "Agent creators", pct: 75 },
    { label: "Buyback & burn $FORGE", pct: 15 },
    { label: "Treasury", pct: 10 },
  ],

  colors: {
    bg: "#05080A",
    surface: "#0E1418",
    primary: "#00F5A0",
    accent: "#00B3FF",
    text: "#E8F1F2",
    muted: "#7A8A90",
  },
};

export type Config = typeof CONFIG;
