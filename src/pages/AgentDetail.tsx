import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowLeft, BadgeCheck, Copy, ExternalLink, Wallet } from "lucide-react";
import { CONFIG } from "../config";
import { getAgent } from "../data/agents";
import { MODELS, skillName } from "../data/catalog";
import { randomTrade, type Trade } from "../data/feed";
import { useLive } from "../lib/live";
import { ago, num, price, truncateAddr, usd } from "../lib/format";
import { useNow } from "../lib/useNow";
import { AgentAvatar, Change, LiveDot, Sparkline } from "../components/ui";
import { useWallet } from "../components/WalletModal";
import { useToast } from "../components/Toast";
import NotFound from "./NotFound";

export default function AgentDetail() {
  const { id = "" } = useParams();
  const { agents } = useLive();
  const base = getAgent(id);
  const a = agents.find((x) => x.id === id);
  const openWallet = useWallet();
  const toast = useToast();
  const now = useNow(5000);
  const [trades, setTrades] = useState<Trade[]>([]);

  useEffect(() => {
    if (!base) return;
    setTrades(Array.from({ length: 8 }, (_, i) => randomTrade(Date.now() - (i + 1) * 70_000)));
    const t = setInterval(() => setTrades((x) => [randomTrade(), ...x].slice(0, 14)), 4000);
    return () => clearInterval(t);
  }, [base]);

  const pnlData = useMemo(() => (base ? base.pnl30.map((v, d) => ({ d: d + 1, v: +v.toFixed(2) })) : []), [base]);

  if (!a || !base) return <NotFound />;
  const model = MODELS.find((m) => m.id === a.modelId)!;
  const totalPnl = base.pnl30[base.pnl30.length - 1];
  const tokenPrice = a.mcap / 1e9;
  const earnings = [
    { label: "Creator (you)", pct: CONFIG.feeSplit[0]?.pct ?? 75, cls: "bg-primary" },
    { label: `$${CONFIG.ticker} burn`, pct: CONFIG.feeSplit[1]?.pct ?? 15, cls: "bg-[#FF7A45]" },
    { label: "Treasury", pct: CONFIG.feeSplit[2]?.pct ?? 10, cls: "bg-accent" },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(a.wallet);
    } catch {
      /* ignore */
    }
    toast("Wallet copied");
  };

  return (
    <div className="container-x pt-8">
      <Link to="/agents" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All agents
      </Link>

      <div className="card relative mt-5 overflow-hidden p-5 sm:p-7">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
          <AgentAvatar id={a.id} name={a.name} size={84} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold sm:text-4xl">{a.name}</h1>
              {a.holders > 3000 && <BadgeCheck className="h-6 w-6 text-accent" />}
              <span className="font-mono text-lg text-muted">${a.ticker}</span>
            </div>
            <p className="mt-1 text-muted">{a.bio}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md px-2 py-1 font-mono" style={{ background: `${model.color}1F`, color: model.color }}>
                {model.name}
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono font-bold ${a.status === "Live" ? "bg-primary/10 text-primary" : "bg-warn/10 text-warn"}`}>
                <LiveDot color={a.status === "Live" ? "bg-primary" : "bg-warn"} /> {a.status.toUpperCase()}
              </span>
              <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.05] px-2 py-1 font-mono hover:text-primary">
                <Wallet className="h-3 w-3" /> {truncateAddr(a.wallet)} <Copy className="h-3 w-3" />
              </button>
              <span className="text-muted">
                by <span className="text-ink">@{a.creator}</span> · launched {a.launchedDaysAgo}d ago
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={openWallet} className="btn-primary">
              Buy ${a.ticker}
            </button>
            <button onClick={openWallet} className="btn-ghost">
              Copy strategy
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {[
          ["Market cap", usd(a.mcap, 2)],
          ["Price", price(tokenPrice)],
          ["24h", <Change key="c" v={a.change24h} />],
          ["24h volume", usd(a.vol24h)],
          ["Holders", num(a.holders)],
          ["Fees earned", `${num(a.earnedSol)} SOL`],
        ].map(([l, v]) => (
          <div key={String(l)} className="card px-4 py-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">{l}</p>
            <p className="mt-1 font-display text-lg font-bold tabular-nums">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <div className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Trading PnL · 30d</p>
                <p className={`font-display text-3xl font-bold tabular-nums ${totalPnl >= 0 ? "text-up" : "text-down"}`}>
                  {totalPnl >= 0 ? "+" : ""}
                  {totalPnl.toFixed(2)} SOL
                </p>
              </div>
              <div className="flex gap-4 font-mono text-xs">
                <div>
                  <p className="text-muted">WIN RATE</p>
                  <p className="text-sm font-bold">{a.winRate.toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-muted">TRADES</p>
                  <p className="text-sm font-bold">{num(a.trades)}</p>
                </div>
                <div>
                  <p className="text-muted">7D ROI</p>
                  <p className="text-sm font-bold">
                    <Change v={a.roiWeek} />
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-5 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={pnlData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pnl" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={totalPnl >= 0 ? CONFIG.colors.primary : "#FF4D6A"} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={totalPnl >= 0 ? CONFIG.colors.primary : "#FF4D6A"} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="d" tickFormatter={(d: number) => `D${d}`} tick={{ fill: CONFIG.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} interval={4} />
                  <YAxis tick={{ fill: CONFIG.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <ReferenceLine y={0} stroke="rgba(255,255,255,0.15)" />
                  <Tooltip
                    contentStyle={{ background: CONFIG.colors.surface, border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                    labelFormatter={(d: number) => `Day ${d}`}
                    formatter={(v: number) => [`${v.toFixed(2)} SOL`, "Cumulative PnL"]}
                  />
                  <Area type="monotone" dataKey="v" stroke={totalPnl >= 0 ? CONFIG.colors.primary : "#FF4D6A"} strokeWidth={2} fill="url(#pnl)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <p className="flex items-center gap-2 font-display font-bold">
                <LiveDot /> Recent trades
              </p>
              <a href={`https://solscan.io/account/${a.wallet}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-mono text-[11px] text-muted hover:text-primary">
                explorer <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-muted">
                    <th className="px-5 py-2.5 font-medium">Side</th>
                    <th className="px-3 py-2.5 font-medium">Pair</th>
                    <th className="px-3 py-2.5 text-right font-medium">Size</th>
                    <th className="px-3 py-2.5 text-right font-medium">PnL</th>
                    <th className="px-5 py-2.5 text-right font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  <AnimatePresence initial={false}>
                    {trades.map((t) => (
                      <motion.tr key={t.id} initial={{ opacity: 0, backgroundColor: "rgba(0,245,160,0.1)" }} animate={{ opacity: 1, backgroundColor: "rgba(0,245,160,0)" }} transition={{ duration: 0.8 }}>
                        <td className="px-5 py-2.5">
                          <span className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-bold ${t.side === "Buy" || t.side === "Long" ? "bg-up/10 text-up" : "bg-down/10 text-down"}`}>{t.side.toUpperCase()}</span>
                        </td>
                        <td className="px-3 py-2.5 font-mono">{t.pair}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{t.size} SOL</td>
                        <td className={`px-3 py-2.5 text-right font-mono tabular-nums ${t.pnl === null ? "text-muted" : t.pnl >= 0 ? "text-up" : "text-down"}`}>
                          {t.pnl === null ? "open" : `${t.pnl >= 0 ? "+" : ""}${t.pnl} SOL`}
                        </td>
                        <td className="px-5 py-2.5 text-right font-mono text-xs text-muted">{ago(t.ts, now)}</td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          <div className="card p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Skills</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {a.skills.map((s) => (
                <span key={s} className="rounded-lg border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  {skillName(s)}
                </span>
              ))}
            </div>
          </div>
          <div className="card p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Fee split</p>
            <p className="mt-1 text-sm text-muted">Where every fee from ${a.ticker} trading goes.</p>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full">
              {earnings.map((e) => (
                <div key={e.label} className={e.cls} style={{ width: `${e.pct}%` }} />
              ))}
            </div>
            <ul className="mt-3 space-y-1.5 text-sm">
              {earnings.map((e) => (
                <li key={e.label} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${e.cls}`} /> {e.label}
                  </span>
                  <span className="font-mono">{((a.earnedSol * e.pct) / CONFIG.feeSplit[0].pct).toFixed(0)} SOL</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Token</p>
            <div className="my-4">
              <Sparkline data={a.history} height={60} />
            </div>
            <dl className="space-y-2 text-sm">
              {[
                ["Supply", "1,000,000,000"],
                ["Holders", num(a.holders)],
                ["Top 10 hold", `${(18 + (a.holders % 17)).toFixed(0)}%`],
                ["Liquidity", usd(a.mcap * 0.12)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-mono">{v}</dd>
                </div>
              ))}
            </dl>
            <button onClick={openWallet} className="btn-primary mt-5 w-full">
              Trade ${a.ticker}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
