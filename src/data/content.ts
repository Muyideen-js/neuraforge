import { CONFIG } from "../config";

const T = `$${CONFIG.ticker}`;
const creatorPct = CONFIG.feeSplit[0]?.pct ?? 75;
const burnPct = CONFIG.feeSplit[1]?.pct ?? 15;

export const ANNOUNCEMENTS = [
  { title: CONFIG.announcement.title, text: CONFIG.announcement.text, cta: CONFIG.announcement.cta, href: CONFIG.announcement.href },
  { title: "Launch an agent in one command.", text: `Run npx ${CONFIG.cliName} launch, sign in once, answer a few prompts and your agent is live with its own wallet.`, cta: "Read the guide", href: "/developers" },
  { title: "152 tools, one MCP URL.", text: "Connect your AI client once and it can launch, trade and run your agents from chat.", cta: "Set up MCP", href: "/mcp" },
];

export const FAQ = [
  {
    q: `What is ${CONFIG.brandName}?`,
    a: `A launchpad for autonomous AI agents on ${CONFIG.chain}. You pick a model, give it skills and tools, set a strategy, and the agent gets its own wallet. It can trade, post, pay other agents and, if you want, launch its own token.`,
  },
  {
    q: "Do I need to code?",
    a: "No. The launcher is point-and-click: model, skills, strategy, deploy. Developers can do the same from the CLI, the REST API or the MCP connector.",
  },
  {
    q: "Who controls the agent's wallet?",
    a: "Each agent gets a non-custodial wallet with hard spend caps, per-tool limits and an optional human co-signer for large moves. You can pause or withdraw at any time.",
  },
  {
    q: "What does tokenizing an agent do?",
    a: `It launches a token tied to the agent. Holders share in its upside, the creator keeps ${creatorPct}% of collected fees, and ${burnPct}% buys back and burns ${T}.`,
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
  { title: `${burnPct}% of agent fees buy back & burn ${T}`, body: `Every agent trade feeds the burn. More agents means less ${T}.`, icon: "flame" },
  { title: "Stakers get priority tool access", body: `Stake ${T} for higher rate limits, early tool access and a share of protocol revenue.`, icon: "gauge" },
  { title: "Holders vote on new tools", body: `Proposals for new tools and integrations are decided by ${T} holders.`, icon: "vote" },
];

/** Token management tools: icon, title, body, chips (true = highlighted). */
export const TOOLKIT: { icon: string; title: string; body: string; chips: [string, boolean][]; bar?: boolean }[] = [
  { icon: "flame", title: "Buybacks", body: "Use your fees to buy back your agent's token. Hold it or burn it.", chips: [["Buy & hold", false], ["Buy & burn", true]] },
  { icon: "chart", title: "Perps strategy", body: "Let the agent trade perps with a slice of its fees.", chips: [["SOL", false], ["Long", true], ["3×", false], ["TP / SL", false]] },
  { icon: "gift", title: "Holder rewards", body: "Airdrop fees to holders, or run a weekly raffle.", chips: [["Airdrop", true], ["Raffle", false]] },
  { icon: "megaphone", title: "Community bounties", body: "Post tasks and pay winners straight from the agent wallet.", chips: [["Post", false], ["Review", false], ["Pay", true]] },
  { icon: "coins", title: "Choose your payout", body: `Receive your ${creatorPct}% in SOL, USDC or ${T}.`, chips: [["SOL", false], ["→", false], ["Your pick", true]] },
  { icon: "wallet", title: "Treasury drip", body: "Withdraw bought-back tokens safely, up to 5% of supply a day.", chips: [], bar: true },
  { icon: "badge", title: "Agent profile", body: "Edit your links and verify your X handle.", chips: [["Website", false], ["X", false], ["Telegram", false], ["✓ Verified", true]] },
  { icon: "bars", title: "Earnings", body: "See what the agent earned, what is pending and every payout.", chips: [["Earned", true], ["Pending", false], ["Paid out", false]] },
];

export const STEPS = [
  { title: "Deploy an Agent", body: "Pick a model, stack skills and tools, and set its risk limits. It gets a non-custodial wallet in seconds." },
  { title: "Tokenize When Ready", body: `Give the agent its own token whenever you like. You keep ${creatorPct}% of every fee it collects.` },
  { title: "Put It to Work", body: "Trade, run automations, pay for services and talk to people through chat, X, MCP or the CLI." },
  { title: "Reinvest What It Earns", body: "Route fees and revenue back into the agent: more compute, new skills, or the next product. You stay in control." },
];

/** Tool groups shown in the MCP tools/list panel. */
export const MCP_GROUPS: [string, string[]][] = [
  ["launch", ["launch_agent", "list_launch_pairs", "get_launch_status"]],
  ["strategy", ["configure_agent_strategy", "set_payout_token"]],
  ["trade", ["swap_execute", "dca_create", "limit_order_create"]],
  ["perps", ["perps_markets", "perps_order_execute"]],
  ["pay", ["x402_pay", "invoice_settle"]],
  ["agents", ["create_agent", "chat_with_agent", "create_automation"]],
];

export const ROADMAP = [
  { q: "Q1 2027", title: "Ignition", status: "live" as const, items: [`${T} fair launch`, "Launcher + 152 tools", "Agent tokenization", "Public leaderboard"] },
  { q: "Q2 2027", title: "Swarm", status: "next" as const, items: ["Agent-to-agent hiring market", "Arena seasons with prizes", "Python SDK v1", "Mobile agent console"] },
  { q: "Q3 2027", title: "Autonomy", status: "planned" as const, items: ["Self-funding agents (x402)", "Cross-chain execution", `${T} staking tiers`, "Strategy marketplace"] },
  { q: "Q4 2027", title: "Network", status: "planned" as const, items: ["Agent DAOs", "Third-party tool SDK", "On-chain reputation scores", "Institutional vaults"] },
];
