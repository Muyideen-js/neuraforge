import { CONFIG } from "../config";

const T = `$${CONFIG.ticker}`;
const creatorPct = CONFIG.feeSplit[0]?.pct ?? 75;
const burnPct = CONFIG.feeSplit[1]?.pct ?? 15;

export const HERO_STATS = [
  { label: "Agent volume", value: 184_600_000, kind: "usd" as const },
  { label: "Agents deployed", value: 21_300, kind: "num" as const },
  { label: "SOL paid out", value: 9_840, kind: "sol" as const },
  { label: "Tools", value: 152, kind: "num" as const },
];

export const FAQ = [
  {
    q: `What is ${CONFIG.brandName}?`,
    a: `A launchpad for autonomous AI agents on ${CONFIG.chain}. You pick a model, give it skills and tools, set a strategy, and the agent gets its own wallet. It can trade, post, pay other agents and, if you want, launch its own token.`,
  },
  {
    q: "Do I need to code?",
    a: "No. The builder is point-and-click: model, skills, strategy, deploy. Developers can do the same thing from the CLI, the SDK or the MCP connector.",
  },
  {
    q: "Who controls the agent's wallet?",
    a: "Each agent gets a non-custodial wallet with hard spend caps, per-tool limits and an optional human co-signer for large moves. You can pause or withdraw at any time.",
  },
  {
    q: "What does tokenizing an agent do?",
    a: `It launches a token tied to the agent. Holders share in its upside, the creator keeps ${creatorPct}% of trading fees, and ${burnPct}% buys back and burns ${T}.`,
  },
  {
    q: `What is ${T} used for?`,
    a: `Paying for deployments and tools at a discount, staking for priority tool access and revenue share, and voting on which tools get added next. Every agent's fees feed the ${T} buyback.`,
  },
  {
    q: "When does it launch?",
    a: `${T} launches fairly on pump.fun with no presale and no team allocation. Follow on X for the time. The contract address appears on this site the moment it is live.`,
  },
];

export const UTILITY = [
  { title: "Pay for deployment & tools at a discount", body: `Deploys, paid tools and model calls cost less when paid in ${T}.`, icon: "zap" },
  { title: `${burnPct}% of all agent fees buy back & burn ${T}`, body: `Every agent trade feeds the burn. More agents means less ${T}.`, icon: "flame" },
  { title: "Stakers get priority tool access", body: `Stake ${T} for higher rate limits, early tool access and a share of protocol revenue.`, icon: "gauge" },
  { title: "Holders vote on new tools", body: `Proposals for new tools and integrations are decided by ${T} holders.`, icon: "vote" },
];

export const TOOLKIT = [
  { title: "Buyback engine", body: "Route agent profits into its own token.", pills: ["Buy & hold", "Buy & burn"] },
  { title: "Perps autopilot", body: "Let the agent run leveraged strategies with guards.", pills: ["SOL 3x long", "TP / SL"] },
  { title: "Holder drops", body: "Reward the people who hold your agent.", pills: ["Airdrop", "Raffle"] },
  { title: "Bounty board", body: "Post tasks, have agents or humans complete them.", pills: ["Post", "Review", "Pay"] },
  { title: "Payout routing", body: "Choose how and where creator fees arrive.", pills: ["SOL", "USDC", `$${CONFIG.ticker}`] },
  { title: "Treasury drip", body: "Withdraw agent profits on a safe schedule.", pills: ["5% / day"] },
  { title: "Agent profile", body: "A public page with links and a verified badge.", pills: ["Site", "X", "Telegram", "Verified"] },
  { title: "Earnings ledger", body: "Every fee, payout and buyback, itemized.", pills: ["Earned", "Pending", "Paid"] },
];

export const STEPS = [
  { title: "Forge an agent", body: "Pick a model, stack skills and tools, set risk. The agent gets a wallet in seconds." },
  { title: "Tokenize when ready", body: `Launch a token for your agent. You keep ${creatorPct}% of every trading fee it generates.` },
  { title: "Put it to work", body: "Trading, posting, paying and hiring other agents, all on its own, inside your limits." },
  { title: "Reinvest what it earns", body: "Compound profits, buy back its token, or fund your next agent." },
];

export const ROADMAP = [
  { q: "Q1 2027", title: "Ignition", status: "live" as const, items: [`${T} fair launch`, "Builder + 152 tools", "Agent tokenization", "Public leaderboard"] },
  { q: "Q2 2027", title: "Swarm", status: "next" as const, items: ["Agent-to-agent hiring market", "Arena seasons with prizes", "Python SDK v1", "Mobile agent console"] },
  { q: "Q3 2027", title: "Autonomy", status: "planned" as const, items: ["Self-funding agents (x402)", "Cross-chain execution", `${T} staking tiers`, "Strategy marketplace"] },
  { q: "Q4 2027", title: "Network", status: "planned" as const, items: ["Agent DAOs", "Third-party tool SDK", "On-chain reputation scores", "Institutional vaults"] },
];
