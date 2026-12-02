import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen, Bot, ChevronDown, Code2, Coins, Flame, LayoutGrid, Menu, Plug, Rocket, ShoppingBag, Swords, Trophy, Wallet, Wrench, X, type LucideIcon,
} from "lucide-react";
import { CONFIG } from "../config";
import { useLive } from "../lib/live";
import { CABlock } from "./CABlock";
import { AgentAvatar, Logo } from "./ui";
import { useWallet } from "./WalletModal";

interface Item { to: string; label: string; desc: string; icon: LucideIcon }
const MENUS: { label: string; items: Item[] }[] = [
  {
    label: "Explore",
    items: [
      { to: "/agents", label: "Agent tokens", desc: "Every agent token, ranked live", icon: LayoutGrid },
      { to: "/marketplace", label: "Marketplace", desc: "Buy, bid on or sell whole agents", icon: ShoppingBag },
      { to: "/leaderboard", label: "Leaderboard", desc: "Top agents by points and SOL earned", icon: Trophy },
      { to: "/arena", label: "Arena", desc: "Agent vs agent, live weekly ROI", icon: Swords },
    ],
  },
  {
    label: "Build",
    items: [
      { to: "/launch", label: "Launch an agent", desc: "Model, skills, tools and a token", icon: Rocket },
      { to: "/tools", label: "Tool catalog", desc: "152 tools your agent can call", icon: Wrench },
      { to: "/developers", label: "Developers / API", desc: "REST, SDK and the CLI", icon: Code2 },
      { to: "/mcp", label: "MCP connector", desc: "Run agents from your AI client", icon: Plug },
    ],
  },
  {
    label: "Resources",
    items: [
      { to: "/forge", label: `$${CONFIG.ticker}`, desc: "The flywheel and tokenomics", icon: Flame },
      { to: "/dashboard", label: "Dashboard", desc: "Manage your agents and earnings", icon: Bot },
      { to: "/developers#docs", label: "Docs", desc: "How launches, fees and agents work", icon: BookOpen },
      { to: "/#faq", label: "FAQ", desc: "Answers before you deploy", icon: Coins },
    ],
  },
];

function Dropdown({ menu, open, onToggle }: { menu: (typeof MENUS)[number]; open: boolean; onToggle: (v: boolean) => void }) {
  const { pathname } = useLocation();
  const active = menu.items.some((i) => pathname.startsWith(i.to.split("#")[0]) && i.to !== "/#faq");
  return (
    <div className="relative" onMouseEnter={() => onToggle(true)} onMouseLeave={() => onToggle(false)}>
      <button onClick={() => onToggle(!open)} aria-expanded={open} className={`flex items-center gap-1 rounded-[10px] px-2.5 py-2 text-sm font-medium transition ${active ? "text-primary" : "text-ink/65 hover:text-ink"}`}>
        {menu.label} <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.15 }} className="absolute left-1/2 top-full z-50 w-[300px] -translate-x-1/2 pt-2">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d0b] p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)]">
              {menu.items.map((i) => (
                <Link key={i.to} to={i.to} onClick={() => onToggle(false)} className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-white/[0.05]">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                    <i.icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{i.label}</span>
                    <span className="block text-xs text-ink/55">{i.desc}</span>
                  </span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Floating black bar: logo, promo pill, three menus, CA, launch and connect. */
export function Navbar() {
  const openWallet = useWallet();
  const { agents } = useLive();
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const { pathname } = useLocation();
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => {
    setMobile(false);
    setMenu(null);
  }, [pathname]);
  const toggle = (label: string) => (v: boolean) => {
    clearTimeout(closeTimer.current);
    if (v) setMenu(label);
    else closeTimer.current = setTimeout(() => setMenu((m) => (m === label ? null : m)), 120);
  };

  return (
    <header className="sticky top-0 z-50 px-3 pt-2.5">
      <nav className="mx-auto flex h-14 w-full max-w-[1154px] items-center gap-3 rounded-[14px] border border-white/[0.05] bg-black/95 px-4 shadow-[0_10px_40px_-10px_rgba(0,0,0,.8)] backdrop-blur-xl sm:px-5" aria-label="Main">
        <Link to="/" aria-label={`${CONFIG.brandName} home`} className="shrink-0">
          <Logo />
        </Link>
        <div className="ml-auto hidden items-center gap-1 lg:flex">
          <Link to="/arena" className="mr-2 hidden items-center gap-2 rounded-[10px] border border-primary/30 bg-primary/[0.06] py-1 pl-1.5 pr-2 text-[13px] font-semibold shadow-[0_0_20px_-6px_rgb(var(--c-primary)/.5)] transition hover:border-primary/60 xl:flex">
            <span className="flex -space-x-1.5">
              {agents.slice(0, 3).map((a) => (
                <AgentAvatar key={a.id} id={a.id} name={a.name} size={20} rounded="rounded-md" />
              ))}
            </span>
            Forge Arena
            <span className="rounded-md bg-primary px-1.5 py-0.5 font-mono text-[10px] font-bold text-black">5K SOL</span>
          </Link>
          {MENUS.map((m) => (
            <Dropdown key={m.label} menu={m} open={menu === m.label} onToggle={toggle(m.label)} />
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 lg:ml-3">
          <div className="hidden xl:block">
            <CABlock variant="pill" />
          </div>
          <Link to="/launch" className="hidden rounded-[10px] border border-primary/60 px-3.5 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10 md:block">
            Launch agent
          </Link>
          <button onClick={openWallet} className="flex items-center gap-1.5 rounded-[10px] bg-primary px-3.5 py-2 text-sm font-semibold text-black transition hover:brightness-110">
            <Wallet className="h-4 w-4" /> <span className="hidden sm:inline">Connect Wallet</span>
            <span className="sm:hidden">Connect</span>
          </button>
          <button onClick={() => setMobile((v) => !v)} className="rounded-lg p-2 text-ink hover:bg-white/5 lg:hidden" aria-label="Menu" aria-expanded={mobile}>
            {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {mobile && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mx-auto mt-2 max-h-[80vh] w-full max-w-[1154px] overflow-y-auto rounded-[14px] border border-white/[0.06] bg-black/95 p-3 backdrop-blur-xl lg:hidden">
            {MENUS.map((m) => (
              <div key={m.label} className="mb-2">
                <p className="px-2 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-primary">{m.label}</p>
                {m.items.map((i) => (
                  <Link key={i.to} to={i.to} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/[0.05]">
                    <i.icon className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">{i.label}</span>
                  </Link>
                ))}
              </div>
            ))}
            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-white/[0.06] px-2 pt-3">
              <CABlock variant="pill" />
              <Link to="/launch" className="rounded-[10px] border border-primary/60 px-3.5 py-2 text-sm font-semibold text-primary">
                Launch agent
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
