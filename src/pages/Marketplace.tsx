import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Bot, DollarSign, Eye, Gavel, Layers, Plus, Search, Shield, Sparkles, Tag, Wallet } from "lucide-react";
import { useLive } from "../lib/live";
import { skillName } from "../data/catalog";
import { hashStr } from "../lib/random";
import { AgentAvatar, Reveal } from "../components/ui";
import { useWallet } from "../components/WalletModal";
import { useToast } from "../components/Toast";
import { DEMO_SOL_USD } from "../components/landing/Projects";

type Filter = "all" | "sale" | "bids" | "public";
type Sort = "newest" | "price-low" | "price-high" | "requests";

const HOW = [
  { icon: Search, title: "Browse & Discover", body: "Explore agents built by the community. Filter by skills, price or bid status. Every agent shows a live track record." },
  { icon: Gavel, title: "Bid or Buy Instantly", body: "Place a non-binding bid on any agent taking offers, or buy at the asking price. Every payment settles in SOL, on-chain." },
  { icon: Layers, title: "Full Ownership Transfer", body: "When a sale completes you get the agent's wallet, skills, configuration and chat history, ready in your dashboard." },
  { icon: DollarSign, title: "Earn From Your Agents", body: "List your own agents or accept bids. Set your price, and every agent you build can become a revenue stream." },
];

export default function Marketplace() {
  const { agents } = useLive();
  const openWallet = useWallet();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("newest");

  const listings = useMemo(
    () =>
      agents.map((a) => {
        const h = hashStr(a.id + "mkt");
        const sale = h % 3 === 0;
        return { a, sale, bids: !sale || h % 2 === 0, isPublic: h % 4 !== 0, price: Math.round((a.earnedSol * 2.4 + 8) * 10) / 10, requests: h % 9 };
      }),
    [agents],
  );
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    const l = listings.filter(
      (x) =>
        (filter === "all" || (filter === "sale" && x.sale) || (filter === "bids" && x.bids) || (filter === "public" && x.isPublic)) &&
        (!s || `${x.a.name} ${x.a.bio} ${x.a.skills.join(" ")}`.toLowerCase().includes(s)),
    );
    if (sort === "newest") l.sort((a, b) => a.a.launchedDaysAgo - b.a.launchedDaysAgo);
    if (sort === "price-low") l.sort((a, b) => a.price - b.price);
    if (sort === "price-high") l.sort((a, b) => b.price - a.price);
    if (sort === "requests") l.sort((a, b) => b.requests - a.requests);
    return l;
  }, [listings, filter, q, sort]);

  return (
    <div className="relative -mt-[66px] pt-[66px]">
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 h-[560px]" />
      <div className="wrap relative pt-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
              <Bot className="h-3.5 w-3.5" /> Agent marketplace
            </span>
            <h1 className="mt-4 font-display text-[40px] font-bold leading-[1.02] tracking-[-0.04em] sm:text-[48px]">
              Discover & Acquire
              <br />
              <span className="text-primary">Working Agents</span>
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-ink/75">Browse autonomous AI agents built by the community. Place bids, buy outright or list your own. Every agent comes with its wallet, skills and live track record.</p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/75">
              <span className="flex items-center gap-1.5">
                <Bot className="h-4 w-4 text-primary" /> <b className="text-ink">{listings.length}</b> agents listed
              </span>
              <span className="flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-primary" /> Full ownership transfer
              </span>
              <span className="flex items-center gap-1.5">
                <DollarSign className="h-4 w-4 text-primary" /> SOL payments on-chain
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={openWallet} className="flex items-center gap-2 rounded-[10px] border border-primary/40 bg-primary/15 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/25">
              <Plus className="h-4 w-4" /> Sell your agent
            </button>
            <Link to="/launch" className="btn-ghost !py-2.5">
              Deploy new <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-8 max-w-[760px] rounded-2xl border border-warn/30 bg-[#2a2010]/50 p-4">
          <div className="flex gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-warn/40 text-warn">
              <Wallet className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold">Connect your wallet before selling or enabling bids</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink/70">Before you list an agent, accept bids or sell outright, connect the Solana wallet that should receive the proceeds. Purchases are checked against that wallet.</p>
              <div className="mt-3 flex gap-2">
                <button onClick={openWallet} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-black">
                  Connect wallet
                </button>
                <Link to="/dashboard" className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold">
                  Open marketplace settings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-14 border-y border-white/[0.06] py-14">
        <div className="wrap">
          <p className="eyebrow">How the marketplace works</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {HOW.map((h, i) => (
              <Reveal key={h.title} delay={i * 0.05}>
                <div className="h-full rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/90 p-5">
                  <div className="flex items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                      <h.icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-[11px] text-ink/50">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <p className="mt-4 text-[15px] font-bold">{h.title}</p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink/65">{h.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className="wrap pt-12">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search agents to buy…" aria-label="Search agents to buy" className="input !py-3 !pl-10" />
          </label>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort" className="input !w-auto !py-3">
            <option value="newest">Newest</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="requests">Most requested</option>
          </select>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {([
            ["all", "All", Sparkles],
            ["sale", "For Sale", Tag],
            ["bids", "Accepting Bids", Gavel],
            ["public", "Public Only", Eye],
          ] as const).map(([k, l, I]) => (
            <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k} className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold ${filter === k ? "border-primary/50 bg-primary/10 text-primary" : "border-white/10 text-ink/70 hover:text-ink"}`}>
              <I className="h-3.5 w-3.5" /> {l}
            </button>
          ))}
        </div>
        <p className="mt-6 text-sm text-ink/60">{rows.length} agents available</p>
        <motion.div layout className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rows.map(({ a, sale, bids, price, requests }) => (
            <motion.div layout key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/90 p-5 transition hover:border-primary/30">
              <div className="flex items-start gap-3">
                <AgentAvatar id={a.id} name={a.name} size={42} rounded="rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{a.name}</p>
                  {requests > 0 && <p className="font-mono text-[11px] text-ink/55">↗ {requests} requests (30d)</p>}
                </div>
                <span className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${sale ? "border-primary/40 bg-primary/10 text-primary" : "border-warn/40 bg-warn/10 text-warn"}`}>{sale ? `${price} SOL` : bids ? "Accepting bids" : "Private"}</span>
              </div>
              <p className="mt-4 line-clamp-2 text-[13px] leading-relaxed text-ink/70">{a.bio}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {a.skills.map((s) => (
                  <span key={s} className="chip">
                    ✦ {skillName(s)}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex items-center justify-between pt-5">
                <p className="font-mono text-[11px] text-ink/55">
                  earns ~{(a.earnedSol / 30).toFixed(1)} SOL/day · ${Math.round((a.earnedSol / 30) * DEMO_SOL_USD)}
                </p>
                <div className="flex gap-2">
                  {bids && (
                    <button onClick={() => toast("Bids open when wallets connect at launch")} className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold hover:border-white/30">
                      Bid
                    </button>
                  )}
                  <Link to={`/agent/${a.id}`} className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-black">
                    <Eye className="h-3.5 w-3.5" /> View
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
        {rows.length === 0 && <p className="py-16 text-center text-ink/60">No agents match this filter.</p>}
      </div>
    </div>
  );
}
