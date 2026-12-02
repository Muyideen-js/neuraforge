import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Boxes, Plug, Rocket } from "lucide-react";
import { CONFIG } from "../../config";
import { useLive } from "../../lib/live";
import { num, usd } from "../../lib/format";
import { CABlock } from "../CABlock";
import { ForgeShard, RobotHand } from "../HeroArt";
import { useCountUp } from "../ui";
import { Announcement } from "./Announcement";

const BUILT = [
  { icon: Boxes, label: "SOLANA-NATIVE" },
  { icon: Plug, label: "MCP-READY" },
  { icon: Rocket, label: "FAIR LAUNCH" },
];

export function Hero() {
  return (
    <section className="relative -mt-[66px] overflow-hidden pb-24 pt-[66px]">
      <div className="aurora pointer-events-none absolute inset-0" />
      <motion.div initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }} className="pointer-events-none absolute -left-24 top-[150px] hidden w-[520px] md:block lg:-left-10">
        <div className="floaty" style={{ ["--r" as string]: "4deg" }}>
          <RobotHand className="w-full" />
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="pointer-events-none absolute -right-24 top-[90px] hidden w-[420px] md:block lg:-right-6">
        <div className="floaty" style={{ animationDelay: "-3s" }}>
          <ForgeShard className="w-full" />
        </div>
      </motion.div>

      <Announcement />
      <div className="wrap relative pt-20 text-center sm:pt-24">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="font-mono text-[11px] font-bold uppercase tracking-[0.32em] text-primary">
          The operating system for AI agents
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="mx-auto mt-5 font-display text-[46px] font-bold leading-[0.98] tracking-[-0.045em] sm:text-[72px]">
          The Forge for
          <br />
          <span className="text-primary glow-text">Autonomous Finance.</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mx-auto mt-6 max-w-xl text-[17px] font-medium text-ink/90">
          Give agents wallets, tools, and ways to earn.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mx-auto mt-9 grid max-w-[570px] gap-3 sm:grid-cols-2">
          <Link to="/launch" className="btn-primary !py-3.5">
            Deploy your agent <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/agents" className="btn-outline !py-3.5">
            Explore the Market <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-10">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.3em] text-ink/90">Built for</p>
          <div className="mx-auto mt-4 flex w-fit flex-wrap items-center justify-center gap-x-2 rounded-2xl border border-white/[0.07] bg-black/70 px-4 py-3 backdrop-blur sm:gap-x-0">
            {BUILT.map((b, i) => (
              <span key={b.label} className={`flex items-center gap-2 px-4 py-1 font-mono text-[15px] font-bold tracking-[0.12em] sm:text-[17px] ${i ? "sm:border-l sm:border-white/10" : ""}`}>
                <b.icon className="h-4 w-4 text-primary" /> {b.label}
              </span>
            ))}
          </div>
          <div className="mt-5 flex justify-center [&>div]:justify-center">
            <CABlock variant="inline" />
          </div>
        </motion.div>
      </div>
      <Metrics />
    </section>
  );
}

function Metric({ value, label, fmt, sol }: { value: number; label: string; fmt: (n: number) => string; sol?: boolean }) {
  const v = useCountUp(value);
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-black/60 px-3 py-7 text-center backdrop-blur">
      <p className="flex items-center gap-1.5 font-mono text-[26px] font-bold tabular-nums tracking-tight text-primary sm:text-[30px]">
        {fmt(v)}
        {sol && (
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
            <defs>
              <linearGradient id="msol" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#9945FF" />
                <stop offset="1" stopColor="#14F195" />
              </linearGradient>
            </defs>
            <path d="M5 6h15l-3 3H2zM5 15h15l-3 3H2zM2 10.5h15l3 3H5z" fill="url(#msol)" />
          </svg>
        )}
      </p>
      <p className="mt-2 text-xs font-bold uppercase tracking-wider text-ink/90">{label}</p>
    </div>
  );
}

function Metrics() {
  const { agents, stats } = useLive();
  const vol24 = agents.reduce((a, x) => a + x.vol24h, 0);
  const mcap = agents.reduce((a, x) => a + x.mcap, 0);
  return (
    <div className="wrap relative mt-24">
      <p className="flex items-center justify-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-primary">
        <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-primary" /> Live platform metrics <span className="text-ink/40">· demo</span>
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Metric value={stats.volume} label="Total volume" fmt={(n) => usd(n, 2)} />
        <Metric value={vol24} label="24h volume" fmt={(n) => usd(n, 2)} />
        <Metric value={mcap} label="Total mcap" fmt={(n) => usd(n, 2)} />
        <Metric value={stats.agents} label="Agents funded" fmt={num} />
        <div className="col-span-2 lg:col-span-1">
          <Metric value={stats.paidSol} label="Agentic funding" fmt={(n) => n.toLocaleString("en-US", { maximumFractionDigits: 0 })} sol />
        </div>
      </div>
      <p className="sr-only">{CONFIG.brandName} platform metrics are demo data before launch.</p>
    </div>
  );
}
