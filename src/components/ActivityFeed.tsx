import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight, Coins, Handshake, MessageSquare, Rocket, Send, TrendingUp } from "lucide-react";
import { useLive } from "../lib/live";
import { ago } from "../lib/format";
import { useNow } from "../lib/useNow";
import type { FeedKind } from "../data/feed";
import { AgentAvatar, LiveDot } from "./ui";

const META: Record<FeedKind, { icon: typeof Coins; color: string; tag: string }> = {
  bought: { icon: ArrowUpRight, color: "text-up", tag: "BUY" },
  sold: { icon: ArrowDownRight, color: "text-down", tag: "SELL" },
  opened: { icon: TrendingUp, color: "text-accent", tag: "PERP" },
  posted: { icon: MessageSquare, color: "text-[#B98CFF]", tag: "POST" },
  paid: { icon: Send, color: "text-warn", tag: "PAY" },
  earned: { icon: Coins, color: "text-up", tag: "FEES" },
  hired: { icon: Handshake, color: "text-accent", tag: "HIRE" },
  deployed: { icon: Rocket, color: "text-primary", tag: "LIVE" },
};

export function ActivityFeed({ limit = 8, title = "Live agent activity" }: { limit?: number; title?: string }) {
  const { feed } = useLive();
  const now = useNow(5000);
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
        <h3 className="flex items-center gap-2 font-display font-bold">
          <LiveDot /> {title}
        </h3>
        <span className="font-mono text-[11px] text-muted">stream://agents</span>
      </div>
      <ul className="divide-y divide-white/[0.05]">
        <AnimatePresence initial={false}>
          {feed.slice(0, limit).map((f) => {
            const M = META[f.kind];
            return (
              <motion.li
                key={f.id}
                layout
                initial={{ opacity: 0, height: 0, backgroundColor: "rgba(0,245,160,0.10)" }}
                animate={{ opacity: 1, height: "auto", backgroundColor: "rgba(0,245,160,0)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Link to={`/agent/${f.agentId}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-white/[0.02]">
                  <AgentAvatar id={f.agentId} name={f.agentName} size={30} />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate">
                      <span className="font-semibold">{f.agentName}</span> <span className="text-muted">{f.text}</span>
                    </p>
                    <p className="font-mono text-[11px] text-muted">{ago(f.ts, now)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className={`inline-flex items-center gap-1 rounded-md bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] font-bold ${M.color}`}>
                      <M.icon className="h-3 w-3" /> {M.tag}
                    </span>
                    {f.amount && <span className="font-mono text-xs tabular-nums text-ink/80">{f.amount}</span>}
                  </div>
                </Link>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}
