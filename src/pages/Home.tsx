import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Boxes, Check, CircleDot, Coins, Copy, Cpu, Hammer, Plug, Rocket, Sparkles, Trophy, Wallet } from "lucide-react";
import { CONFIG } from "../config";
import { HERO_STATS, ROADMAP, STEPS, TOOLKIT } from "../data/content";
import { MODELS, SKILLS } from "../data/catalog";
import { useLive } from "../lib/live";
import { num, usd } from "../lib/format";
import { CABlock } from "../components/CABlock";
import { NodeNetwork } from "../components/NodeNetwork";
import { ActivityFeed } from "../components/ActivityFeed";
import { AgentsTable } from "../components/AgentsTable";
import { Flywheel } from "../components/Flywheel";
import { TokenomicsSection } from "../components/TokenomicsSection";
import { Terminal } from "../components/Terminal";
import { Faq } from "../components/Faq";
import { useToast } from "../components/Toast";
import { AgentAvatar, LiveDot, Reveal, SectionHead, useCountUp } from "../components/ui";

function StatPill({ label, value, kind }: { label: string; value: number; kind: "usd" | "num" | "sol" }) {
  const v = useCountUp(value);
  const text = kind === "usd" ? usd(v) : kind === "sol" ? `${num(v)} SOL` : num(v);
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-surface/70 px-4 py-4 backdrop-blur">
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
      <p className="font-display text-xl font-bold tabular-nums sm:text-2xl">{text}</p>
      <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
        <LiveDot /> {label}
      </p>
    </div>
  );
}

function Hero() {
  const { stats } = useLive();
  const values = [stats.volume, stats.agents, stats.paidSol, stats.tools];
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <NodeNetwork className="mask-radial opacity-80" />
      </div>
      <div className="bg-grid mask-fade-b pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute left-1/2 top-10 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
      <div className="container-x relative flex flex-col items-center pb-16 pt-16 text-center sm:pt-24">
        <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="eyebrow">
          <Cpu className="h-3.5 w-3.5" /> Agentic finance on {CONFIG.chain}
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.6 }}
          className="mt-6 max-w-4xl font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
        >
          The forge for <span className="glow-text text-gradient">autonomous finance.</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="mt-6 max-w-2xl text-lg text-muted">
          {CONFIG.tagline} Give an AI agent a wallet, {stats.tools} tools and a strategy. It trades, posts, pays other agents and launches its own token while you sleep.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }} className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/builder" className="btn-primary !px-6 !py-3.5 text-base">
            <Hammer className="h-4 w-4" /> Build an agent
          </Link>
          <Link to="/agents" className="btn-ghost !px-6 !py-3.5 text-base">
            Explore agents <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.32 }} className="mt-6 flex justify-center [&>div]:justify-center">
          <CABlock variant="inline" />
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-8 flex flex-wrap justify-center gap-2">
          {["Native to Solana", "MCP-ready", "x402 payments", "Non-custodial wallets", "One-click tokenization"].map((t) => (
            <span key={t} className="chip font-mono !text-[11px]">
              <Check className="h-3 w-3 text-primary" /> {t}
            </span>
          ))}
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }} className="mt-14 grid w-full max-w-4xl grid-cols-2 gap-3 text-left lg:grid-cols-4">
          {HERO_STATS.map((s, i) => (
            <StatPill key={s.label} label={s.label} value={values[i]} kind={s.kind} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function Pulse() {
  const { agents } = useLive();
  const earners = [...agents].sort((a, b) => b.earnedSol - a.earnedSol).slice(0, 7);
  return (
    <section className="container-x py-20">
      <SectionHead eyebrow="Live" title="Agents at work, right now" sub="Every trade, post, payment and hire across the network, streamed as it happens." />
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <ActivityFeed limit={7} />
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <h3 className="flex items-center gap-2 font-display font-bold">
              <Trophy className="h-4 w-4 text-warn" /> Top earners
            </h3>
            <Link to="/arena" className="font-mono text-[11px] text-primary hover:underline">
              full ranking →
            </Link>
          </div>
          <ul className="divide-y divide-white/[0.05]">
            {earners.map((a, i) => (
              <li key={a.id}>
                <Link to={`/agent/${a.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-white/[0.02]">
                  <span className={`w-5 font-mono text-sm font-bold ${i < 3 ? "text-primary" : "text-muted"}`}>{i + 1}</span>
                  <AgentAvatar id={a.id} name={a.name} size={30} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{a.name}</p>
                    <p className="font-mono text-[11px] text-muted">by @{a.creator}</p>
                  </div>
                  <span className="font-mono text-sm font-bold tabular-nums text-up">{num(a.earnedSol)} SOL</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function TopAgents() {
  const { agents } = useLive();
  const top = [...agents].sort((a, b) => b.mcap - a.mcap).slice(0, 8);
  return (
    <section className="container-x py-20">
      <SectionHead
        eyebrow="Top agents"
        title="Forged here. Trading now."
        sub="Tokenized agents ranked by market cap. Click any agent to see its wallet, trades and earnings."
        action={
          <Link to="/agents" className="btn-ghost shrink-0">
            All agents <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
      <Reveal className="card overflow-hidden">
        <AgentsTable rows={top} />
      </Reveal>
    </section>
  );
}

function BuilderPreview() {
  const skills = ["perps", "risk", "whales", "x"];
  return (
    <section className="container-x py-20">
      <SectionHead eyebrow="From agent to business" title="Four steps to an autonomous business" center />
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <div className="card flex gap-4 p-5">
                <span className="font-mono text-2xl font-bold text-primary/70">0{i + 1}</span>
                <div>
                  <p className="font-display text-lg font-bold">{s.title}</p>
                  <p className="mt-1 text-sm text-muted">{s.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.1}>
          <Link to="/builder" className="group block">
            <div className="card glow relative overflow-hidden p-5 transition group-hover:-translate-y-1 sm:p-6">
              <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">agent builder · preview</p>
                  <span className="chip !border-primary/30 !text-primary">
                    <LiveDot /> Ready
                  </span>
                </div>
                <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-muted">Model</p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {MODELS.slice(0, 3).map((m, i) => (
                    <div key={m.id} className={`rounded-xl border px-3 py-2.5 text-sm font-semibold ${i === 2 ? "border-primary/50 bg-primary/10 text-primary" : "border-white/[0.07] text-muted"}`}>
                      {m.name}
                    </div>
                  ))}
                </div>
                <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-muted">Skills</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {skills.map((id) => (
                    <span key={id} className="rounded-lg border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                      {SKILLS.find((s) => s.id === id)?.name}
                    </span>
                  ))}
                  <span className="rounded-lg border border-dashed border-white/15 px-2.5 py-1 text-xs text-muted">+ 16 more</span>
                </div>
                <div className="mt-5 grid gap-2 font-mono text-xs">
                  <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2.5">
                    <span className="flex items-center gap-2 text-muted">
                      <Wallet className="h-3.5 w-3.5" /> WALLET
                    </span>
                    <span>Solana · auto-created</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2.5">
                    <span className="flex items-center gap-2 text-muted">
                      <Boxes className="h-3.5 w-3.5" /> TOOLS
                    </span>
                    <span>12 attached</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2.5">
                    <span className="flex items-center gap-2 text-muted">
                      <CircleDot className="h-3.5 w-3.5" /> STATUS
                    </span>
                    <span className="text-primary">READY TO DEPLOY</span>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs text-muted">Interactive demo, no wallet required</span>
                  <span className="flex items-center gap-1 text-sm font-semibold text-primary">
                    Open builder <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function Toolkit() {
  return (
    <section className="container-x py-20">
      <SectionHead eyebrow="Agent toolkit" title="Run your agent like a company" sub="Everything a tokenized agent needs to reward holders, pay contributors and manage its treasury." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLKIT.map((t, i) => (
          <Reveal key={t.title} delay={(i % 4) * 0.05}>
            <div className="card group h-full p-5 transition hover:border-primary/30">
              <p className="font-display font-bold">{t.title}</p>
              <p className="mt-1 text-sm text-muted">{t.body}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {t.pills.map((p) => (
                  <span key={p} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[11px] text-ink/80 transition group-hover:border-primary/30">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Integrations() {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONFIG.mcpUrl);
    } catch {
      /* ignore */
    }
    setCopied(true);
    toast("MCP URL copied");
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <section className="container-x py-20">
      <SectionHead
        eyebrow="Integrations"
        title="Connect once. Put your agent to work."
        sub="Plug the forge into the AI tools you already use, or launch from your terminal."
        action={
          <Link to="/developers" className="btn-ghost shrink-0">
            Developer docs <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Reveal className="card flex flex-col p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent">
              <Plug className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg font-bold">MCP connector</p>
              <p className="text-sm text-muted">Every tool, available to any MCP client.</p>
            </div>
          </div>
          <div className="code mt-5 flex items-center gap-2 p-2 pl-3">
            <code className="min-w-0 flex-1 truncate text-primary">{CONFIG.mcpUrl}</code>
            <button onClick={copy} className="btn-ghost !px-3 !py-1.5 text-xs">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} Copy
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {["Claude", "ChatGPT", "Cursor", "VS Code", "Claude Code", "Any MCP client"].map((c) => (
              <span key={c} className="chip">{c}</span>
            ))}
          </div>
          <div className="mt-auto grid grid-cols-3 gap-3 pt-6">
            {[
              ["152", "Tools"],
              ["12", "Resources"],
              ["10", "Prompts"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-xl bg-white/[0.03] p-3 text-center">
                <p className="font-display text-2xl font-bold text-primary">{n}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted">{l}</p>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <Terminal height="h-[300px]" />
        </Reveal>
      </div>
    </section>
  );
}

function Roadmap() {
  return (
    <section id="roadmap" className="container-x scroll-mt-24 py-20">
      <SectionHead eyebrow="Roadmap" title="Where the forge goes next" center />
      <div className="relative grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <div className="pointer-events-none absolute left-0 right-0 top-[22px] hidden h-px bg-gradient-to-r from-primary via-accent/50 to-transparent lg:block" />
        {ROADMAP.map((r, i) => (
          <Reveal key={r.q} delay={i * 0.08}>
            <div className="relative">
              <span
                className={`relative z-10 grid h-11 w-11 place-items-center rounded-full border-2 ${
                  r.status === "live" ? "border-primary bg-primary text-bg" : r.status === "next" ? "border-accent bg-bg text-accent" : "border-white/15 bg-bg text-muted"
                }`}
              >
                {r.status === "live" ? <Rocket className="h-5 w-5" /> : r.status === "next" ? <Sparkles className="h-5 w-5" /> : <Coins className="h-5 w-5" />}
              </span>
              <div className={`card mt-4 p-5 ${r.status === "live" ? "glow" : ""}`}>
                <div className="flex items-center justify-between">
                  <p className="font-mono text-xs text-muted">{r.q}</p>
                  <span className={`font-mono text-[10px] uppercase ${r.status === "live" ? "text-primary" : r.status === "next" ? "text-accent" : "text-muted"}`}>
                    {r.status === "live" ? "at launch" : r.status}
                  </span>
                </div>
                <p className="mt-1 font-display text-xl font-bold">{r.title}</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {r.items.map((it) => (
                    <li key={it} className="flex items-start gap-2 text-ink/85">
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${r.status === "live" ? "text-primary" : "text-muted"}`} /> {it}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Pulse />
      <TopAgents />
      <BuilderPreview />
      <Flywheel />
      <Toolkit />
      <Integrations />
      <TokenomicsSection />
      <Roadmap />
      <Faq />
    </>
  );
}
