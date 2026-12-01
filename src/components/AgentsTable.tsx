import { useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp, BadgeCheck } from "lucide-react";
import type { Agent } from "../data/agents";
import { MODELS } from "../data/catalog";
import { num, usd } from "../lib/format";
import { AgentAvatar, Change, Sparkline } from "./ui";

export type SortKey = "mcap" | "vol24h" | "change24h" | "holders";

const COLS: { key: SortKey; label: string; cls: string }[] = [
  { key: "mcap", label: "Mkt cap", cls: "" },
  { key: "vol24h", label: "24h vol", cls: "hidden md:table-cell" },
  { key: "change24h", label: "24h", cls: "" },
  { key: "holders", label: "Holders", cls: "hidden lg:table-cell" },
];

export function AgentsTable({
  rows,
  sort,
  onSort,
  rankOffset = 0,
}: {
  rows: Agent[];
  sort?: { key: SortKey; dir: 1 | -1 };
  onSort?: (k: SortKey) => void;
  rankOffset?: number;
}) {
  const nav = useNavigate();
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-muted">
            <th className="hidden px-4 py-3 font-medium sm:table-cell">#</th>
            <th className="px-3 py-3 font-medium sm:px-4">Agent</th>
            <th className="hidden px-4 py-3 font-medium xl:table-cell">Model</th>
            {COLS.map((c) => (
              <th key={c.key} className={`px-3 py-3 text-right font-medium sm:px-4 ${c.cls}`}>
                {onSort ? (
                  <button onClick={() => onSort(c.key)} className="inline-flex items-center gap-1 uppercase hover:text-ink">
                    {c.label}
                    {sort?.key === c.key && (sort.dir === -1 ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />)}
                  </button>
                ) : (
                  c.label
                )}
              </th>
            ))}
            <th className="hidden w-32 px-4 py-3 font-medium md:table-cell">7d</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05]">
          {rows.map((a, i) => {
            const model = MODELS.find((m) => m.id === a.modelId)!;
            return (
              <tr key={a.id} onClick={() => nav(`/agent/${a.id}`)} className="cursor-pointer transition hover:bg-primary/[0.03]">
                <td className="hidden px-4 py-3 font-mono text-muted sm:table-cell">{i + 1 + rankOffset}</td>
                <td className="px-3 py-3 sm:px-4">
                  <div className="flex items-center gap-3">
                    <AgentAvatar id={a.id} name={a.name} size={34} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 truncate font-semibold">
                        <span className="max-w-[110px] truncate sm:max-w-none">{a.name}</span>
                        {a.holders > 3000 && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-accent" />}
                      </p>
                      <p className="font-mono text-[11px] text-muted">${a.ticker}</p>
                    </div>
                  </div>
                </td>
                <td className="hidden px-4 py-3 xl:table-cell">
                  <span className="rounded-md px-2 py-0.5 font-mono text-[11px]" style={{ background: `${model.color}1A`, color: model.color }}>
                    {model.name}
                  </span>
                </td>
                <td className="px-3 py-3 text-right font-semibold tabular-nums sm:px-4">{usd(a.mcap, 2)}</td>
                <td className="hidden px-4 py-3 text-right tabular-nums md:table-cell">{usd(a.vol24h)}</td>
                <td className="px-3 py-3 text-right sm:px-4">
                  <Change v={a.change24h} />
                </td>
                <td className="hidden px-4 py-3 text-right tabular-nums lg:table-cell">{num(a.holders)}</td>
                <td className="hidden px-4 py-3 md:table-cell">
                  <Sparkline data={a.history} height={30} fill={false} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
