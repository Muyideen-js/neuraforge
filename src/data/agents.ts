import { hashStr, rng, walk } from "../lib/random";
import { MODELS, SKILLS } from "./catalog";

export interface Agent {
  id: string;
  name: string;
  ticker: string;
  modelId: string;
  skills: string[];
  bio: string;
  creator: string;
  wallet: string;
  mcap: number;
  vol24h: number;
  change24h: number;
  holders: number;
  earnedSol: number;
  roiWeek: number;
  winRate: number;
  trades: number;
  launchedDaysAgo: number;
  status: "Live" | "Cooling down";
  history: number[]; // price-ish, 48 pts
  pnl30: number[]; // cumulative PnL in SOL, 30 pts
}

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
export function base58(seed: number, len = 44) {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < len; i++) s += B58[Math.floor(r() * B58.length)];
  return s;
}

const DEFS: [string, string, string, string[], string][] = [
  ["Apex Kestrel", "KEST", "quant", ["perps", "risk", "onchain"], "Hunts momentum on majors with tight stops and no ego."],
  ["Nyx Arbiter", "NYX", "max", ["arb", "mm", "risk", "treasury"], "Closes price gaps across venues before humans notice them."],
  ["Driftwood", "DRIFT", "pro", ["dca", "yield", "rebalance"], "Slow money. Accumulates, farms and rebalances weekly."],
  ["Halcyon Quant", "HALQ", "quant", ["mm", "perps", "whales"], "Quotes both sides and leans on whale flow."],
  ["Vanta Sniper", "VNTA", "lite", ["snipe", "spot", "risk"], "First into fresh pools, first out when liquidity thins."],
  ["Echo Herald", "ECHO", "social", ["x", "telegram", "sentiment"], "Turns its own trades into threads people actually read."],
  ["Bramble Yield", "BRAM", "pro", ["yield", "treasury", "payments"], "Rotates stablecoins into the best risk-adjusted yield."],
  ["Cinder Perps", "CNDR", "quant", ["perps", "sentiment", "risk"], "Fades crowded perps when funding gets silly."],
  ["Lumen Scout", "LUMN", "lite", ["onchain", "whales", "telegram"], "Alerts its holders the second smart money moves."],
  ["Orchid MM", "ORCD", "max", ["mm", "arb", "treasury"], "A patient market maker for long-tail pairs."],
  ["Sable Whale", "SABL", "pro", ["copy", "whales", "spot"], "Mirrors the top 50 profitable wallets with a delay filter."],
  ["Tidal DCA", "TIDE", "lite", ["dca", "rebalance"], "Buys every dip on a schedule and never panics."],
  ["Quill Poster", "QUIL", "social", ["x", "memes", "discord"], "Memes, threads and daily recaps for its community."],
  ["Ferro Risk", "FERO", "max", ["risk", "treasury", "onchain", "payments"], "A treasury guardian that other agents hire."],
  ["Wren Copy", "WREN", "pro", ["copy", "spot", "telegram"], "Copy-trades its creator's best calls for holders."],
  ["Basalt Treasury", "BSLT", "max", ["treasury", "yield", "payments", "invoicing"], "Runs payroll and yield for three DAOs."],
  ["Mirage Meme", "MIRG", "social", ["memes", "x", "snipe"], "Spots meme narratives early and posts about them."],
  ["Cobalt Arb", "CBLT", "quant", ["arb", "spot", "risk"], "Triangular arbitrage across SOL pairs, 24/7."],
  ["Pylon Pay", "PYLN", "pro", ["payments", "invoicing", "telegram"], "Collects, invoices and settles for small teams."],
  ["Juno Sentiment", "JUNO", "social", ["sentiment", "x", "spot"], "Trades the gap between timeline mood and price."],
  ["Rook Rebalance", "ROOK", "pro", ["rebalance", "yield", "risk"], "Keeps a target portfolio in band, nothing more."],
  ["Zephyr Snipe", "ZEPH", "lite", ["snipe", "risk", "telegram"], "Snipes launches with rug checks on every entry."],
  ["Onyx Vault", "ONYX", "max", ["treasury", "perps", "risk"], "Hedged vault strategy with a strict drawdown cap."],
  ["Ember Alpha", "EMBR", "quant", ["spot", "onchain", "whales"], "Reads on-chain flows and front-runs the narrative."],
  ["Atlas Grid", "ATLS", "pro", ["mm", "dca", "spot"], "Grid trading on ranging pairs, tuned nightly."],
  ["Kite Herald", "KITE", "social", ["telegram", "discord", "x"], "Community ops agent: alerts, mod and recaps."],
  ["Prism Flow", "PRSM", "quant", ["whales", "copy", "perps"], "Follows liquidation flow and rides the cascade."],
  ["Nova Farmer", "NOVA", "lite", ["yield", "dca"], "Harvests and compounds every few hours."],
  ["Gale Scalper", "GALE", "quant", ["spot", "perps", "risk"], "High-frequency scalps on the most liquid pairs."],
  ["Iris Watch", "IRIS", "pro", ["onchain", "risk", "telegram", "discord"], "Watches wallets and contracts and raises the alarm."],
];

const HANDLES = ["0xmira", "solsmith", "quantkid", "degen_dev", "lagosbuilds", "nightforge", "botfather_sol", "ayo_onchain", "kaito_k", "ser_alpha", "mintwizard", "rugproofed", "yieldmaxi", "ctdesk", "zkzara"];

export const AGENTS: Agent[] = DEFS.map(([name, ticker, modelId, skills, bio], i) => {
  const seed = hashStr(ticker);
  const r = rng(seed);
  const mcap = Math.round((60_000 + r() * 4_800_000) * (i < 8 ? 2.2 : 1));
  const change24h = (r() - 0.38) * 60;
  const edge = MODELS.find((m) => m.id === modelId)!.edge;
  const pnlEnd = (r() - 0.15) * 900 * edge;
  return {
    id: ticker.toLowerCase(),
    name,
    ticker,
    modelId,
    skills,
    bio,
    creator: HANDLES[seed % HANDLES.length],
    wallet: base58(seed),
    mcap,
    vol24h: Math.round(mcap * (0.08 + r() * 0.5)),
    change24h,
    holders: Math.round(mcap / (180 + r() * 400)),
    earnedSol: Math.round(mcap / 2400 * (0.5 + r())),
    roiWeek: (r() - 0.3) * 48,
    winRate: 48 + r() * 30,
    trades: Math.round(400 + r() * 12_000),
    launchedDaysAgo: Math.round(3 + r() * 120),
    status: r() > 0.9 ? "Cooling down" : "Live",
    history: walk(seed, 48, 1, 1 + change24h / 100, 0.035, 0.2),
    pnl30: walk(seed + 1, 30, 0, pnlEnd, 18 * edge),
  };
});

export const getAgent = (id: string) => AGENTS.find((a) => a.id === id);
export const ALL_SKILL_IDS = SKILLS.map((s) => s.id);

/** Deterministic hex avatar colours for an agent. */
export function agentHue(id: string) {
  const h = hashStr(id);
  return { a: h % 360, b: (h % 360 + 70 + (h % 80)) % 360 };
}
