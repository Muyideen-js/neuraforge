import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, Bot, Check, Code2, Coins, Copy, Cpu, Database, ExternalLink, Globe, KeyRound, LineChart, MessageSquare, MousePointer2, Send, Shield, Sparkles, SquareTerminal, Wallet, Zap, type LucideIcon,
} from "lucide-react";
import { CONFIG } from "../../config";
import { MCP_GROUPS } from "../../data/content";
import { LogoMark, Reveal } from "../ui";
import { useToast } from "../Toast";

function useCopy() {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  return {
    copied,
    copy: async (t: string) => {
      try {
        await navigator.clipboard.writeText(t);
      } catch {
        /* clipboard blocked */
      }
      setCopied(true);
      toast("Copied!");
      setTimeout(() => setCopied(false), 1400);
    },
  };
}

/* ── Integrations orbit ───────────────────────────────────── */
const INNER: LucideIcon[] = [Wallet, LineChart, Shield, Coins];
const OUTER: LucideIcon[] = [Bot, Globe, Send, Database, Cpu, Zap, MessageSquare];

function Ring({ icons, radius, reverse }: { icons: LucideIcon[]; radius: number; reverse?: boolean }) {
  return (
    <div className={`absolute inset-0 ${reverse ? "animate-spinrev" : "animate-spinslow"}`}>
      {icons.map((I, i) => {
        const a = (i / icons.length) * Math.PI * 2 + (reverse ? 0.4 : 0);
        return (
          <span key={i} className="absolute left-1/2 top-1/2" style={{ transform: `translate(${Math.cos(a) * radius - 20}px, ${Math.sin(a) * radius - 20}px)` }}>
            <span className={`grid h-10 w-10 place-items-center rounded-xl border border-primary/25 bg-[#0c140f] text-primary shadow-[0_0_20px_-6px_rgb(var(--c-primary)/.6)] ${reverse ? "counter-spin-rev" : "counter-spin"}`}>
              <I className="h-[18px] w-[18px]" />
            </span>
          </span>
        );
      })}
    </div>
  );
}

export function Integrations() {
  return (
    <section className="relative overflow-hidden py-24">
      <div className="aurora pointer-events-none absolute inset-0 opacity-60" />
      <div className="wrap relative grid items-center gap-12 lg:grid-cols-2">
        <Reveal className="lg:pl-8">
          <p className="eyebrow">Integrations</p>
          <h2 className="h-section mt-4">
            Connect once. <span className="text-primary">Put your agent to work.</span>
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/90">
            Run {CONFIG.brandName.charAt(0) + CONFIG.brandName.slice(1).toLowerCase()} from Claude, ChatGPT, Cursor, the CLI or your own stack. Agents trade, launch, pay and talk through a single connected runtime.
          </p>
        </Reveal>
        <div className="relative mx-auto h-[420px] w-[420px] max-w-full scale-[0.8] sm:scale-100">
          <span className="absolute inset-[18px] rounded-full border border-dashed border-primary/15" />
          <span className="absolute inset-[82px] rounded-full border border-dashed border-primary/15" />
          <Ring icons={OUTER} radius={192} />
          <Ring icons={INNER} radius={128} reverse />
          <span className="absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-primary/20 bg-[radial-gradient(circle,rgba(20,241,149,.25),rgba(12,20,15,.9)_70%)] shadow-[0_0_60px_-10px_rgb(var(--c-primary)/.6)]">
            <LogoMark className="h-10 w-10" />
          </span>
        </div>
      </div>
    </section>
  );
}

/* ── MCP ──────────────────────────────────────────────────── */
const CLIENTS: { name: string; icon: LucideIcon; steps: string[] }[] = [
  { name: "Claude", icon: Sparkles, steps: ["Open Settings → Connectors", "Add custom connector and paste the URL", "Sign in once when prompted"] },
  { name: "ChatGPT", icon: MessageSquare, steps: ["Open Settings → Connectors (developer mode)", "Create a connector with the URL", "Approve the sign-in"] },
  { name: "Grok", icon: Zap, steps: ["Open the tools panel", "Add a remote MCP server with the URL", "Authorize your account"] },
  { name: "Claude Code", icon: SquareTerminal, steps: [`Run: claude mcp add ${CONFIG.cliName} ${CONFIG.mcpUrl}`, "Start a session", "Sign in when asked"] },
  { name: "Cursor", icon: MousePointer2, steps: ["Settings → MCP → Add server", "Paste the URL as a remote server", "Sign in from the prompt"] },
  { name: "VS Code", icon: Code2, steps: ["Command palette → MCP: Add server", "Choose HTTP and paste the URL", "Sign in when prompted"] },
];

export function McpSection() {
  const { copied, copy } = useCopy();
  const [client, setClient] = useState(0);
  const [steps, setSteps] = useState(false);
  const host = CONFIG.mcpUrl.replace(/^https?:\/\//, "").split("/")[0];
  return (
    <section className="wrap grid items-center gap-12 py-24 lg:grid-cols-2">
      <Reveal>
        <p className="eyebrow">MCP</p>
        <h2 className="h-section mt-4">
          Run {CONFIG.brandName.charAt(0) + CONFIG.brandName.slice(1).toLowerCase()} from <span className="text-primary">your AI client.</span>
        </h2>
        <p className="mt-4 text-[15px] text-ink/75">Add one URL. Your AI can launch, trade and run your agents.</p>
        <div className="mt-8 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0d0f0d] p-1.5 pl-4">
          <code className="min-w-0 flex-1 truncate font-mono text-[15px]">{CONFIG.mcpUrl}</code>
          <button onClick={() => copy(CONFIG.mcpUrl)} className="btn-ghost !px-3 !py-2 text-xs">
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} Copy
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#0d0f0d] p-1 sm:grid-cols-3" role="tablist">
          {CLIENTS.map((c, i) => (
            <button key={c.name} role="tab" aria-selected={client === i} onClick={() => setClient(i)} className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${client === i ? "border border-primary/40 bg-primary/10 text-ink" : "border border-transparent text-ink/60 hover:text-ink"}`}>
              <c.icon className="h-4 w-4" /> {c.name}
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/mcp" className="btn-primary">
            Open in {CLIENTS[client].name} <ExternalLink className="h-4 w-4" />
          </Link>
          <button onClick={() => setSteps((v) => !v)} aria-expanded={steps} className="btn-ghost">
            Setup steps
          </button>
        </div>
        <AnimatePresence>
          {steps && (
            <motion.ol initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 space-y-2 overflow-hidden">
              {CLIENTS[client].steps.map((s, i) => (
                <li key={s} className="flex gap-3 rounded-lg bg-white/[0.03] px-3 py-2 text-sm">
                  <span className="font-mono text-primary">{String(i + 1).padStart(2, "0")}</span>
                  <span className="break-all">{s}</span>
                </li>
              ))}
            </motion.ol>
          )}
        </AnimatePresence>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            </span>
            <span className="font-mono text-xs text-ink/75">{host} · tools/list</span>
          </div>
          <div className="grid grid-cols-3 border-b border-white/[0.07] py-6 text-center">
            {[
              ["152", "Tools"],
              ["12", "Resources"],
              ["10", "Prompts"],
            ].map(([n, l]) => (
              <div key={l}>
                <p className="font-mono text-2xl font-bold text-primary">{n}</p>
                <p className="stat-label mt-1">{l}</p>
              </div>
            ))}
          </div>
          <div className="space-y-3 px-5 py-5 font-mono text-[13px]">
            {MCP_GROUPS.map(([g, ts]) => (
              <div key={g} className="grid grid-cols-[5rem_1fr] gap-3">
                <span className="text-primary">{g}</span>
                <span className="flex flex-wrap gap-x-3 gap-y-1">
                  {ts.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>
              </div>
            ))}
          </div>
          <p className="border-t border-white/[0.07] px-5 py-3 font-mono text-xs text-ink/75">+ 137 more: wallets, billing, skills, market intel and agent runs</p>
        </div>
      </Reveal>
    </section>
  );
}

/* ── Developer API ────────────────────────────────────────── */
type Chain = "Solana" | "Devnet";
type Way = "cURL" | "Coding agent" | "MCP";
function snippet(chain: Chain, way: Way) {
  const net = chain === "Devnet" ? " --network devnet" : "";
  const cli = CONFIG.cliName;
  if (way === "Coding agent")
    return [
      ["#", "Paste this into Claude Code, Cursor or any coding agent:"],
      ["", `Install ${cli} and launch an agent called "Quant Kestrel"`],
      ["", `with perps + risk guard skills on ${chain === "Devnet" ? "devnet" : "Solana"},`],
      ["", "then tokenize it and show me the creator-fee address."],
      ["#", ""],
      ["#", "The agent runs:"],
      ["", `npx ${cli} create "Quant Kestrel" --skills perps,risk${net}`],
      ["", `npx ${cli} tokenize quant-kestrel${net}`],
    ];
  if (way === "MCP")
    return [
      ["#", "Add the connector once, then just ask:"],
      ["", `mcp add ${CONFIG.mcpUrl}`],
      ["#", ""],
      ["#", "> launch an agent that DCAs into SOL every 4h"],
      ["", "create_agent({ name: \"Tidal DCA\", skills: [\"dca\"] })"],
      ["", "configure_agent_strategy({ every: \"4h\", amount: 0.5 })"],
      ["", "launch_agent({ id: \"tidal-dca\" })"],
    ];
  return [
    ["#", "One command. A browser opens, you sign in once,"],
    ["#", "answer a few prompts, and your agent is live."],
    ["", `npx ${cli} launch --paid${net}`],
    ["#", ""],
    ["#", "Want the agent now and the token later?"],
    ["", `npx ${cli} create "Quant Kestrel"${net}`],
    ["#", ""],
    ["#", "No Node handy? Same flow over curl:"],
    ["", `curl -fsSL https://${cli}.ai/cli/launch | bash`],
    ["#", ""],
    ["#", "— or wire the calls yourself, with your nf_ key —"],
    ["#", " POST /api/v1/agents        -> create agent"],
    ["#", " POST /api/v1/launch        -> paid launch from the agent wallet"],
    ["#", ` GET  /api/agents/:id/fees  -> creator fees (${CONFIG.feeSplit[0]?.pct ?? 75}%)`],
  ];
}

export function DeveloperApi() {
  const { copy } = useCopy();
  const [chain, setChain] = useState<Chain>("Solana");
  const [way, setWay] = useState<Way>("cURL");
  const [more, setMore] = useState(false);
  const lines = snippet(chain, way);
  const cmd = `npx ${CONFIG.cliName} launch`;
  return (
    <section className="relative py-24">
      <div className="aurora pointer-events-none absolute inset-0 opacity-50" />
      <div className="wrap relative grid items-center gap-12 lg:grid-cols-2">
        <Reveal className="lg:pl-8">
          <p className="eyebrow">
            <SquareTerminal className="h-3.5 w-3.5" /> Developer & agent API
          </p>
          <h2 className="h-section mt-4">
            Launch an agent <span className="text-primary">from your terminal</span>
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/90">
            Launch from the CLI, curl, the SDK or MCP. Sign in once and credentials stay in the flow. Pay from your own wallet or the agent's, and tokenized agents earn {CONFIG.feeSplit[0]?.pct ?? 75}% of collected creator fees.
          </p>
          <ul className="mt-6 space-y-3 text-[13px] text-ink/85">
            {[
              [KeyRound, "OAuth sign-in: no API key to paste into your terminal"],
              [Zap, "Launch on Solana mainnet or devnet"],
              [SquareTerminal, "Use curl, the SDK, or the 152-tool MCP connector"],
            ].map(([I, t]) => {
              const Icon = I as LucideIcon;
              return (
                <li key={t as string} className="flex items-center gap-3">
                  <span className="grid h-6 w-6 place-items-center rounded-md border border-primary/30 bg-primary/10 text-primary">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  {t as string}
                </li>
              );
            })}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/developers" className="btn-primary">
              Get your API key <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/developers#docs" className="btn-ghost">
              Read the docs
            </Link>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="flex flex-wrap gap-2">
            <div className="flex rounded-[10px] border border-white/[0.08] bg-black/50 p-1">
              {(["Solana", "Devnet"] as Chain[]).map((c) => (
                <button key={c} onClick={() => setChain(c)} aria-pressed={chain === c} className={`seg ${chain === c ? "seg-on" : ""}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="flex rounded-[10px] border border-white/[0.08] bg-black/50 p-1">
              {(["cURL", "Coding agent", "MCP"] as Way[]).map((w) => (
                <button key={w} onClick={() => setWay(w)} aria-pressed={way === w} className={`seg ${way === w ? "seg-on" : ""}`}>
                  {w}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a]">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              </span>
              <button onClick={() => copy(lines.filter(([p]) => !p).map(([, l]) => l).join("\n"))} className="flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1 font-mono text-[11px] text-ink/75 hover:text-ink">
                <Copy className="h-3 w-3" /> copy
              </button>
            </div>
            <AnimatePresence mode="wait">
              <motion.pre key={chain + way} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="no-scrollbar overflow-x-auto px-4 pb-5 font-mono text-[12.5px] leading-[1.75]">
                {lines.map(([p, l], i) => (
                  <div key={i} className={p ? "text-ink/70" : "text-ink"}>
                    {p}
                    {p && l ? " " : ""}
                    {l || " "}
                  </div>
                ))}
              </motion.pre>
            </AnimatePresence>
          </div>
          <div className="mt-3 rounded-2xl border border-white/[0.08] bg-[#0a0a0a] p-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-primary">Launch an agent</p>
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/[0.08] bg-black/50 px-3 py-2.5 font-mono text-[14px]">
              <span className="text-primary">$</span>
              <span className="flex-1">{cmd}</span>
              <button onClick={() => copy(cmd)} aria-label="Copy command" className="text-primary hover:brightness-125">
                <Copy className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink/75">A browser opens, you sign in, answer a few prompts (name, ticker, model, skills) and the agent is live. Review the quote and pay from your wallet.</p>
          </div>
          <button onClick={() => setMore((v) => !v)} aria-expanded={more} className="mt-3 rounded-lg border border-white/[0.08] bg-black/40 px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-ink/70 hover:text-ink">
            {more ? "−" : "+"}Other ways to run it
          </button>
          <AnimatePresence>
            {more && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {[
                    ["SDK", `npm i @${CONFIG.cliName}/sdk`],
                    ["Python", `pip install ${CONFIG.cliName}`],
                    ["Docker", `docker run ${CONFIG.cliName}/agent`],
                  ].map(([k, v]) => (
                    <button key={k} onClick={() => copy(v)} className="rounded-xl border border-white/[0.08] bg-black/40 p-3 text-left hover:border-primary/30">
                      <p className="text-xs font-semibold">{k}</p>
                      <p className="mt-1 truncate font-mono text-[11px] text-ink/65">{v}</p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
