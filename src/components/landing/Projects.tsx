import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, BadgeCheck, ExternalLink, ShieldCheck } from "lucide-react";
import { CONFIG } from "../../config";
import { useLive } from "../../lib/live";
import { usd } from "../../lib/format";
import { AgentAvatar, Reveal } from "../ui";

/** SOL price used to show demo SOL earnings in dollars. */
export const DEMO_SOL_USD = 74;

export function TopProjects() {
  const { agents } = useLive();
  const [sort, setSort] = useState<"mcap" | "vol24h">("mcap");
  const top = [...agents].sort((a, b) => b[sort] - a[sort]).slice(0, 6);
  return (
    <section className="wrap py-20">
      <Reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Top projects</p>
          <h2 className="h-section mt-4">
            Launched on {CONFIG.brandName.charAt(0) + CONFIG.brandName.slice(1).toLowerCase()}. <span className="text-primary">Trading now.</span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-[10px] border border-white/[0.08] bg-black/50 p-1">
            {([
              ["mcap", "Market cap"],
              ["vol24h", "24h volume"],
            ] as const).map(([k, l]) => (
              <button key={k} onClick={() => setSort(k)} aria-pressed={sort === k} className={`seg ${sort === k ? "seg-on" : ""}`}>
                {l}
              </button>
            ))}
          </div>
          <Link to="/agents" className="btn-ghost !py-2.5">
            All tokens <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Reveal>
      <motion.div layout className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {top.map((a, i) => (
          <motion.div layout key={a.id} transition={{ type: "spring", damping: 30, stiffness: 260 }}>
            <Link to={`/agent/${a.id}`} className="group block rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/90 p-5 transition hover:border-primary/40">
              <div className="flex items-center gap-3">
                <span className="w-5 font-mono text-xs text-ink/60">{String(i + 1).padStart(2, "0")}</span>
                <AgentAvatar id={a.id} name={a.name} size={44} rounded="rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-[15px] font-semibold">
                    {a.name} <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />
                  </p>
                  <p className="truncate font-mono text-xs text-ink/70">
                    ${a.ticker} <span className="font-sans">· by {a.creator}</span>
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-ink/40 transition group-hover:text-primary" />
              </div>
              <div className="mt-4 grid grid-cols-2 border-t border-white/[0.07] pt-4">
                <div>
                  <p className="stat-label">Market cap</p>
                  <p className="mt-1 font-mono text-lg font-bold tabular-nums text-primary">{usd(a.mcap, 2)}</p>
                </div>
                <div>
                  <p className="stat-label">24h volume</p>
                  <p className="mt-1 font-mono text-lg font-bold tabular-nums">{usd(a.vol24h, 2)}</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

export function ProjectsPaid() {
  const { agents } = useLive();
  const top = [...agents].sort((a, b) => b.earnedSol - a.earnedSol).slice(0, 6);
  const totalSol = agents.reduce((a, x) => a + x.earnedSol, 0);
  const max = top[0].earnedSol;
  return (
    <section className="wrap grid items-center gap-10 py-20 lg:grid-cols-2">
      <Reveal>
        <h2 className="h-section">
          Projects <span className="text-primary">get paid.</span>
        </h2>
        <p className="mt-6 font-mono text-[52px] font-bold leading-none tracking-tight text-primary glow-text sm:text-[64px]">{usd(totalSol * DEMO_SOL_USD, 2)}</p>
        <p className="mt-2 text-sm text-ink/70">{totalSol.toLocaleString("en-US")} SOL earned by agent creators · demo</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/launch" className="btn-primary">
            Launch your agent <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/leaderboard" className="btn-ghost">
            Full ranking
          </Link>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/90 p-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/80">Top earners</p>
          <ol className="mt-3 space-y-1">
            {top.map((a, i) => (
              <li key={a.id}>
                <Link to={`/agent/${a.id}`} className="flex items-center gap-4 rounded-xl px-1 py-2.5 transition hover:bg-white/[0.03]">
                  <span className="w-3 text-sm text-ink/70">{i + 1}</span>
                  <AgentAvatar id={a.id} name={a.name} size={32} rounded="rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {a.name} <span className="font-mono text-xs font-normal text-ink/60">${a.ticker}</span>
                    </p>
                    <div className="mt-2 h-1.5 rounded-full bg-white/[0.06]">
                      <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} whileInView={{ width: `${(a.earnedSol / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.08 }} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-bold text-primary">{usd(a.earnedSol * DEMO_SOL_USD, 2)}</p>
                    <p className="font-mono text-[11px] text-ink/70">{a.earnedSol.toLocaleString("en-US")} SOL</p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </section>
  );
}

/** The $TOKEN flywheel card. Counters stay at zero until launch so nothing looks like on-chain data. */
export function FlywheelCard() {
  const burn = CONFIG.feeSplit[1]?.pct ?? 15;
  return (
    <section className="wrap py-20">
      <Reveal>
        <div className="grid overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/90 lg:grid-cols-2">
          <div className="p-8 sm:p-11">
            <div className="flex flex-wrap items-center gap-3">
              <p className="eyebrow">The ${CONFIG.ticker} flywheel</p>
              <span className="flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Tracks at launch
              </span>
            </div>
            <h2 className="h-section mt-5">Agent activity buys back and burns ${CONFIG.ticker}.</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-ink/85">
              Creators keep {CONFIG.feeSplit[0]?.pct ?? 75}% of collected fees. Of every $100 collected, ${burn} goes to open-market ${CONFIG.ticker} buybacks and burns.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/forge" className="btn-primary">
                Explore the flywheel <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/forge#tokenomics" className="btn-ghost">
                Buy ${CONFIG.ticker} <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="border-t border-white/[0.07] p-8 sm:p-11 lg:border-l lg:border-t-0">
            <div className="flex items-start justify-between">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink/80">Bought back</p>
              <ShieldCheck className="h-5 w-5 text-primary" />
            </div>
            <p className="mt-4 font-mono text-[56px] font-bold leading-none tracking-tight text-primary glow-text sm:text-[64px]">0.00</p>
            <p className="mt-3 text-sm text-ink/80">${CONFIG.ticker} purchased on the open market</p>
            <div className="mt-8 grid grid-cols-2 rounded-xl border border-white/[0.08]">
              <div className="p-4">
                <p className="font-mono text-xl font-bold">0.00</p>
                <p className="stat-label mt-1">Burned</p>
              </div>
              <div className="border-l border-white/[0.08] p-4">
                <p className="font-mono text-xl font-bold">$0</p>
                <p className="stat-label mt-1">Current value</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-ink/55">Counters start the moment ${CONFIG.ticker} is live. Every buyback will be verifiable on-chain.</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
