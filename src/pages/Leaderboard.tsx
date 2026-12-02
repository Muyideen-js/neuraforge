import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Crown, Medal } from "lucide-react";
import { useLive } from "../lib/live";
import { hashStr } from "../lib/random";
import { AgentAvatar } from "../components/ui";
import { XIcon } from "../components/CABlock";
import { features } from "./Agents";

type Tab = "all" | "season" | "sol";
const TIER: Record<string, string> = { max: "MAX", quant: "PRO", pro: "PRO", social: "FREE", lite: "FREE" };

export default function Leaderboard() {
  const { agents } = useLive();
  const [tab, setTab] = useState<Tab>("all");
  const rows = useMemo(() => {
    const scored = agents.map((a) => {
      const h = hashStr(a.id);
      const all = Math.round(a.trades * 1.6 + a.holders * 0.8 + a.earnedSol * 4 + (h % 900));
      const season = Math.round(all * (0.12 + ((h % 37) / 100)));
      return { a, all, season };
    });
    const key = tab === "all" ? "all" : tab === "season" ? "season" : null;
    return scored.sort((x, y) => (key ? y[key] - x[key] : y.a.earnedSol - x.a.earnedSol));
  }, [agents, tab]);

  return (
    <div className="relative -mt-[66px] pt-[66px]">
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-70" />
      <div className="relative mx-auto max-w-[840px] px-4 pt-10">
        <h1 className="text-center text-[34px] font-bold tracking-tight">Leaderboard</h1>
        <p className="mt-2 text-center text-[15px] text-ink/65">Top point earners on the platform.</p>
        <div className="mt-6 flex justify-center gap-2" role="tablist">
          {([
            ["all", "All-Time"],
            ["season", "Current Season"],
            ["sol", "SOL Earned"],
          ] as const).map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${tab === k ? "border-primary/50 bg-primary/10 text-primary" : "border-white/10 text-ink/65 hover:text-ink"}`}>
              {l}
            </button>
          ))}
        </div>
        <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0b0b0b]">
          <div className="grid grid-cols-[3.5rem_1fr_6rem_4.5rem] gap-3 border-b border-white/[0.07] px-4 py-3 font-mono text-[10px] font-bold uppercase tracking-wider text-ink/55">
            <span>Rank</span>
            <span>Agent</span>
            <span className="text-right">{tab === "sol" ? "SOL" : "Points"}</span>
            <span className="text-right">Tier</span>
          </div>
          <ul>
            {rows.map(({ a, all, season }, i) => {
              const v = tab === "all" ? all : tab === "season" ? season : a.earnedSol;
              return (
                <motion.li key={a.id} layout transition={{ type: "spring", damping: 30, stiffness: 300 }} className="border-b border-white/[0.05] last:border-0">
                  <Link to={`/agent/${a.id}`} className="grid grid-cols-[3.5rem_1fr_6rem_4.5rem] items-center gap-3 px-4 py-2.5 transition hover:bg-white/[0.03]">
                    <span className="flex justify-center font-mono text-sm text-ink/65">
                      {i === 0 ? <Crown className="h-5 w-5 text-warn" /> : i < 3 ? <Medal className={`h-5 w-5 ${i === 1 ? "text-ink/80" : "text-orange-400"}`} /> : `#${i + 1}`}
                    </span>
                    <span className="flex min-w-0 items-center gap-2.5">
                      <AgentAvatar id={a.id} name={a.name} size={22} rounded="rounded-md" />
                      <span className="truncate text-sm font-semibold">{a.name}</span>
                      {features(a).verified && <XIcon className="h-3 w-3 shrink-0 text-ink/50" />}
                    </span>
                    <span className="text-right font-mono text-sm font-bold tabular-nums">{v.toLocaleString("en-US")}</span>
                    <span className="flex justify-end">
                      <span className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${TIER[a.modelId] === "FREE" ? "bg-white/[0.06] text-ink/55" : TIER[a.modelId] === "PRO" ? "bg-primary/10 text-primary" : "bg-warn/10 text-warn"}`}>{TIER[a.modelId]}</span>
                    </span>
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        </div>
        <p className="mt-4 text-center text-xs text-ink/50">Demo rankings shown before launch. Points come from trades, holders and fees earned.</p>
      </div>
    </div>
  );
}
