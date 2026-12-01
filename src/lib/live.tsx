import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AGENTS, type Agent } from "../data/agents";
import { randomFeed, type FeedItem } from "../data/feed";

interface LiveState {
  agents: Agent[];
  feed: FeedItem[];
  stats: { volume: number; agents: number; paidSol: number; tools: number };
}

const LiveCtx = createContext<LiveState | null>(null);

/** Keeps demo numbers drifting so the site feels live. */
export function LiveProvider({ children }: { children: ReactNode }) {
  const [agents, setAgents] = useState(AGENTS);
  const [feed, setFeed] = useState<FeedItem[]>(() => Array.from({ length: 12 }, (_, i) => randomFeed(AGENTS, Date.now() - (i + 1) * 23_000)));
  const [stats, setStats] = useState({ volume: 184_600_000, agents: 21_300, paidSol: 9_840, tools: 152 });

  useEffect(() => {
    const id = setInterval(() => {
      setAgents((as) =>
        as.map((a) => {
          if (Math.random() < 0.45) return a;
          const move = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random() * 2) / 100;
          const anchor = AGENTS.find((x) => x.id === a.id)!.mcap;
          const revert = ((anchor - a.mcap) / anchor) * 0.12;
          const factor = 1 + move + revert;
          const mcap = Math.round(a.mcap * factor);
          const last = a.history[a.history.length - 1] * factor;
          return {
            ...a,
            mcap,
            change24h: a.change24h + (factor - 1) * 100,
            vol24h: a.vol24h + Math.round(Math.random() * 2_500),
            holders: a.holders + (Math.random() < 0.3 ? 1 : 0),
            history: [...a.history.slice(1), last],
          };
        }),
      );
      setStats((s) => ({
        volume: s.volume + Math.round(4_000 + Math.random() * 40_000),
        agents: s.agents + (Math.random() < 0.35 ? 1 : 0),
        paidSol: s.paidSol + (Math.random() < 0.5 ? 1 : 0),
        tools: s.tools,
      }));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      setFeed((f) => [randomFeed(AGENTS), ...f].slice(0, 40));
      t = setTimeout(tick, 3000 + Math.random() * 2000);
    };
    t = setTimeout(tick, 2000);
    return () => clearTimeout(t);
  }, []);

  const value = useMemo(() => ({ agents, feed, stats }), [agents, feed, stats]);
  return <LiveCtx.Provider value={value}>{children}</LiveCtx.Provider>;
}

export function useLive() {
  const v = useContext(LiveCtx);
  if (!v) throw new Error("useLive outside LiveProvider");
  return v;
}

/* ── Agent draft shared between /tools and /builder ─────────── */
interface Draft {
  tools: string[];
  toggleTool: (id: string) => boolean; // returns true if added
}
const DraftCtx = createContext<Draft>({ tools: [], toggleTool: () => false });

export function DraftProvider({ children }: { children: ReactNode }) {
  const [tools, setTools] = useState<string[]>(["swap.best_route", "risk.guard_limits", "sim.dry_run"]);
  const toggleTool = useCallback(
    (id: string) => {
      const has = tools.includes(id);
      setTools((t) => (has ? t.filter((x) => x !== id) : [...t, id]));
      return !has;
    },
    [tools],
  );
  const value = useMemo(() => ({ tools, toggleTool }), [tools, toggleTool]);
  return <DraftCtx.Provider value={value}>{children}</DraftCtx.Provider>;
}
export const useDraft = () => useContext(DraftCtx);
