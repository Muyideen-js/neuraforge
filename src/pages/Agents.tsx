import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, BadgeCheck, BarChart3, ChevronDown, ChevronLeft, ChevronRight, Flame, LayoutGrid, Lock, Repeat2, Search, ShieldCheck, Sparkles, Table2, TrendingUp, Trophy,
} from "lucide-react";
import { useLive } from "../lib/live";
import { MODELS } from "../data/catalog";
import type { Agent } from "../data/agents";
import { hashStr } from "../lib/random";
import { usd } from "../lib/format";
import { AgentAvatar, Change, Sparkline } from "../components/ui";

type Sort = "vol24h" | "mcap" | "new" | "verified" | "earnedSol";
const SORTS: { id: Sort; label: string; icon: typeof BarChart3 }[] = [
  { id: "vol24h", label: "24h Volume", icon: BarChart3 },
  { id: "mcap", label: "MCap", icon: Sparkles },
  { id: "new", label: "New", icon: TrendingUp },
  { id: "verified", label: "Verified", icon: ShieldCheck },
  { id: "earnedSol", label: "SOL Earned", icon: Trophy },
];
const PER_PAGE = 9;

/** Demo features an agent's token has switched on, derived from its id. */
export function features(a: Agent) {
  const h = hashStr(a.id);
  return { verified: h % 4 !== 0, lock: h % 3 === 0, buyback: h % 2 === 0, burn: h % 5 === 0, season: h % 7 < 2 };
}

export function SolMark({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <linearGradient id="solm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9945FF" />
          <stop offset="1" stopColor="#14F195" />
        </linearGradient>
      </defs>
      <path d="M5 6h15l-3 3H2zM5 15h15l-3 3H2zM2 10.5h15l3 3H5z" fill="url(#solm)" />
    </svg>
  );
}

function FeatureIcons({ a }: { a: Agent }) {
  const f = features(a);
  const items = [
    f.lock && { I: Lock, t: "Supply locked" },
    f.buyback && { I: Repeat2, t: "Auto-buyback on" },
    f.burn && { I: Flame, t: "Buy & burn" },
  ].filter(Boolean) as { I: typeof Lock; t: string }[];
  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {items.map(({ I, t }) => (
        <span key={t} title={t} className="grid h-7 w-7 place-items-center rounded-lg border border-primary/30 bg-primary/[0.08] text-primary">
          <I className="h-3.5 w-3.5" />
        </span>
      ))}
    </div>
  );
}

function AgentCard({ a }: { a: Agent }) {
  const f = features(a);
  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex h-full flex-col rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/90 p-5 transition hover:border-primary/35">
      <div className="flex items-start gap-3">
        <Link to={`/agent/${a.id}`}>
          <AgentAvatar id={a.id} name={a.name} size={44} rounded="rounded-xl" />
        </Link>
        <div className="min-w-0 flex-1">
          <Link to={`/agent/${a.id}`} className="flex items-center gap-1.5 hover:underline">
            <span className="truncate text-[15px] font-bold">{a.name}</span>
            {f.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />}
            {f.season && <span className="hidden shrink-0 rounded-md border border-warn/40 bg-warn/10 px-1.5 py-px font-mono text-[9px] font-bold uppercase text-warn sm:inline">Arena S1</span>}
          </Link>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-ink/70">
            {a.ticker}/SOL <SolMark />
          </p>
        </div>
        <FeatureIcons a={a} />
      </div>
      <div className="mt-auto flex items-end justify-between border-t border-white/[0.07] pt-4 [margin-top:1.25rem]">
        <div className="flex gap-6">
          <div>
            <p className="stat-label">Mcap</p>
            <p className="mt-1 text-[15px] font-bold tabular-nums">{usd(a.mcap, 2)}</p>
          </div>
          <div>
            <p className="stat-label">Vol 24h</p>
            <p className="mt-1 text-[15px] font-bold tabular-nums text-primary">{usd(a.vol24h, 2)}</p>
          </div>
        </div>
        <Link to={`/agent/${a.id}`} className="flex items-center gap-1 rounded-[10px] bg-primary px-4 py-2 text-sm font-semibold text-black hover:brightness-110">
          Trade <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </motion.div>
  );
}

function AgentRow({ a, i }: { a: Agent; i: number }) {
  const f = features(a);
  return (
    <Link to={`/agent/${a.id}`} className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-b border-white/[0.05] px-4 py-3 transition hover:bg-white/[0.03] md:grid-cols-[2.5rem_2fr_1fr_1fr_0.8fr_1fr_6rem]">
      <span className="font-mono text-xs text-ink/60">{i}</span>
      <span className="flex min-w-0 items-center gap-3">
        <AgentAvatar id={a.id} name={a.name} size={34} />
        <span className="min-w-0">
          <span className="flex items-center gap-1 truncate text-sm font-semibold">
            {a.name} {f.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" />}
          </span>
          <span className="font-mono text-[11px] text-ink/60">{a.ticker}/SOL</span>
        </span>
      </span>
      <span className="text-right text-sm font-semibold tabular-nums md:hidden">{usd(a.mcap, 2)}</span>
      <span className="hidden text-right text-sm font-semibold tabular-nums md:block">{usd(a.mcap, 2)}</span>
      <span className="hidden text-right text-sm tabular-nums text-primary md:block">{usd(a.vol24h, 2)}</span>
      <span className="hidden text-right text-sm md:block">
        <Change v={a.change24h} />
      </span>
      <span className="hidden text-right font-mono text-sm md:block">{a.earnedSol.toLocaleString("en-US")}</span>
      <span className="hidden justify-end md:flex">
        <Sparkline data={a.history} height={26} width={90} fill={false} color={a.change24h >= 0 ? "#14F195" : "#F87171"} />
      </span>
    </Link>
  );
}

export default function Agents() {
  const { agents } = useLive();
  const [params, setParams] = useSearchParams();
  const sort = (SORTS.find((s) => s.id === params.get("sort"))?.id ?? "vol24h") as Sort;
  const [view, setView] = useState<"grid" | "table">("grid");
  const [model, setModel] = useState("all");
  const [modelOpen, setModelOpen] = useState(false);
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = agents.filter((a) => (model === "all" || a.modelId === model) && (!s || `${a.name} ${a.ticker} ${a.creator}`.toLowerCase().includes(s)));
    if (sort === "new") return list.sort((a, b) => a.launchedDaysAgo - b.launchedDaysAgo);
    if (sort === "verified") return list.filter((a) => features(a).verified).sort((a, b) => b.mcap - a.mcap);
    return list.sort((a, b) => b[sort] - a[sort]);
  }, [agents, model, q, sort]);
  useEffect(() => setPage(1), [sort, model, q]);
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const shown = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const m = MODELS.find((x) => x.id === model);

  return (
    <div className="relative -mt-[66px] pt-[66px]">
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
      <div className="relative mx-auto w-full max-w-[1280px] px-4 sm:px-6">
        <div className="pt-12 text-center">
          <p className="eyebrow justify-center">
            <Trophy className="h-3.5 w-3.5" /> Leaderboard
          </p>
          <h1 className="mt-4 font-display text-[40px] font-bold leading-none tracking-[-0.045em] sm:text-[60px]">Top agents in 24 hours.</h1>
          <p className="mt-5 text-[17px] text-ink/85">Autonomous AI agent tokens, ranked by live 24-hour trading volume.</p>
        </div>

        <div className="mt-12 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-white/[0.07] bg-black/50 p-1" role="tablist">
            {SORTS.map((s) => (
              <button key={s.id} role="tab" aria-selected={sort === s.id} onClick={() => setParams(s.id === "vol24h" ? {} : { sort: s.id }, { replace: true })} className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-semibold transition ${sort === s.id ? "bg-primary/15 text-primary" : "text-ink/70 hover:text-ink"}`}>
                <s.icon className="h-3.5 w-3.5" /> {s.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <AnimatePresence>
              {searchOpen && (
                <motion.input
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 200, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search agents"
                  aria-label="Search agents"
                  className="input !py-2"
                />
              )}
            </AnimatePresence>
            <button onClick={() => setSearchOpen((v) => !v)} aria-label="Search" className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.07] bg-black/50 text-ink/80 hover:text-ink">
              <Search className="h-4 w-4" />
            </button>
            <div className="relative">
              <button onClick={() => setModelOpen((v) => !v)} aria-expanded={modelOpen} className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.07] bg-black/50 px-3 text-[13px] font-semibold text-ink/85">
                {m ? m.name : "All models"} <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <AnimatePresence>
                {modelOpen && (
                  <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="absolute right-0 top-full z-20 mt-2 w-48 rounded-xl border border-white/10 bg-[#0b0d0b] p-1 shadow-2xl">
                    {[{ id: "all", name: "All models" }, ...MODELS].map((x) => (
                      <button
                        key={x.id}
                        onClick={() => {
                          setModel(x.id);
                          setModelOpen(false);
                        }}
                        className={`block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/[0.05] ${model === x.id ? "text-primary" : ""}`}
                      >
                        {x.name}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="flex rounded-xl border border-white/[0.07] bg-black/50 p-1">
              <button onClick={() => setView("grid")} aria-pressed={view === "grid"} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold ${view === "grid" ? "bg-primary/15 text-primary" : "text-ink/70"}`}>
                <LayoutGrid className="h-3.5 w-3.5" /> Grid
              </button>
              <button onClick={() => setView("table")} aria-pressed={view === "table"} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold ${view === "table" ? "bg-primary/15 text-primary" : "text-ink/70"}`}>
                <Table2 className="h-3.5 w-3.5" /> Table
              </button>
            </div>
          </div>
        </div>

        <p className="mt-6 text-right font-mono text-[11px] uppercase text-ink/55">
          {rows.length ? `${(page - 1) * PER_PAGE + 1}–${Math.min(page * PER_PAGE, rows.length)}` : 0} of {rows.length} agents
        </p>

        {view === "grid" ? (
          <motion.div layout className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((a) => (
              <AgentCard key={a.id} a={a} />
            ))}
          </motion.div>
        ) : (
          <div className="mt-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/90">
            <div className="hidden grid-cols-[2.5rem_2fr_1fr_1fr_0.8fr_1fr_6rem] gap-3 border-b border-white/[0.07] px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-ink/60 md:grid">
              <span>#</span>
              <span>Agent</span>
              <span className="text-right">Mcap</span>
              <span className="text-right">Vol 24h</span>
              <span className="text-right">24h</span>
              <span className="text-right">SOL earned</span>
              <span className="text-right">7d</span>
            </div>
            {shown.map((a, i) => (
              <AgentRow key={a.id} a={a} i={(page - 1) * PER_PAGE + i + 1} />
            ))}
          </div>
        )}
        {rows.length === 0 && <p className="py-20 text-center text-ink/60">No agents match. Try another model or search.</p>}

        {pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page" className="grid h-10 w-10 place-items-center rounded-xl text-ink/70 hover:text-ink disabled:opacity-30">
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)} aria-current={page === p} className={`h-10 w-10 rounded-xl font-mono text-sm font-bold ${page === p ? "bg-primary/15 text-primary" : "text-ink/70 hover:text-ink"}`}>
                {p}
              </button>
            ))}
            <button disabled={page === pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page" className="grid h-10 w-10 place-items-center rounded-xl text-ink/70 hover:text-ink disabled:opacity-30">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
