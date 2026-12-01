import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, Wallet, X } from "lucide-react";
import { CONFIG } from "../config";
import { CABlock } from "./CABlock";
import { Logo } from "./ui";
import { useWallet } from "./WalletModal";

const LINKS = [
  { to: "/agents", label: "Agents" },
  { to: "/builder", label: "Builder" },
  { to: "/tools", label: "Tools" },
  { to: "/arena", label: "Arena" },
  { to: "/developers", label: "Developers" },
];

export function Navbar() {
  const openWallet = useWallet();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hideBar, setHideBar] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const a = CONFIG.announcement;
  return (
    <>
      {a.text && !hideBar && (
        <div className="relative border-b border-primary/20 bg-primary/[0.07] px-10 py-2 text-center text-xs sm:text-sm">
          <span className="font-mono text-primary">●</span> <span className="text-ink/90">{a.text}</span>{" "}
          <Link to={a.href} className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
            {a.cta} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button onClick={() => setHideBar(true)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ink" aria-label="Dismiss">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <header className={`sticky top-0 z-50 transition-colors ${scrolled || open ? "border-b border-white/[0.06] bg-bg/80 backdrop-blur-xl" : "bg-transparent"}`}>
        <nav className="container-x flex h-16 items-center gap-6">
          <Link to="/" aria-label="Home" className="shrink-0">
            <Logo />
          </Link>
          <div className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-primary/10 text-primary" : "text-muted hover:text-ink"}`}
              >
                {l.label}
              </NavLink>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2.5">
            <div className="hidden md:block">
              <CABlock variant="pill" />
            </div>
            <button onClick={openWallet} className="btn-primary hidden !py-2 sm:inline-flex">
              <Wallet className="h-4 w-4" /> Connect Wallet
            </button>
            <button onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 text-ink hover:bg-white/5 lg:hidden" aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-white/[0.06] lg:hidden">
              <div className="container-x flex flex-col gap-1 py-4">
                {LINKS.map((l) => (
                  <NavLink key={l.to} to={l.to} className={({ isActive }) => `rounded-xl px-3 py-3 text-base font-medium ${isActive ? "bg-primary/10 text-primary" : "text-muted"}`}>
                    {l.label}
                  </NavLink>
                ))}
                <div className="mt-3 flex flex-col gap-3 border-t border-white/[0.06] pt-4">
                  <CABlock variant="pill" />
                  <button onClick={openWallet} className="btn-primary w-full">
                    <Wallet className="h-4 w-4" /> Connect Wallet
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
