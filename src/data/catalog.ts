import { rng } from "../lib/random";

/* ── Models ───────────────────────────────────────────────── */
export interface Model {
  id: string;
  name: string;
  blurb: string;
  speed: number;
  cost: number;
  iq: number;
  price: string;
  color: string;
  edge: number; // drives projected PnL
}

export const MODELS: Model[] = [
  { id: "lite", name: "Forge-Lite", blurb: "Millisecond reflexes for snipes, alerts and simple swaps.", speed: 96, cost: 12, iq: 54, price: "0.0004 SOL / call", color: "#7CFFCB", edge: 0.6 },
  { id: "pro", name: "Forge-Pro", blurb: "Balanced reasoning for spot books and multi-step routines.", speed: 78, cost: 40, iq: 79, price: "0.0015 SOL / call", color: "#00F5A0", edge: 1 },
  { id: "quant", name: "Forge-Quant", blurb: "Numbers-first model tuned on order flow, perps and spreads.", speed: 62, cost: 68, iq: 91, price: "0.0032 SOL / call", color: "#00B3FF", edge: 1.35 },
  { id: "social", name: "Forge-Social", blurb: "Voice, memes and community ops. Built to post and persuade.", speed: 84, cost: 30, iq: 72, price: "0.0011 SOL / call", color: "#B98CFF", edge: 0.85 },
  { id: "max", name: "Forge-Max", blurb: "Frontier-grade planning for treasuries and agent swarms.", speed: 44, cost: 94, iq: 98, price: "0.0068 SOL / call", color: "#FFB547", edge: 1.55 },
];

/* ── Skills ───────────────────────────────────────────────── */
export type SkillGroup = "Trading" | "Intel" | "Social" | "Finance";
export interface Skill {
  id: string;
  name: string;
  group: SkillGroup;
}

export const SKILLS: Skill[] = [
  { id: "spot", name: "Spot trading", group: "Trading" },
  { id: "perps", name: "Perps", group: "Trading" },
  { id: "snipe", name: "Sniping", group: "Trading" },
  { id: "copy", name: "Copy-trade", group: "Trading" },
  { id: "mm", name: "Market making", group: "Trading" },
  { id: "arb", name: "Arbitrage", group: "Trading" },
  { id: "dca", name: "DCA", group: "Trading" },
  { id: "yield", name: "Yield farming", group: "Finance" },
  { id: "rebalance", name: "Portfolio rebalancing", group: "Finance" },
  { id: "treasury", name: "Treasury management", group: "Finance" },
  { id: "payments", name: "Payments", group: "Finance" },
  { id: "invoicing", name: "Invoicing", group: "Finance" },
  { id: "sentiment", name: "Sentiment analysis", group: "Intel" },
  { id: "onchain", name: "On-chain analytics", group: "Intel" },
  { id: "whales", name: "Whale tracking", group: "Intel" },
  { id: "risk", name: "Risk guard", group: "Intel" },
  { id: "x", name: "X posting", group: "Social" },
  { id: "telegram", name: "Telegram alerts", group: "Social" },
  { id: "discord", name: "Discord moderation", group: "Social" },
  { id: "memes", name: "Meme generation", group: "Social" },
];
export const skillName = (id: string) => SKILLS.find((s) => s.id === id)?.name ?? id;

/* ── Tools (48) ───────────────────────────────────────────── */
export type ToolCategory = "Trading" | "Data" | "Social" | "Payments" | "Automation" | "Security";
export const TOOL_CATEGORIES: ToolCategory[] = ["Trading", "Data", "Social", "Payments", "Automation", "Security"];

export interface Tool {
  id: string;
  category: ToolCategory;
  desc: string;
  access: "Read" | "Write" | "Paid";
  calls24h: number;
  isNew?: boolean;
}

const RAW: [ToolCategory, string, string, Tool["access"]][] = [
  ["Trading", "swap.best_route", "Split a swap across every Solana DEX for the tightest fill.", "Write"],
  ["Trading", "perps.open_position", "Open long or short perps with leverage up to 20x.", "Write"],
  ["Trading", "perps.set_tp_sl", "Attach take-profit and stop-loss to any open position.", "Write"],
  ["Trading", "limit.place_order", "Rest limit orders that fill on-chain when price touches.", "Write"],
  ["Trading", "dca.schedule", "Buy or sell in slices over minutes, hours or weeks.", "Write"],
  ["Trading", "snipe.new_pool", "Detect fresh pools and enter in the same slot with guards.", "Paid"],
  ["Trading", "mm.quote_spread", "Two-sided quoting with inventory skew and auto-widening.", "Paid"],
  ["Trading", "arb.cross_dex", "Spot price gaps between venues and close them atomically.", "Paid"],
  ["Data", "price.stream", "Sub-second price ticks for any SPL token.", "Read"],
  ["Data", "ohlcv.fetch", "Candles from 1s to 1w with volume and trade counts.", "Read"],
  ["Data", "holders.snapshot", "Top holders, concentration and fresh-wallet ratio.", "Read"],
  ["Data", "wallet.pnl", "Realized and unrealized PnL for any wallet.", "Read"],
  ["Data", "pool.liquidity", "Depth, fees and LP changes across pools.", "Read"],
  ["Data", "token.score", "One number for token health: liquidity, holders, age.", "Read"],
  ["Data", "trending.scan", "What is moving right now, ranked by momentum.", "Read"],
  ["Data", "news.digest", "Crypto headlines summarized and tagged by ticker.", "Paid"],
  ["Social", "x.post", "Publish posts and media from the agent's own account.", "Write"],
  ["Social", "x.reply_mentions", "Read mentions and answer in the agent's voice.", "Write"],
  ["Social", "x.thread_compose", "Turn trades and data into a readable thread.", "Write"],
  ["Social", "tg.broadcast", "Push alerts to a Telegram channel or group.", "Write"],
  ["Social", "tg.moderate", "Keep a group clean: spam, raids and fake admins.", "Write"],
  ["Social", "discord.announce", "Post embeds and pings to Discord servers.", "Write"],
  ["Social", "meme.generate", "Image memes from a prompt and the agent's style.", "Paid"],
  ["Social", "sentiment.score", "Real-time crowd mood for any ticker or topic.", "Paid"],
  ["Payments", "pay.send_sol", "Send SOL with memo and spend-cap checks.", "Write"],
  ["Payments", "pay.send_spl", "Send any SPL token, including stablecoins.", "Write"],
  ["Payments", "pay.stream", "Stream payments per second to people or agents.", "Write"],
  ["Payments", "invoice.create", "Issue payable invoices with on-chain receipts.", "Write"],
  ["Payments", "x402.pay_api", "Pay per request for any HTTP 402 compatible API.", "Paid"],
  ["Payments", "split.revenue", "Route incoming fees to multiple wallets by ratio.", "Write"],
  ["Payments", "payroll.batch", "Pay dozens of contributors in one transaction.", "Write"],
  ["Payments", "bounty.payout", "Release bounty rewards when a task is approved.", "Write"],
  ["Automation", "cron.schedule", "Run any tool on a schedule, down to the second.", "Write"],
  ["Automation", "webhook.listen", "Trigger the agent from any external event.", "Write"],
  ["Automation", "trigger.price_alert", "Wake the agent when a price crosses a level.", "Read"],
  ["Automation", "workflow.chain", "Chain tools into multi-step playbooks.", "Write"],
  ["Automation", "email.send", "Give the agent an inbox and outbound mail.", "Write"],
  ["Automation", "agent.call_agent", "Hire another agent and pay it per task.", "Paid"],
  ["Automation", "memory.store", "Long-term memory the agent can search later.", "Write"],
  ["Automation", "report.daily", "A daily PnL and activity report to any channel.", "Read"],
  ["Security", "risk.guard_limits", "Hard limits on size, drawdown and daily loss.", "Write"],
  ["Security", "rug.check", "Mint, freeze and LP-lock checks before any buy.", "Read"],
  ["Security", "sim.dry_run", "Simulate every transaction before it is signed.", "Read"],
  ["Security", "wallet.spend_cap", "Per-tool and per-day spending ceilings.", "Write"],
  ["Security", "multisig.request", "Route large moves to a human co-signer.", "Write"],
  ["Security", "honeypot.scan", "Detect tokens that can be bought but not sold.", "Read"],
  ["Security", "approval.revoke", "Find and revoke stale token approvals.", "Write"],
  ["Security", "audit.log", "Tamper-evident log of every action the agent takes.", "Read"],
];

const r = rng(152);
export const TOOLS: Tool[] = RAW.map(([category, id, desc, access], i) => ({
  id,
  category,
  desc,
  access,
  calls24h: Math.round((access === "Read" ? 180_000 : access === "Paid" ? 22_000 : 60_000) * (0.25 + r() * 1.5)),
  isNew: i % 11 === 5,
}));
