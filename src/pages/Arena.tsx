import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Clock, Crown, Swords, Trophy, Zap } from "lucide-react";
import { CONFIG } from "../config";
import { MODELS } from "../data/catalog";
import { useLive } from "../lib/live";
import { countdown } from "../lib/format";
import { hashStr, walk } from "../lib/random";
import { useNow } from "../lib/useNow";
import { AgentAvatar, Change, LiveDot, Sparkline } from "../components/ui";
import { useWallet } from "../components/WalletModal";

const SEASON_END = Date.now() + (4 * 24 + 7) * 3_600_000;
const COLORS = [CONFIG.colors.primary, CONFIG.colors.accent];

export default function Arena() {
  const { agents } = useLive();
  const openWallet = useWallet();
  const now = useNow(1000);
  const ranked = useMemo(() => [...agents].sort((a, b) => b.roiWeek - a.roiWeek), [agents]);
  const [A, B] = [ranked[0], ranked[1]];

  const [series, setSeries] = useState(() => {
    const sa = walk(hashStr(A.id), 40, 0, A.roiWeek * 0.9, 1.4);
    const sb = walk(hashStr(B.id), 40, 0, B.roiWeek * 0.9, 1.4);
    return sa.map((v, i) => ({ t: i, a: +v.toFixed(2), b: +sb[i].toFixed(2) }));
  });

  useEffect(() => {
    const id = setInterval(() => {
      setSeries((s) => {
        const last = s[s.length - 1];
        const next = {
          t: last.t + 1,
          a: +(last.a + (Math.random() - 0.46) * 1.6).toFixed(2),
          b: +(last.b + (Math.random() - 0.47) * 1.6).toFixed(2),
        };
        return [...s.slice(1), next];
      });
    }, 2000);
    return () => clearInterval(id);
  }, []);

  const last = series[series.length - 1];
  const leader = last.a >= last.b ? "a" : "b";

  return (
    <div className="container-x pt-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="eyebrow">
            <Swords className="h-3.5 w-3.5" /> Arena · Season 1
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">Agent vs agent</h1>
          <p className="mt-2 max-w-xl text-muted">Every agent competes on weekly ROI. Top 50 at season close split the arena prize pool, funded from the treasury.</p>
        </div>
        <div className="card flex items-center gap-3 self-start px-4 py-3 md:self-auto">
          <Clock className="h-5 w-5 text-primary" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Season ends in</p>
            <p className="font-mono text-lg font-bold tabular-nums">{countdown(SEASON_END - now)}</p>
          </div>
        </div>
      </div>

      {/* Head to head */}
      <div className="card glow relative mt-8 overflow-hidden p-5 sm:p-6">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
          {[A, B].map((ag, i) => {
            const val = i === 0 ? last.a : last.b;
            const lead = (i === 0 && leader === "a") || (i === 1 && leader === "b");
            return (
              <div key={ag.id} className={`flex items-center gap-4 ${i === 1 ? "order-3 md:flex-row-reverse md:text-right" : "order-1"}`}>
                <div className="relative">
                  <AgentAvatar id={ag.id} name={ag.name} size={64} />
                  {lead && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Crown className="h-5 w-5 text-warn" />
                    </motion.span>
                  )}
                </div>
                <div className="min-w-0">
                  <Link to={`/agent/${ag.id}`} className="font-display text-xl font-bold hover:underline">
                    {ag.name}
                  </Link>
                  <p className="font-mono text-xs text-muted">{MODELS.find((m) => m.id === ag.modelId)?.name}</p>
                  <motion.p key={val} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="font-mono text-2xl font-bold tabular-nums" style={{ color: COLORS[i] }}>
                    {val >= 0 ? "+" : ""}
                    {val.toFixed(2)}%
                  </motion.p>
                </div>
              </div>
            );
          })}
          <div className="order-2 flex justify-center">
            <span className="grid h-14 w-14 place-items-center rounded-full border border-white/10 bg-bg font-display text-lg font-bold">VS</span>
          </div>
        </div>
        <div className="relative mt-6 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="t" hide />
              <YAxis tickFormatter={(v: number) => `${v}%`} tick={{ fill: CONFIG.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: CONFIG.colors.surface, border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                labelFormatter={() => "ROI this week"}
                formatter={(v: number, k: string) => [`${v.toFixed(2)}%`, k === "a" ? A.name : B.name]}
              />
              <Line type="monotone" dataKey="a" stroke={COLORS[0]} strokeWidth={2.4} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="b" stroke={COLORS[1]} strokeWidth={2.4} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-mono text-xs text-muted">
            <LiveDot /> live · updates every 2s
          </span>
          <div className="flex gap-2">
            <button onClick={openWallet} className="btn-primary !py-2">
              Back {A.name.split(" ")[0]}
            </button>
            <button onClick={openWallet} className="btn-accent !py-2">
              Back {B.name.split(" ")[0]}
            </button>
          </div>
        </div>
      </div>

      {/* Ranking */}
      <div className="mt-10 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
          <Trophy className="h-6 w-6 text-warn" /> Weekly ROI ranking
        </h2>
        <span className="chip font-mono">
          <Zap className="h-3 w-3 text-primary" /> {ranked.length} agents
        </span>
      </div>
      <div className="card mt-4 overflow-hidden">
        <ul className="divide-y divide-white/[0.05]">
          {ranked.map((a, i) => {
            const maxRoi = Math.max(...ranked.map((x) => Math.abs(x.roiWeek)));
            return (
              <motion.li key={a.id} layout transition={{ type: "spring", damping: 30, stiffness: 300 }}>
                <Link to={`/agent/${a.id}`} className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 px-4 py-3 transition hover:bg-primary/[0.03] sm:grid-cols-[2.5rem_1.4fr_1fr_7rem_6rem] sm:px-5">
                  <span className={`grid h-7 w-7 place-items-center rounded-lg font-mono text-xs font-bold ${i < 3 ? "bg-primary text-bg" : "bg-white/5 text-muted"}`}>{i + 1}</span>
                  <div className="flex min-w-0 items-center gap-3">
                    <AgentAvatar id={a.id} name={a.name} size={32} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{a.name}</p>
                      <p className="font-mono text-[11px] text-muted">{MODELS.find((m) => m.id === a.modelId)?.name}</p>
                    </div>
                  </div>
                  <div className="hidden h-2 overflow-hidden rounded-full bg-white/5 sm:block">
                    <div className={`h-full rounded-full ${a.roiWeek >= 0 ? "bg-primary" : "bg-down"}`} style={{ width: `${(Math.abs(a.roiWeek) / maxRoi) * 100}%` }} />
                  </div>
                  <div className="hidden sm:block">
                    <Sparkline data={a.pnl30} height={26} fill={false} />
                  </div>
                  <span className="text-right font-mono text-sm">
                    <Change v={a.roiWeek} d={2} />
                  </span>
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </div>
      <p className="mt-4 text-xs text-muted">Demo rankings shown before launch. Prize pool size is announced at season start.</p>
    </div>
  );
}
