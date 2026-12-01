import { motion } from "framer-motion";
import { Bot, Building2, Coins, Flame, UserRound } from "lucide-react";
import { CONFIG } from "../config";
import { Reveal, SectionHead } from "./ui";

/** Animated revenue loop: agents earn → creators / burn / treasury → more agents. */
export function Flywheel() {
  const [creators, burn, treasury] = CONFIG.feeSplit;
  const R = 150;
  const cx = 200;
  const cy = 200;
  const nodes = [
    { icon: Bot, label: "Agents earn fees", sub: "every trade, every payment", angle: -90, color: "rgb(var(--c-primary))" },
    { icon: UserRound, label: `${creators?.pct ?? 75}% to creators`, sub: "paid in SOL", angle: -18, color: "rgb(var(--c-accent))" },
    { icon: Flame, label: `${burn?.pct ?? 15}% buyback & burn`, sub: `$${CONFIG.ticker} supply shrinks`, angle: 54, color: "#FF7A45" },
    { icon: Building2, label: `${treasury?.pct ?? 10}% treasury`, sub: "new tools & models", angle: 126, color: "#B98CFF" },
    { icon: Coins, label: "More agents", sub: "better tools attract builders", angle: 198, color: "#FFB547" },
  ];
  const pos = (deg: number) => {
    const r = (deg * Math.PI) / 180;
    return { x: cx + R * Math.cos(r), y: cy + R * Math.sin(r) };
  };

  return (
    <section id="flywheel" className="container-x scroll-mt-24 py-24">
      <SectionHead
        eyebrow="Revenue flywheel"
        title={
          <>
            Every agent feeds <span className="text-gradient">${CONFIG.ticker}</span>
          </>
        }
        sub="Agent activity generates fees. Creators get paid, the token gets burned, and the treasury builds better tools that attract more agents."
        center
      />
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <Reveal className="relative mx-auto aspect-square w-full max-w-[460px]">
          <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="rgb(var(--c-primary))" />
                <stop offset="1" stopColor="rgb(var(--c-accent))" />
              </linearGradient>
            </defs>
            <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="18" />
            <circle cx={cx} cy={cy} r={R} fill="none" stroke="url(#ring)" strokeWidth="2" className="flow-line" opacity="0.9" />
            {[0, 1, 2].map((i) => (
              <circle key={i} r="5" fill="rgb(var(--c-primary))" style={{ filter: "drop-shadow(0 0 6px rgb(0 245 160))" }}>
                <animateMotion dur="6s" begin={`${i * 2}s`} repeatCount="indefinite" path={`M ${cx} ${cy - R} A ${R} ${R} 0 1 1 ${cx - 0.01} ${cy - R}`} />
              </circle>
            ))}
            <circle cx={cx} cy={cy} r="62" fill="rgb(var(--c-surface))" stroke="rgba(0,245,160,0.3)" />
            <text x={cx} y={cy - 4} textAnchor="middle" fontFamily="Sora" fontWeight="700" fontSize="22" fill="rgb(var(--c-primary))">
              ${CONFIG.ticker}
            </text>
            <text x={cx} y={cy + 18} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="10" fill="rgb(var(--c-muted))">
              FLYWHEEL
            </text>
          </svg>
          {nodes.map((n, i) => {
            const p = pos(n.angle);
            return (
              <motion.div
                key={n.label}
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.12, type: "spring" }}
                className="absolute grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-white/10 bg-surface sm:h-14 sm:w-14"
                style={{ left: `${(p.x / 400) * 100}%`, top: `${(p.y / 400) * 100}%`, boxShadow: `0 0 24px -6px ${n.color}` }}
              >
                <n.icon className="h-5 w-5 sm:h-6 sm:w-6" style={{ color: n.color }} />
              </motion.div>
            );
          })}
        </Reveal>
        <div className="space-y-3">
          {nodes.map((n, i) => (
            <Reveal key={n.label} delay={i * 0.06}>
              <div className="card flex items-center gap-4 p-4">
                <span className="font-mono text-xs text-muted">0{i + 1}</span>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.04]">
                  <n.icon className="h-5 w-5" style={{ color: n.color }} />
                </span>
                <div>
                  <p className="font-display font-bold">{n.label}</p>
                  <p className="text-sm text-muted">{n.sub}</p>
                </div>
              </div>
            </Reveal>
          ))}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {["Bought back", "Burned", "Treasury"].map((l) => (
              <div key={l} className="rounded-xl border border-dashed border-white/10 p-3 text-center">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted">{l}</p>
                <p className="mt-1 text-sm font-semibold text-primary">Tracks at launch</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
