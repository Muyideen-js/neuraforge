import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, BarChart3, CandlestickChart, Coins, Flame, Gift, Megaphone, Wallet, type LucideIcon } from "lucide-react";
import { TOOLKIT } from "../../data/content";
import { Reveal } from "../ui";

const ICONS: Record<string, LucideIcon> = { flame: Flame, chart: CandlestickChart, gift: Gift, megaphone: Megaphone, coins: Coins, wallet: Wallet, badge: BadgeCheck, bars: BarChart3 };

export function Toolkit() {
  return (
    <section className="relative py-20">
      <div className="aurora pointer-events-none absolute inset-0 opacity-70" />
      <div className="wrap relative">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Agent management tools</p>
            <h2 className="h-section mt-4">
              Your agent, <span className="text-primary">run from one page.</span>
            </h2>
            <p className="mt-3 text-[15px] text-ink/65">Every agent gets these the moment it launches.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/dashboard" className="btn-primary">
              Open agent management <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/launch" className="btn-ghost">
              Launch an agent
            </Link>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLKIT.map((t, i) => {
            const Icon = ICONS[t.icon] ?? Flame;
            return (
              <Reveal key={t.title} delay={(i % 4) * 0.05}>
                <div className="group flex h-full flex-col rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/90 p-5 transition hover:-translate-y-0.5 hover:border-primary/30">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-primary/40 bg-primary/10 text-primary shadow-[0_0_24px_-8px_rgb(var(--c-primary)/.7)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-5 text-[15px] font-bold">{t.title}</p>
                  <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-ink/75">{t.body}</p>
                  {t.bar ? (
                    <div className="mt-5 flex items-center gap-3">
                      <div className="h-1 flex-1 rounded-full bg-white/[0.08]">
                        <div className="h-full w-[6%] rounded-full bg-primary" />
                      </div>
                      <span className="font-mono text-[11px] text-primary">5% / day</span>
                    </div>
                  ) : (
                    <div className="mt-5 flex flex-wrap items-center gap-1.5">
                      {t.chips.map(([c, on]) => (c === "→" ? <span key={c} className="text-ink/60">→</span> : <span key={c} className={`chip ${on ? "chip-on" : ""}`}>{c}</span>))}
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
