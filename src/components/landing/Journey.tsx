import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { CONFIG } from "../../config";
import { STEPS } from "../../data/content";
import { base58 } from "../../data/agents";
import { Reveal } from "../ui";

const DURATION = 6000;

function Flow({ step }: { step: number }) {
  const feed = [
    ["14:32", "SOL", "JUP", "2.4 SOL", 12.8],
    ["14:28", "SOL", "BONK", "1.8 SOL", 6.4],
    ["14:15", "USDC", "SOL", "450 USDC", 3.2],
    ["13:58", "SOL", "WIF", "3.1 SOL", -1.2],
    ["13:42", "SOL", "RAY", "1.5 SOL", 9.1],
  ] as const;
  const payouts = useMemo(() => [0, 1, 2].map((i) => [`Apr ${5 + i}`, (7.9 + i * 0.07).toFixed(4), `${base58(90 + i, 6)}···${base58(190 + i, 5)}`]), []);
  if (step === 0)
    return (
      <div className="space-y-2.5">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/60">Agent config</p>
        {[
          ["Model", "Forge-Quant"],
          ["Skills", "perps · risk guard · whale tracking"],
          ["Tools", "12 attached"],
          ["Wallet", `${base58(7, 4)}…${base58(8, 4)} · cap 25 SOL/day`],
        ].map(([k, v], i) => (
          <motion.div key={k} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-4 py-3 font-mono text-[13px]">
            <span className="text-ink/60">{k}</span>
            <span>{v}</span>
          </motion.div>
        ))}
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="flex items-center gap-2 pt-1 font-mono text-xs text-primary">
          <Check className="h-4 w-4" /> Agent live in 41s
        </motion.p>
      </div>
    );
  if (step === 1)
    return (
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/60">Token launch</p>
        <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.03] p-5">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold">$KEST</span>
            <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">LIVE</span>
          </div>
          <div className="mt-4 h-2 rounded-full bg-white/[0.07]">
            <motion.div className="h-full rounded-full bg-primary" initial={{ width: "8%" }} animate={{ width: "64%" }} transition={{ duration: 3 }} />
          </div>
          <p className="mt-2 font-mono text-xs text-ink/60">bonding curve · 64%</p>
          <div className="mt-5 grid grid-cols-2 gap-3 font-mono text-sm">
            <div className="rounded-lg bg-black/40 p-3">
              <p className="text-[10px] text-ink/50">CREATOR FEES</p>
              <p className="mt-1 text-primary">{CONFIG.feeSplit[0]?.pct ?? 75}% to you</p>
            </div>
            <div className="rounded-lg bg-black/40 p-3">
              <p className="text-[10px] text-ink/50">BUYBACK</p>
              <p className="mt-1">{CONFIG.feeSplit[1]?.pct ?? 15}% ${CONFIG.ticker}</p>
            </div>
          </div>
        </div>
      </div>
    );
  if (step === 2)
    return (
      <div>
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
          <span className="text-ink/60">Live feed</span>
          <span className="flex items-center gap-1.5 text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Active
          </span>
        </div>
        <div className="mt-3 space-y-2">
          {feed.map(([t, a, b, size, pnl], i) => (
            <motion.div key={t} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="grid grid-cols-[3rem_1fr_auto_4rem] items-center gap-3 rounded-lg bg-white/[0.04] px-4 py-3 font-mono text-xs">
              <span className="text-ink/50">{t}</span>
              <span className="font-bold">
                {a} <span className="text-ink/50">→</span> {b}
              </span>
              <span className="text-ink/70">{size}</span>
              <span className={`text-right font-bold ${pnl >= 0 ? "text-primary" : "text-down"}`}>
                {pnl >= 0 ? "+" : ""}
                {pnl}%
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    );
  return (
    <div>
      <p className="text-center font-mono text-[11px] uppercase tracking-[0.3em] text-ink/60">Total earned</p>
      <p className="mt-3 text-center font-mono text-[52px] font-bold leading-none">83.044</p>
      <p className="mt-2 text-center font-mono text-sm tracking-[0.2em] text-primary">SOL</p>
      <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/60">Recent payouts</p>
      <div className="mt-3 space-y-2">
        {payouts.map(([d, v, tx]) => (
          <div key={tx} className="grid grid-cols-[3.5rem_1fr_auto] items-center rounded-lg bg-white/[0.04] px-4 py-3 font-mono text-xs">
            <span className="text-ink/60">{d}</span>
            <span className="text-center text-sm font-bold text-primary">{v}</span>
            <span className="text-ink/60">{tx}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Four-step story with auto-advancing tabs and an illustrative panel per step. */
export function Journey() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), DURATION);
    return () => clearTimeout(id);
  }, [step, paused]);
  return (
    <section className="relative py-24">
      <div className="aurora pointer-events-none absolute inset-0 opacity-60" />
      <div className="wrap relative">
        <Reveal>
          <h2 className="text-center font-display text-[34px] font-bold tracking-[-0.04em] sm:text-[48px]">From Agent to Autonomous Business</h2>
        </Reveal>
        <Reveal delay={0.05}>
          <div className="mt-12 rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-4 sm:p-10" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 sm:grid sm:grid-cols-4" role="tablist">
              {STEPS.map((s, i) => (
                <button key={s.title} role="tab" aria-selected={step === i} onClick={() => setStep(i)} className={`shrink-0 rounded-xl px-3 pb-0 pt-3 text-left transition ${step === i ? "bg-white/[0.05]" : "hover:bg-white/[0.02]"}`}>
                  <span className="flex items-center gap-3 px-1 text-sm font-semibold">
                    <span className={`font-mono text-[11px] ${step === i ? "text-primary" : "text-ink/60"}`}>{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </span>
                  <span className="mt-3 block h-0.5 overflow-hidden rounded-full bg-white/[0.07]">
                    {step === i && <motion.span key={`${step}-${paused}`} className="block h-full bg-primary" initial={{ width: paused ? "100%" : "0%" }} animate={{ width: "100%" }} transition={{ duration: paused ? 0 : DURATION / 1000, ease: "linear" }} />}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.15fr]">
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }} className="relative pt-4">
                  <span className="pointer-events-none absolute -top-4 left-0 font-mono text-[72px] font-bold leading-none text-white/[0.05]">{String(step + 1).padStart(2, "0")}</span>
                  <h3 className="relative text-2xl font-bold tracking-tight">{STEPS[step].title}</h3>
                  <p className="relative mt-3 max-w-sm text-[15px] leading-relaxed text-ink/85">{STEPS[step].body}</p>
                </motion.div>
              </AnimatePresence>
              <div className="rounded-xl border border-white/[0.08] bg-[#0f110f] p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/70">Illustrative product flow</p>
                <div className="mt-5 min-h-[300px]">
                  <AnimatePresence mode="wait">
                    <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                      <Flow step={step} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
