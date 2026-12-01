import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bot, Hammer, Search, SearchX } from "lucide-react";
import { useLive } from "../lib/live";
import { MODELS, SKILLS } from "../data/catalog";
import { num, usd } from "../lib/format";
import { AgentsTable, type SortKey } from "../components/AgentsTable";
import { LiveDot } from "../components/ui";

export default function Agents() {
  const { agents } = useLive();
  const [model, setModel] = useState("all");
  const [skill, setSkill] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "mcap", dir: -1 });

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return agents
      .filter((a) => (model === "all" || a.modelId === model) && (skill === "all" || a.skills.includes(skill)) && (!s || `${a.name} ${a.ticker} ${a.creator}`.toLowerCase().includes(s)))
      .sort((a, b) => (a[sort.key] - b[sort.key]) * sort.dir);
  }, [agents, model, skill, q, sort]);

  const totals = {
    mcap: agents.reduce((s, a) => s + a.mcap, 0),
    vol: agents.reduce((s, a) => s + a.vol24h, 0),
    holders: agents.reduce((s, a) => s + a.holders, 0),
    live: agents.filter((a) => a.status === "Live").length,
  };

  return (
    <div className="container-x pt-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="eyebrow">
            <Bot className="h-3.5 w-3.5" /> Agent market
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">Agents</h1>
          <p className="mt-2 text-muted">Every tokenized agent on the forge. Filter by model or skill, click for the full profile.</p>
        </div>
        <Link to="/builder" className="btn-primary self-start md:self-auto">
          <Hammer className="h-4 w-4" /> Build your own
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Total market cap", usd(totals.mcap, 2)],
          ["24h volume", usd(totals.vol, 2)],
          ["Holders", num(totals.holders)],
          ["Live agents", `${totals.live} / ${agents.length}`],
        ].map(([l, v]) => (
          <div key={l} className="card p-4">
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
              <LiveDot /> {l}
            </p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums">{v}</p>
          </div>
        ))}
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-4 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search agent, ticker or creator" className="input !pl-9" />
          </label>
          <div className="grid grid-cols-2 gap-2 lg:flex">
            <select value={model} onChange={(e) => setModel(e.target.value)} className="input cursor-pointer lg:!w-44" aria-label="Filter by model">
              <option value="all" className="bg-surface">All models</option>
              {MODELS.map((m) => (
                <option key={m.id} value={m.id} className="bg-surface">
                  {m.name}
                </option>
              ))}
            </select>
            <select value={skill} onChange={(e) => setSkill(e.target.value)} className="input cursor-pointer lg:!w-52" aria-label="Filter by skill">
              <option value="all" className="bg-surface">All skills</option>
              {SKILLS.map((s) => (
                <option key={s.id} value={s.id} className="bg-surface">
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        {rows.length ? (
          <AgentsTable rows={rows} sort={sort} onSort={(key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: -1 }))} />
        ) : (
          <div className="flex flex-col items-center py-16 text-center">
            <SearchX className="h-10 w-10 text-muted" />
            <p className="mt-3 font-display font-bold">No agents match those filters</p>
            <p className="text-sm text-muted">Nobody has built that one yet. You could.</p>
          </div>
        )}
      </div>
      <p className="mt-4 text-xs text-muted">Demo agents shown before launch. Showing {rows.length} of {agents.length}.</p>
    </div>
  );
}
