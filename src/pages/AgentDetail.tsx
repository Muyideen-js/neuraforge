import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowLeft, ArrowUpDown, BadgeCheck, BarChart3, Bot, ChevronRight, Copy, ExternalLink, Flame, Globe, Info, Lock, Repeat2, Settings2, Share2, Sparkles, Tag, Unlock, Video, Wallet, Waves,
} from "lucide-react";
import { CONFIG } from "../config";
import { getAgent } from "../data/agents";
import { MODELS, skillName } from "../data/catalog";
import { randomTrade, type Trade } from "../data/feed";
import { useLive } from "../lib/live";
import { ago, usd } from "../lib/format";
import { hashStr, rng } from "../lib/random";
import { useNow } from "../lib/useNow";
import { CandleChart, makeCandles } from "../components/Candles";
import { AgentAvatar } from "../components/ui";
import { XIcon } from "../components/CABlock";
import { useToast } from "../components/Toast";
import { useWallet } from "../components/WalletModal";
import { features, SolMark } from "./Agents";
import { DEMO_SOL_USD } from "../components/landing/Projects";

const TFS = ["5m", "1H", "4H", "1D"] as const;

/** "0.5 SOL" -> "0.5", "10K TICK" -> "10000", "1M TICK" -> "1000000", "25%" -> "25". */
function quickValue(q: string) {
  const n = parseFloat(q);
  if (/\dK\b/.test(q)) return String(n * 1_000);
  if (/\dM\b/.test(q)) return String(n * 1_000_000);
  return String(n);
}

function Donut({ locked, burned }: { locked: number; burned: number }) {
  const c = 2 * Math.PI * 52;
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="13" />
        <motion.circle cx="60" cy="60" r="52" fill="none" stroke="#14F195" strokeWidth="13" strokeLinecap="round" initial={{ strokeDasharray: `0 ${c}` }} animate={{ strokeDasharray: `${(locked / 100) * c} ${c}` }} transition={{ duration: 1.2 }} />
        <motion.circle cx="60" cy="60" r="52" fill="none" stroke="#F97316" strokeWidth="13" strokeLinecap="round" strokeDashoffset={-(locked / 100) * c - 6} initial={{ strokeDasharray: `0 ${c}` }} animate={{ strokeDasharray: `${Math.max(2, (burned / 100) * c)} ${c}` }} transition={{ duration: 1.2, delay: 0.3 }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-mono text-xl font-bold">{locked.toFixed(2)}%</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/70">Locked</p>
        </div>
      </div>
    </div>
  );
}

export default function AgentDetail() {
  const { id = "" } = useParams();
  const { agents } = useLive();
  const a = agents.find((x) => x.id === id);
  const base = getAgent(id);
  const toast = useToast();
  const openWallet = useWallet();
  const now = useNow(1000);
  const [tf, setTf] = useState<(typeof TFS)[number]>("5m");
  const [side, setSide] = useState<"Buy" | "Sell">("Buy");
  const [amt, setAmt] = useState("");
  const [inSol, setInSol] = useState(true);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [locksOpen, setLocksOpen] = useState(false);

  useEffect(() => {
    setTrades(Array.from({ length: 8 }, (_, i) => randomTrade(Date.now() - (i + 1) * 70_000)));
    const t = setInterval(() => setTrades((x) => [randomTrade(), ...x].slice(0, 12)), 4000);
    return () => clearInterval(t);
  }, [id]);

  const seed = hashStr(id);
  const candles = useMemo(() => (a ? makeCandles(seed, tf, a.mcap) : []), [seed, tf, a?.mcap]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!a || !base) {
    return (
      <div className="wrap py-28 text-center">
        <p className="text-2xl font-bold">Agent not found.</p>
        <Link to="/agents" className="btn-primary mt-6">
          All agents
        </Link>
      </div>
    );
  }

  const f = features(a);
  const model = MODELS.find((m) => m.id === a.modelId)!;
  const r = rng(seed);
  const supply = 1_000_000_000;
  const locked = f.lock ? 30 + r() * 30 : 0;
  const burned = 0.5 + r() * 3;
  const priceUsd = a.mcap / supply;
  const liquidity = a.mcap * (0.04 + r() * 0.05);
  const spent = a.earnedSol * DEMO_SOL_USD * 0.15;
  const pnl = base.pnl30.map((v, d) => ({ d: d + 1, v: +v.toFixed(2) }));
  const totalPnl = base.pnl30[base.pnl30.length - 1];
  const created = new Date(now - a.launchedDaysAgo * 86_400_000);
  const quick = side === "Buy" ? (inSol ? ["0.1 SOL", "0.5 SOL", "1 SOL"] : [`10K ${a.ticker}`, `100K ${a.ticker}`, `1M ${a.ticker}`]) : ["25%", "50%", "100%"];
  const est = parseFloat(amt) || 0;
  const receive = side === "Buy" ? (inSol ? (est * DEMO_SOL_USD) / priceUsd : est * priceUsd / DEMO_SOL_USD) : 0;

  const copy = async (t: string, msg = "Copied!") => {
    try {
      await navigator.clipboard.writeText(t);
    } catch {
      /* clipboard blocked */
    }
    toast(msg);
  };

  return (
    <div className="relative -mt-[66px] pt-[66px]">
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 h-[880px]" />
      <div className="relative mx-auto w-full max-w-[1200px] px-4 pt-8 sm:px-6">
        <Link to="/agents" className="inline-flex items-center gap-1.5 text-sm text-ink/80 hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> All agents
        </Link>

        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0">
            {/* Header */}
            <div className="flex gap-4">
              <AgentAvatar id={a.id} name={a.name} size={64} rounded="rounded-2xl" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[28px] font-bold tracking-tight">{a.name}</h1>
                  {f.verified && (
                    <span className="flex items-center gap-1 rounded-md border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-bold text-primary">
                      <BadgeCheck className="h-3 w-3" /> VERIFIED
                    </span>
                  )}
                  {[f.lock && Lock, f.buyback && Repeat2, f.burn && Flame].filter(Boolean).map((I, k) => {
                    const Icon = I as typeof Lock;
                    return (
                      <span key={k} className="grid h-7 w-7 place-items-center rounded-lg border border-primary/30 bg-primary/[0.08] text-primary">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                    );
                  })}
                  {a.mcap > 1_500_000 && <span className="rounded-md border border-warn/40 bg-warn/10 px-2 py-0.5 font-mono text-[10px] font-bold text-warn">GRADUATED</span>}
                  <Link to="/mcp" className="flex items-center gap-1 font-mono text-xs font-bold text-primary hover:underline">
                    <Sparkles className="h-3.5 w-3.5" /> ASK {a.name.split(" ")[0].toUpperCase()}
                  </Link>
                </div>
                <p className="mt-1 flex items-center gap-2 font-mono text-sm tracking-[0.15em] text-ink/70">
                  {a.ticker}/SOL <SolMark />
                </p>
              </div>
            </div>
            <p className="mt-4 text-[15px] text-ink/85">{a.bio}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => copy(base.wallet, "Agent wallet copied")} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1 font-mono text-[11px] hover:border-white/25">
                {base.wallet.slice(0, 4)}…{base.wallet.slice(-4)} <Copy className="h-3 w-3 text-ink/60" />
              </button>
              {[
                [BarChart3, "Chart"],
                [Globe, `${CONFIG.cliName}.ai/${a.id}`],
              ].map(([I, t]) => {
                const Icon = I as typeof Globe;
                return (
                  <span key={t as string} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1 font-mono text-[11px] font-bold uppercase">
                    <Icon className="h-3 w-3" /> {t as string}
                  </span>
                );
              })}
              <a href={CONFIG.socials.x} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1 font-mono text-[11px] font-bold uppercase hover:border-white/25">
                <XIcon className="h-3 w-3" /> @{a.creator}
              </a>
              <button onClick={() => copy(window.location.href, "Link copied")} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[11px] font-semibold hover:border-white/25">
                <Share2 className="h-3 w-3" /> Share
              </button>
              <button onClick={() => toast("Agent videos open at launch")} className="flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
                <Video className="h-3 w-3" /> Create video
              </button>
            </div>

            {/* Chart */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <p className="flex items-baseline gap-2 font-mono text-sm">
                  <span className="text-ink/70">MCAP</span>
                  <span className="text-lg font-bold">{usd(a.mcap, 2)}</span>
                  <span className={a.change24h >= 0 ? "text-primary" : "text-down"}>
                    {a.change24h >= 0 ? "+" : ""}
                    {a.change24h.toFixed(2)}%
                  </span>
                  <span className="text-ink/70">24H</span>
                  <span className="ml-2 text-ink/70">VOL 24H</span>
                  <span className="font-bold">{usd(a.vol24h, 1)}</span>
                </p>
                <div className="flex gap-1" role="group" aria-label="Timeframe">
                  {TFS.map((t) => (
                    <button key={t} onClick={() => setTf(t)} aria-pressed={tf === t} className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${tf === t ? "bg-primary/15 text-primary" : "text-ink/60 hover:text-ink"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="no-scrollbar overflow-x-auto">
                <div className="min-w-[560px]">
                  <CandleChart data={candles} ticker={a.ticker} />
                </div>
              </div>
            </div>

            {/* Supply */}
            <div className="mt-4 rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-5">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider">
                  <Lock className="h-3.5 w-3.5 text-primary" /> Token supply
                </p>
                {f.lock && <span className="rounded-md border border-primary/40 px-2 py-0.5 font-mono text-[10px] font-bold text-primary">NON-CANCELABLE</span>}
              </div>
              <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-center">
                <Donut locked={locked} burned={burned} />
                <ul className="flex-1 divide-y divide-white/[0.06]">
                  {[
                    ["#14F195", Lock, "Locked in escrow", `${((supply * locked) / 100 / 1e6).toFixed(2)}M ${a.ticker} · ${f.lock ? 4 : 0} active locks`, locked],
                    ["#F97316", Flame, "Burned", `${((supply * burned) / 100 / 1e6).toFixed(2)}M ${a.ticker} of the 1B minted`, burned],
                    ["#6B7280", Unlock, "Not locked", `${((supply * (100 - locked - burned)) / 100 / 1e6).toFixed(2)}M ${a.ticker} · rest of current supply`, 100 - locked - burned],
                  ].map(([c, I, t, s, p]) => {
                    const Icon = I as typeof Lock;
                    return (
                      <li key={t as string} className="flex items-center gap-3 py-3">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: c as string }} />
                        <Icon className="h-4 w-4 text-ink/80" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">{t as string}</span>
                          <span className="block truncate text-xs text-ink/65">{s as string}</span>
                        </span>
                        <span className="font-mono text-sm font-bold">{(p as number).toFixed(2)}%</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <button onClick={() => setLocksOpen((v) => !v)} aria-expanded={locksOpen} className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-primary">
                <ChevronRight className={`h-4 w-4 transition ${locksOpen ? "rotate-90" : ""}`} /> How supply locks work
              </button>
              <AnimatePresence>
                {locksOpen && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden pt-2 text-xs leading-relaxed text-ink/70">
                    Locks are funded, non-cancelable vesting contracts with a fixed release rate. Recipients can claim on schedule; nobody can pull the tokens early. Figures are demo data before launch.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Agent performance (our extra) */}
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-5">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider">
                    <Bot className="h-3.5 w-3.5 text-primary" /> Agent PnL · 30d
                  </p>
                  <span className={`font-mono text-sm font-bold ${totalPnl >= 0 ? "text-primary" : "text-down"}`}>
                    {totalPnl >= 0 ? "+" : ""}
                    {totalPnl.toFixed(1)} SOL
                  </span>
                </div>
                <div className="mt-3 h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={pnl} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
                      <defs>
                        <linearGradient id="pnlg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#14F195" stopOpacity={0.35} />
                          <stop offset="1" stopColor="#14F195" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="d" hide />
                      <YAxis tick={{ fill: "#8a918a", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: "#0b0d0b", border: "1px solid rgba(255,255,255,.1)", borderRadius: 10, fontSize: 12 }} labelFormatter={(d: number) => `Day ${d}`} formatter={(v: number) => [`${v} SOL`, "PnL"]} />
                      <Area type="monotone" dataKey="v" stroke="#14F195" strokeWidth={2} fill="url(#pnlg)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Win rate", `${a.winRate.toFixed(0)}%`],
                    ["Trades", a.trades.toLocaleString("en-US")],
                    ["7d ROI", `${a.roiWeek >= 0 ? "+" : ""}${a.roiWeek.toFixed(1)}%`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-white/[0.03] py-2">
                      <p className="stat-label">{k}</p>
                      <p className="mt-0.5 font-mono text-sm font-bold">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-5">
                <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider">
                  <Waves className="h-3.5 w-3.5 text-primary" /> Live agent trades
                </p>
                <ul className="mt-3 space-y-1.5">
                  <AnimatePresence initial={false}>
                    {trades.slice(0, 7).map((t) => (
                      <motion.li key={t.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-[3rem_1fr_auto_3.5rem] items-center gap-2 rounded-lg bg-white/[0.03] px-3 py-2 font-mono text-[11px]">
                        <span className={t.side === "Buy" || t.side === "Long" ? "text-primary" : "text-down"}>{t.side}</span>
                        <span className="truncate">{t.pair}</span>
                        <span className="text-ink/70">{t.size} SOL</span>
                        <span className="text-right text-ink/60">{ago(t.ts, now)}</span>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </div>
            </div>

            {/* Fees + buybacks */}
            <div className="mt-4 rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider">Creator fees generated</p>
                <Info className="h-4 w-4 text-ink/60" />
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-primary">{a.earnedSol.toLocaleString("en-US")} SOL</p>
              <p className="text-sm text-ink/70">
                ≈ {usd(a.earnedSol * DEMO_SOL_USD, 2)} · {CONFIG.feeSplit[0]?.pct ?? 75}% paid to @{a.creator} hourly
              </p>
            </div>
            <div className="mt-4 rounded-2xl border border-primary/25 bg-[#07120c]/90 p-5">
              <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider">
                <Repeat2 className="h-3.5 w-3.5 text-primary" /> Buybacks & burns
              </p>
              <div className="mt-4 grid gap-5 sm:grid-cols-3">
                <div>
                  <p className="font-mono text-2xl font-bold text-primary">{usd(spent, 2)}</p>
                  <p className="text-sm text-ink/75">Spent on buybacks</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold">{Math.round((spent / priceUsd) * 0.9).toLocaleString("en-US")}</p>
                  <p className="text-sm text-ink/75">{a.ticker} bought back</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold">{Math.round((supply * burned) / 100).toLocaleString("en-US")}</p>
                  <p className="flex items-center gap-1 text-sm text-ink/75">
                    <Flame className="h-3.5 w-3.5 text-primary" /> {a.ticker} burned
                  </p>
                  <p className="text-xs text-primary">{burned.toFixed(2)}% of original supply</p>
                </div>
              </div>
              <p className="mt-4 border-t border-white/[0.07] pt-3 font-mono text-[10px] text-ink/50">Demo data shown before launch · checked {new Date(now).toISOString().slice(0, 16).replace("T", " ")} UTC</p>
            </div>
          </div>

          {/* Trade panel */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-4">
              <div className="rounded-xl border border-white/[0.06] p-3">
                <div className="grid grid-cols-2 rounded-xl bg-white/[0.05] p-1" role="tablist">
                  {(["Buy", "Sell"] as const).map((s) => (
                    <button key={s} role="tab" aria-selected={side === s} onClick={() => setSide(s)} className={`rounded-lg py-2.5 text-sm font-semibold transition ${side === s ? (s === "Buy" ? "bg-primary text-black" : "bg-down text-black") : "text-ink/70"}`}>
                      {s}
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <input value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" placeholder="0" aria-label="Amount" className="w-full min-w-0 bg-transparent text-[42px] font-bold outline-none placeholder:text-ink/30" />
                  <button onClick={() => setInSol((v) => !v)} className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-sm font-bold">
                    {inSol ? <SolMark className="h-4 w-4" /> : <AgentAvatar id={a.id} name={a.name} size={18} rounded="rounded-md" />}
                    {inSol ? "SOL" : a.ticker} <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 flex items-center justify-between text-sm text-ink/70">
                  <span className="flex items-center gap-1">
                    Balance — <SolMark /> SOL
                  </span>
                  <span className="flex items-center gap-2">
                    MAX <Settings2 className="h-3.5 w-3.5" />
                  </span>
                </p>
                {est > 0 && side === "Buy" && (
                  <p className="mt-2 rounded-lg bg-white/[0.03] px-3 py-2 font-mono text-xs text-ink/80">
                    ≈ {receive.toLocaleString("en-US", { maximumFractionDigits: inSol ? 0 : 4 })} {inSol ? a.ticker : "SOL"}
                  </p>
                )}
                <button onClick={openWallet} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-[15px] font-semibold text-black hover:brightness-110">
                  <Wallet className="h-4 w-4" /> Connect Wallet
                </button>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {quick.map((q) => (
                    <button key={q} onClick={() => setAmt(quickValue(q))} className="rounded-xl border border-white/10 py-2 font-mono text-xs font-semibold hover:border-primary/40">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => toast("Trading opens on-chain at launch")} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm font-semibold hover:border-white/25">
                Open on Pump.fun <ExternalLink className="h-3.5 w-3.5" />
              </button>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[
                  [Tag, "Price", `$${priceUsd.toFixed(5)}`, false],
                  [BarChart3, "Mcap", usd(a.mcap, 2), false],
                  [Waves, "Vol 24h", usd(a.vol24h, 2), true],
                  [Waves, "Liquidity", usd(liquidity, 2), false],
                ].map(([I, k, v, g]) => {
                  const Icon = I as typeof Tag;
                  return (
                    <div key={k as string} className="rounded-xl border border-white/[0.07] p-3">
                      <p className="flex items-center gap-1.5 stat-label">
                        <Icon className="h-3 w-3" /> {k as string}
                      </p>
                      <p className={`mt-1 font-mono text-[15px] font-bold ${g ? "text-primary" : ""}`}>{v as string}</p>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-4 rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-4">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider">Agent brain</p>
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/[0.03] p-3">
                <span className="h-9 w-9 rounded-lg" style={{ background: `linear-gradient(135deg, ${model.color}, #0b0e0b)` }} />
                <div>
                  <p className="text-sm font-bold">{model.name}</p>
                  <p className="text-xs text-ink/65">{model.blurb}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {a.skills.map((s) => (
                  <span key={s} className="chip">
                    {skillName(s)}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Launch details */}
        <div className="mt-6 rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-6">
          <h2 className="text-xl font-bold">Launch details</h2>
          <dl className="mt-5 grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="stat-label">Agent</dt>
              <dd className="mt-1 font-mono text-primary">{a.name}</dd>
            </div>
            <div>
              <dt className="stat-label">Created</dt>
              <dd className="mt-1">{created.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</dd>
            </div>
            <div>
              <dt className="stat-label">Agent wallet</dt>
              <dd className="mt-1 flex items-center gap-2 font-mono">
                {base.wallet.slice(0, 4)}…{base.wallet.slice(-4)}
                <button onClick={() => copy(base.wallet, "Agent wallet copied")} aria-label="Copy wallet" className="text-ink/60 hover:text-ink">
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </dd>
            </div>
            <div>
              <dt className="stat-label">Creator</dt>
              <dd className="mt-1">@{a.creator}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
