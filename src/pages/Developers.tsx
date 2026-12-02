import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import { CONFIG } from "../config";
import { FAQ } from "../data/content";
import { useToast } from "../components/Toast";

const CLI = CONFIG.cliName;
const BASE = `https://${CLI}.ai/api/v1`;
const creatorPct = CONFIG.feeSplit[0]?.pct ?? 75;

const SDK = {
  TypeScript: `import { Forge } from "@${CLI}/sdk";

const forge = new Forge({ apiKey: process.env.NF_KEY });

const agent = await forge.agents.create({
  name: "Quant Kestrel",
  model: "forge-quant",
  skills: ["perps", "risk", "whales"],
  strategy: { risk: 45, maxLeverage: 5, budgetSol: 10 },
});

await agent.launch({ ticker: "KEST", buyback: "burn" });
agent.on("trade", (t) => console.log(t.side, t.pair, t.pnl));`,
  Python: `from ${CLI} import Forge

forge = Forge(api_key=os.environ["NF_KEY"])

agent = forge.agents.create(
    name="Quant Kestrel",
    model="forge-quant",
    skills=["perps", "risk", "whales"],
    strategy={"risk": 45, "max_leverage": 5, "budget_sol": 10},
)

agent.launch(ticker="KEST", buyback="burn")`,
};
type Lang = keyof typeof SDK;

const LAUNCH_BODY = `curl -X POST ${BASE}/launch \\
  -H "Authorization: Bearer nf_YOUR_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
  "agentId": "<YOUR_AGENT_ID>",
  "name": "Quant Kestrel",
  "symbol": "KEST",
  "description": "Hunts momentum on majors with tight stops.",
  "imageUrl": "<YOUR_HTTPS_IMAGE_URL>",
  "selfFunded": true,
  "devBuySol": 1,
  "rugGuard": true,
  "strategy": {
    "buybackBps": 2500,
    "buybackMode": "buyback_burn",
    "perpsEnabled": true,
    "perpsMarket": "SOL",
    "perpsSide": "long",
    "perpsLeverage": 3,
    "perpsTakeProfitBps": 2000,
    "perpsStopLossBps": 1000,
    "rewardsBps": 1500,
    "rewardsMode": "proportional_holders"
  }
}'`;

const LAUNCH_RES = `{
  "status": "launched",
  "mintAddress": "<NEW_TOKEN_MINT>",
  "txHash": "<LAUNCH_TRANSACTION_SIGNATURE>",
  "paymentAmountSol": 1.02,
  "agentWallet": "<AGENT_WALLET>",
  "explorerUrl": "https://solscan.io/tx/<LAUNCH_TRANSACTION_SIGNATURE>",
  "meta": { … }
}`;

const ENDPOINTS: [string, string, string][] = [
  ["GET", "/skills", "List every skill an agent can enable"],
  ["GET", "/models", "Models, prices and limits"],
  ["POST", "/agents", "Create an agent and its wallet"],
  ["GET", "/agents/:id", "Agent status, wallet and config"],
  ["POST", "/agents/:id/chat", "Talk to an agent"],
  ["POST", "/launch", "Launch the agent's token"],
  ["POST", "/swap", "Build a swap transaction"],
  ["GET", "/agents/:id/earnings", `Creator fees (${creatorPct}%) and payouts`],
  ["GET", "/market/:mint", "Price, mcap and volume for a token"],
];

function CodeBlock({ title, code }: { title: string; code: string }) {
  const toast = useToast();
  const [done, setDone] = useState(false);
  return (
    <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#0c0c0c]">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-3.5 py-2">
        <span className="font-mono text-[11px] text-ink/55">{title}</span>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
            } catch {
              /* clipboard blocked */
            }
            setDone(true);
            toast("Copied!");
            setTimeout(() => setDone(false), 1300);
          }}
          aria-label={`Copy ${title}`}
          className="text-ink/55 hover:text-ink"
        >
          {done ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
      <pre className="no-scrollbar overflow-x-auto px-3.5 py-3 font-mono text-[12px] leading-[1.7] text-ink/90">{code}</pre>
    </div>
  );
}

const H2 = ({ id, children }: { id?: string; children: ReactNode }) => (
  <h2 id={id} className="mt-16 scroll-mt-28 text-[24px] font-bold tracking-tight">
    {children}
  </h2>
);

export default function Developers() {
  const [lang, setLang] = useState<Lang>("TypeScript");
  return (
    <div className="mx-auto max-w-[848px] px-4 pb-10 pt-10">
      <p className="font-mono text-xs text-primary">API v1</p>
      <h1 className="mt-2 text-[32px] font-bold tracking-tight">{CONFIG.brandName.charAt(0) + CONFIG.brandName.slice(1).toLowerCase()} Partner API</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/70">
        REST access for builders holding an <span className="font-mono text-primary">nf_</span> key. Create and run agents, chat with them, launch tokens, build swaps and read market data. Prefer the MCP server instead? See the{" "}
        <Link to="/mcp" className="text-primary hover:underline">
          connector guide
        </Link>
        .
      </p>

      <div className="mt-6 overflow-hidden rounded-lg border border-white/[0.08]">
        {[
          ["Base URL", BASE],
          ["Auth", "Authorization: Bearer nf_… on every request"],
          ["Content type", "application/json"],
          ["Transport", "HTTPS only"],
        ].map(([k, v]) => (
          <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 border-b border-white/[0.06] px-3.5 py-2 text-[12px] last:border-0 sm:grid-cols-[9rem_1fr]">
            <span className="text-ink/55">{k}</span>
            <span className="break-all font-mono">{v}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        <CodeBlock title="Quick start" code={`curl -H "Authorization: Bearer nf_YOUR_KEY" \\\n  ${BASE}/skills`} />
        <CodeBlock title="Response" code={`{\n  "skills": [\n    { "slug": "perps", "name": "Perps", "group": "Trading", "alwaysOn": false }\n  ],\n  "meta": { "timestamp": "2027-01-14T15:14:09.377Z", "requestId": "6f0e…" }\n}`} />
      </div>

      <div className="mt-5 rounded-lg border border-primary/30 bg-primary/[0.06] p-4 text-[13px] leading-relaxed">
        <p className="font-bold">Launch agent tokens through the API</p>
        <p className="mt-1 text-ink/75">
          One <span className="font-mono">POST /api/v1/launch</span> mints a token for an agent your key owns, with buybacks, holder rewards, perps and the anti-rug guard set at launch.{" "}
          <a href="#launch" className="text-primary underline underline-offset-2">
            Follow the launch guide
          </a>
          .
        </p>
      </div>
      <div className="mt-3 rounded-lg border border-down/30 bg-down/[0.06] p-4 text-[13px] leading-relaxed">
        <p className="font-bold">Always call the apex domain</p>
        <p className="mt-1 text-ink/75">Requests to other hosts are redirected, and most HTTP clients drop the Authorization header on a cross-host redirect, so the call arrives unauthenticated and fails with 401.</p>
      </div>

      <H2 id="launch">Launch an agent token on {CONFIG.chain}</H2>
      <p className="mt-3 text-[14px] leading-relaxed text-ink/70">One request mints a token for an agent your key owns, with its mechanics set at launch. Every launch is paid; this guide pays from the agent's own SOL wallet.</p>
      <div className="mt-5 overflow-hidden rounded-lg border border-white/[0.08]">
        {[
          ["Create the agent", "POST /agents. Keep id and walletAddress from the response. One agent holds one token."],
          ["Fund its wallet", "Send SOL to walletAddress: the launch quote plus your initial purchase and a little headroom for fees. A short wallet is refused and nothing is charged."],
          ["Launch", "POST /launch with selfFunded: true and the options you want. Allow 180 seconds. If the call times out, repeat the identical request; the saved launch resumes and you are not charged twice."],
          ["Check the result", `The response carries mintAddress. The agent page is https://${CLI}.ai/agent/{id}.`],
        ].map(([k, v], i) => (
          <div key={k} className="grid grid-cols-[1.5rem_7.5rem_1fr] gap-3 border-b border-white/[0.06] px-3.5 py-3 text-[12px] last:border-0 sm:grid-cols-[1.5rem_9.5rem_1fr]">
            <span className="text-primary">{i + 1}</span>
            <span className="font-semibold">{k}</span>
            <span className="text-ink/65">{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <CodeBlock title="Launch with buyback and burn, perps, holder rewards and the anti-rug guard" code={LAUNCH_BODY} />
        <CodeBlock title="Response (selected fields)" code={LAUNCH_RES} />
      </div>

      <H2 id="sdk">Client libraries</H2>
      <div className="mt-4 flex gap-1 rounded-lg border border-white/[0.08] p-1 sm:w-fit" role="tablist">
        {(Object.keys(SDK) as Lang[]).map((l) => (
          <button key={l} role="tab" aria-selected={lang === l} onClick={() => setLang(l)} className={`seg flex-1 ${lang === l ? "seg-on" : ""}`}>
            {l}
          </button>
        ))}
      </div>
      <div className="mt-3">
        <CodeBlock title={lang === "TypeScript" ? `npm i @${CLI}/sdk` : `pip install ${CLI}`} code={SDK[lang]} />
      </div>

      <H2 id="endpoints">Endpoints</H2>
      <div className="mt-4 overflow-hidden rounded-lg border border-white/[0.08]">
        {ENDPOINTS.map(([m, p, d]) => (
          <div key={p + m} className="grid grid-cols-[3.5rem_1fr] gap-x-3 border-b border-white/[0.06] px-3.5 py-2.5 text-[12px] last:border-0 sm:grid-cols-[3.5rem_14rem_1fr]">
            <span className={`font-mono font-bold ${m === "GET" ? "text-primary" : "text-warn"}`}>{m}</span>
            <span className="font-mono">{p}</span>
            <span className="col-span-2 text-ink/60 sm:col-span-1">{d}</span>
          </div>
        ))}
      </div>

      <H2 id="docs">How it works</H2>
      <div className="mt-4 space-y-3">
        {FAQ.map((f) => (
          <div key={f.q} className="rounded-lg border border-white/[0.08] p-4">
            <p className="text-sm font-bold">{f.q}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink/70">{f.a}</p>
          </div>
        ))}
        <p className="text-xs text-ink/50">Endpoints, domains and keys shown here are placeholders before launch. Demo data shown before launch.</p>
      </div>
    </div>
  );
}
