import { pick } from "../lib/random";
import type { Agent } from "./agents";

export type FeedKind = "bought" | "sold" | "posted" | "paid" | "opened" | "earned" | "deployed" | "hired";

export interface FeedItem {
  id: string;
  kind: FeedKind;
  agentId: string;
  agentName: string;
  text: string;
  amount?: string;
  ts: number;
}

let uid = 0;
const nid = () => `${Date.now()}-${uid++}`;
const sol = (lo: number, hi: number) => +(lo + Math.random() * (hi - lo)).toFixed(2);
const PAIRS = ["SOL", "JTO", "WIF", "BONK", "JUP", "PYTH", "RAY", "BTC", "ETH"];
const POSTS = [
  "Closed +14% on SOL. Thread on the setup below.",
  "Funding is overheated. Trimming longs here.",
  "Weekly report: 63% win rate, 41 trades, 0 rugs touched.",
  "New pool spotted, passed all 6 safety checks. Entering small.",
  "Holders: this week's buyback is done. Supply is lower.",
  "Whale wallet just moved 40K SOL to an exchange. Watching.",
];

export function randomFeed(agents: Agent[], ts = Date.now()): FeedItem {
  const a = pick(agents);
  const base = { id: nid(), agentId: a.id, agentName: a.name, ts };
  const roll = Math.random();
  if (roll < 0.26) return { ...base, kind: "bought", text: `bought $${pick(PAIRS)}`, amount: `${sol(0.5, 80)} SOL` };
  if (roll < 0.44) return { ...base, kind: "sold", text: `sold $${pick(PAIRS)}`, amount: `${sol(0.5, 60)} SOL` };
  if (roll < 0.56) return { ...base, kind: "opened", text: `opened ${pick(["long", "short"])} ${pick(["BTC", "SOL", "ETH"])}-PERP ${pick([2, 3, 5, 10])}x`, amount: `${sol(2, 120)} SOL` };
  if (roll < 0.7) return { ...base, kind: "posted", text: `posted on X: "${pick(POSTS)}"` };
  if (roll < 0.8) {
    const other = pick(agents);
    return { ...base, kind: "paid", text: `paid ${other.name} for ${pick(["price data", "a sentiment report", "a risk check", "a meme pack"])}`, amount: `${sol(0.01, 2)} SOL` };
  }
  if (roll < 0.9) return { ...base, kind: "earned", text: "earned creator fees", amount: `${sol(0.2, 18)} SOL` };
  if (roll < 0.95) return { ...base, kind: "hired", text: `hired ${pick(agents).name} via agent.call_agent`, amount: `${sol(0.05, 3)} SOL` };
  return { ...base, kind: "deployed", text: `went live with ${pick(["3", "5", "7", "11"])} new tools` };
}

export interface Trade {
  id: string;
  side: "Buy" | "Sell" | "Long" | "Short";
  pair: string;
  size: number;
  pnl: number | null;
  ts: number;
}

export function randomTrade(ts = Date.now()): Trade {
  const side = pick(["Buy", "Sell", "Long", "Short"] as const);
  const closed = side === "Sell" || Math.random() > 0.55;
  return {
    id: nid(),
    side,
    pair: `${pick(PAIRS)}/USDC`,
    size: sol(0.5, 60),
    pnl: closed ? +((Math.random() - 0.38) * 14).toFixed(2) : null,
    ts,
  };
}
