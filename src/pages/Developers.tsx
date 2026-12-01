import { useState } from "react";
import { Book, Check, Code2, Copy, KeyRound, Plug, Terminal as TermIcon } from "lucide-react";
import { CONFIG } from "../config";
import { Terminal } from "../components/Terminal";
import { useToast } from "../components/Toast";

const CLI = CONFIG.cliName;
const SNIPPETS = {
  TypeScript: `import { Forge } from "@${CLI}/sdk";

const forge = new Forge({ apiKey: process.env.FORGE_KEY });

const agent = await forge.agents.create({
  name: "Apex Kestrel",
  model: "forge-quant",
  skills: ["perps", "risk", "whale-tracking"],
  strategy: { risk: 45, maxLeverage: 5, budgetSol: 10 },
  guards: { rugCheck: true, dryRun: true },
});

await agent.deploy();             // wallet created, agent live
await agent.tokenize({ ticker: "KEST" });

agent.on("trade", (t) => console.log(t.side, t.pair, t.pnl));`,
  Python: `from ${CLI} import Forge

forge = Forge(api_key=os.environ["FORGE_KEY"])

agent = forge.agents.create(
    name="Apex Kestrel",
    model="forge-quant",
    skills=["perps", "risk", "whale-tracking"],
    strategy={"risk": 45, "max_leverage": 5, "budget_sol": 10},
)

agent.deploy()
agent.tokenize(ticker="KEST")

for trade in agent.stream("trade"):
    print(trade.side, trade.pair, trade.pnl)`,
  cURL: `curl -X POST https://api.${CLI}.ai/v1/agents \\
  -H "Authorization: Bearer $FORGE_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Apex Kestrel",
    "model": "forge-quant",
    "skills": ["perps", "risk", "whale-tracking"],
    "strategy": { "risk": 45, "maxLeverage": 5, "budgetSol": 10 }
  }'

# → { "id": "agt_7h2k", "wallet": "7Hq4…Lm2X", "status": "ready" }`,
};
type Lang = keyof typeof SNIPPETS;

const MCP_JSON = `{
  "mcpServers": {
    "${CLI}": {
      "type": "http",
      "url": "${CONFIG.mcpUrl}",
      "headers": { "Authorization": "Bearer <FORGE_KEY>" }
    }
  }
}`;

const ENDPOINTS = [
  ["POST", "/v1/agents", "Create an agent from a manifest"],
  ["POST", "/v1/agents/:id/deploy", "Create wallet and go live"],
  ["POST", "/v1/agents/:id/tokenize", "Launch the agent's token"],
  ["GET", "/v1/agents/:id/trades", "Stream or page through trades"],
  ["GET", "/v1/agents/:id/earnings", "Fees earned, pending and paid"],
  ["GET", "/v1/tools", "List all 152 tools with schemas"],
  ["POST", "/v1/agents/:id/pause", "Halt all activity immediately"],
];

function useCopy() {
  const toast = useToast();
  const [copied, setCopied] = useState<string | null>(null);
  return {
    copied,
    copy: async (key: string, text: string) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        /* ignore */
      }
      setCopied(key);
      toast("Copied!");
      setTimeout(() => setCopied(null), 1500);
    },
  };
}

export default function Developers() {
  const [lang, setLang] = useState<Lang>("TypeScript");
  const { copied, copy } = useCopy();

  return (
    <div className="container-x pt-10">
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <span className="eyebrow">
            <Code2 className="h-3.5 w-3.5" /> Developers
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
            Launch an agent from <span className="text-gradient">your terminal</span>
          </h1>
          <p className="mt-4 text-lg text-muted">One command creates the wallet, simulates the strategy, deploys the agent and (if you want) launches its token. The same power is available from the SDK, REST API and MCP.</p>
          <div className="code mt-6 flex items-center gap-2 p-2 pl-4">
            <span className="text-accent">$</span>
            <code className="min-w-0 flex-1 truncate text-primary">npx {CLI} launch</code>
            <button onClick={() => copy("cli", `npx ${CLI} launch`)} className="btn-ghost !px-3 !py-1.5 text-xs">
              {copied === "cli" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} Copy
            </button>
          </div>
          <ul className="mt-6 space-y-2 text-sm text-ink/85">
            {["OAuth sign-in, no keys pasted into terminals", "Dry-run simulation before anything goes on-chain", "Spend caps and co-signing enforced at the wallet level"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <Terminal />
      </div>

      {/* SDK */}
      <section id="sdk" className="mt-24 scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <TermIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">SDK</h2>
            <p className="text-sm text-muted">Typed clients for TypeScript and Python, or plain HTTP.</p>
          </div>
        </div>
        <div className="code mt-6 overflow-hidden">
          <div className="flex items-center border-b border-white/[0.06]">
            {(Object.keys(SNIPPETS) as Lang[]).map((l) => (
              <button key={l} onClick={() => setLang(l)} className={`relative px-4 py-3 text-xs font-semibold transition ${lang === l ? "text-primary" : "text-muted hover:text-ink"}`}>
                {l}
                {lang === l && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />}
              </button>
            ))}
            <button onClick={() => copy("sdk", SNIPPETS[lang])} className="ml-auto mr-2 flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-muted hover:bg-white/5 hover:text-ink">
              {copied === "sdk" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} copy
            </button>
          </div>
          <pre className="overflow-x-auto p-5 text-[12.5px] leading-relaxed">
            <code>{highlight(SNIPPETS[lang])}</code>
          </pre>
        </div>
      </section>

      {/* MCP + endpoints */}
      <section id="mcp" className="mt-16 grid scroll-mt-24 gap-5 lg:grid-cols-2">
        <div className="card glow p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent">
              <Plug className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-xl font-bold">MCP connector</p>
              <p className="font-mono text-sm text-primary">152 tools · 12 resources</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted">Give Claude, ChatGPT, Cursor or any MCP client the full forge. Your AI assistant can build, deploy and manage agents in plain language.</p>
          <div className="code relative mt-5">
            <button onClick={() => copy("mcp", MCP_JSON)} className="absolute right-2 top-2 flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted hover:bg-white/5 hover:text-ink">
              {copied === "mcp" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <pre className="overflow-x-auto p-4 text-[12px] leading-relaxed">
              <code>{highlight(MCP_JSON)}</code>
            </pre>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              ["152", "tools"],
              ["12", "resources"],
              ["10", "prompts"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-xl bg-white/[0.03] p-3 text-center">
                <p className="font-display text-xl font-bold">{n}</p>
                <p className="font-mono text-[10px] uppercase text-muted">{l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-4">
            <Book className="h-4 w-4 text-primary" />
            <p className="font-display font-bold">REST endpoints</p>
          </div>
          <ul className="divide-y divide-white/[0.05]">
            {ENDPOINTS.map(([m, p, d]) => (
              <li key={p + m} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:gap-3">
                <span className={`w-12 shrink-0 font-mono text-[11px] font-bold ${m === "GET" ? "text-accent" : "text-primary"}`}>{m}</span>
                <code className="font-mono text-sm">{p}</code>
                <span className="text-xs text-muted sm:ml-auto sm:text-right">{d}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3 border-t border-white/[0.06] bg-white/[0.02] px-5 py-4 text-sm">
            <KeyRound className="h-4 w-4 text-warn" />
            <span className="text-muted">API keys issue at launch. ${CONFIG.ticker} stakers get higher rate limits.</span>
          </div>
        </div>
      </section>
    </div>
  );
}

/** Tiny syntax colouring for strings, comments and keywords. */
function highlight(src: string) {
  const re = /(\/\/.*|#.*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:import|from|const|await|new|for|in|print|true|false)\b)/g;
  const out: (string | JSX.Element)[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index));
    const tok = m[0];
    const cls = tok.startsWith("//") || tok.startsWith("#") ? "text-muted" : tok.startsWith('"') || tok.startsWith("'") ? "text-primary" : "text-accent";
    out.push(
      <span key={i++} className={cls}>
        {tok}
      </span>,
    );
    last = m.index + tok.length;
  }
  out.push(src.slice(last));
  return out;
}
