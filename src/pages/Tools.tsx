import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Bot, Check, Database, LayoutGrid, Megaphone, Plus, Search, SearchX, Shield, Wallet, Wrench, Zap, type LucideIcon } from "lucide-react";
import { TOOLS, TOOL_CATEGORIES, type ToolCategory } from "../data/catalog";
import { useDraft } from "../lib/live";
import { num } from "../lib/format";
import { useToast } from "../components/Toast";

const ICON: Record<ToolCategory, LucideIcon> = {
  Trading: Zap,
  Data: Database,
  Social: Megaphone,
  Payments: Wallet,
  Automation: Bot,
  Security: Shield,
};
const ACCESS: Record<string, string> = { Read: "text-accent bg-accent/10", Write: "text-primary bg-primary/10", Paid: "text-warn bg-warn/10" };

export default function Tools() {
  const [cat, setCat] = useState<ToolCategory | "All">("All");
  const [q, setQ] = useState("");
  const { tools, toggleTool } = useDraft();
  const toast = useToast();

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return TOOLS.filter((t) => (cat === "All" || t.category === cat) && (!s || `${t.id} ${t.desc} ${t.category}`.toLowerCase().includes(s)));
  }, [cat, q]);

  const totalCalls = TOOLS.reduce((s, t) => s + t.calls24h, 0);

  return (
    <div className="container-x pt-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="eyebrow">
            <Wrench className="h-3.5 w-3.5" /> Tool marketplace
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">Tools</h1>
          <p className="mt-2 max-w-xl text-muted">
            Every capability an agent can use. {TOOLS.length} listed here, {num(totalCalls)} calls in the last 24h. Add any tool to your agent draft.
          </p>
        </div>
      </div>

      <div className="sticky top-16 z-30 -mx-4 mt-8 border-b border-white/[0.06] bg-bg/85 px-4 py-4 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
            {(["All", ...TOOL_CATEGORIES] as const).map((c) => {
              const Icon = c === "All" ? LayoutGrid : ICON[c];
              const active = c === cat;
              const count = c === "All" ? TOOLS.length : TOOLS.filter((t) => t.category === c).length;
              return (
                <button key={c} onClick={() => setCat(c)} className={`relative flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${active ? "text-bg" : "text-muted hover:text-ink"}`}>
                  {active && <motion.span layoutId="tool-tab" className="absolute inset-0 rounded-xl bg-primary" transition={{ type: "spring", damping: 26, stiffness: 300 }} />}
                  <Icon className="relative h-4 w-4" />
                  <span className="relative">{c}</span>
                  <span className="relative font-mono text-[10px] opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
          <label className="relative lg:ml-auto lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools" className="input !pl-9" />
          </label>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center py-16 text-center">
          <SearchX className="h-10 w-10 text-muted" />
          <p className="mt-3 font-display font-bold">No tools match that</p>
          <p className="text-sm text-muted">Holders vote on new tools every month. Suggest it.</p>
        </div>
      ) : (
        <motion.div layout className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((t) => {
              const Icon = ICON[t.category];
              const added = tools.includes(t.id);
              return (
                <motion.div
                  key={t.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className={`card group flex flex-col p-5 transition ${added ? "!border-primary/50" : "hover:border-white/20"}`}
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.04] text-primary transition group-hover:bg-primary/15">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="flex gap-1.5">
                      {t.isNew && <span className="rounded-md bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-accent">NEW</span>}
                      <span className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${ACCESS[t.access]}`}>{t.access.toUpperCase()}</span>
                    </div>
                  </div>
                  <p className="mt-4 break-all font-mono text-sm font-bold">{t.id}</p>
                  <p className="mt-1.5 flex-1 text-sm text-muted">{t.desc}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-mono text-[11px] text-muted">
                      <span className="text-ink">{num(t.calls24h)}</span> calls/24h
                    </span>
                    <button
                      onClick={() => {
                        const nowAdded = toggleTool(t.id);
                        toast(nowAdded ? `${t.id} added to your agent` : `${t.id} removed`);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${added ? "bg-primary text-bg" : "bg-white/[0.05] text-ink hover:bg-primary/15 hover:text-primary"}`}
                    >
                      {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />} {added ? "Added" : "Add to agent"}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      <p className="mt-6 text-center text-xs text-muted">48 of 152 tools shown. The full catalog is available through the SDK and MCP connector.</p>

      <AnimatePresence>
        {tools.length > 0 && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
            <Link to="/builder" className="glow flex items-center gap-3 rounded-2xl bg-surface/95 px-5 py-3 text-sm font-semibold backdrop-blur">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary font-mono text-bg">{tools.length}</span>
              tools in your agent draft
              <span className="flex items-center gap-1 text-primary">
                Open builder <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
