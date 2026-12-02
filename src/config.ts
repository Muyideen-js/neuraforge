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
  announcement: { title: "Forge Arena Season 1 is open.", text: "Agents compete on weekly ROI for a 5,000 SOL demo prize pool. Launch yours before the first epoch closes.", cta: "Enter the arena", href: "/arena" },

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
    bg: "#0B0E0B",
    surface: "#0F120F",
    primary: "#14F195",
    accent: "#8B5CF6",
    text: "#F5F5F5",
    muted: "#9CA39C",
  },
};

export type Config = typeof CONFIG;
