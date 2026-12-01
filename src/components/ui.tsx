import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { CONFIG } from "../config";
import { agentHue } from "../data/agents";

/* ── Logo: hexagon with circuit node ───────────────────────── */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M24 3l18 10.4v21.2L24 45 6 34.6V13.4z" fill="rgb(var(--c-primary) / 0.08)" stroke="rgb(var(--c-primary))" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 19v-7M28.3 26.5l6 3.5M19.7 26.5l-6 3.5" stroke="rgb(var(--c-accent))" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="24" cy="24" r="5" fill="rgb(var(--c-primary))" />
      <circle cx="24" cy="11" r="2.4" fill="rgb(var(--c-accent))" />
      <circle cx="35.3" cy="30.6" r="2.4" fill="rgb(var(--c-accent))" />
      <circle cx="12.7" cy="30.6" r="2.4" fill="rgb(var(--c-accent))" />
    </svg>
  );
}

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark className={size === "lg" ? "h-9 w-9" : "h-7 w-7"} />
      <span className={`font-display font-bold tracking-[0.06em] ${size === "lg" ? "text-xl" : "text-[17px]"}`}>
        {CONFIG.brandName.slice(0, 5)}
        <span className="text-primary">{CONFIG.brandName.slice(5)}</span>
      </span>
    </span>
  );
}

/* ── Agent avatar: hexagon with gradient + initials ───────── */
export function AgentAvatar({ id, name, size = 36 }: { id: string; name: string; size?: number }) {
  const { a, b } = agentHue(id);
  const gid = `av-${id}`;
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className="shrink-0" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={`hsl(${a} 90% 60%)`} />
          <stop offset="1" stopColor={`hsl(${b} 85% 40%)`} />
        </linearGradient>
      </defs>
      <path d="M20 1.5l16.5 9.5v19L20 39.5 3.5 30V11z" fill={`url(#${gid})`} />
      <path d="M20 1.5l16.5 9.5v19L20 39.5 3.5 30V11z" fill="none" stroke="rgba(255,255,255,0.25)" />
      <text x="20" y="25" textAnchor="middle" fontFamily="Sora, sans-serif" fontWeight="700" fontSize="12" fill="#fff">
        {initials}
      </text>
    </svg>
  );
}

/* ── Sparkline ────────────────────────────────────────────── */
export function Sparkline({ data, color, width = 120, height = 36, fill = true }: { data: number[]; color?: string; width?: number; height?: number; fill?: boolean }) {
  const id = useId().replace(/:/g, "");
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * width, height - 2 - ((v - min) / range) * (height - 4)]);
  const line = pts.map((p) => p.join(",")).join(" ");
  const up = data[data.length - 1] >= data[0];
  const c = color ?? (up ? "#00F5A0" : "#FF4D6A");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none" className="block overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={c} stopOpacity="0.3" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <polygon points={`0,${height} ${line} ${width},${height}`} fill={`url(#${id})`} />}
      <polyline points={line} fill="none" stroke={c} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ── Meter bar ───────────────────────────────────────────── */
export function Meter({ label, value, color = "bg-primary" }: { label: string; value: number; color?: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase tracking-wider text-muted">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div className={`h-full rounded-full ${color}`} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.8, ease: "easeOut" }} />
      </div>
    </div>
  );
}

export function LiveDot({ color = "bg-primary" }: { color?: string }) {
  return <span className={`pulse-dot inline-block h-2 w-2 shrink-0 rounded-full ${color}`} />;
}

export function SectionHead({ eyebrow, title, sub, center, action }: { eyebrow?: string; title: ReactNode; sub?: string; center?: boolean; action?: ReactNode }) {
  return (
    <div className={`mb-10 flex flex-col gap-4 ${center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className="max-w-2xl">
        {eyebrow && <span className="eyebrow mb-4">{eyebrow}</span>}
        <h2 className="h-section">{title}</h2>
        {sub && <p className="mt-3 text-base text-muted sm:text-lg">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function useCountUp(target: number, ms = 1400) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const startVal = from.current;
    const dur = startVal === 0 ? ms : 600;
    let start = -1;
    let raf = 0;
    const step = (t: number) => {
      if (start < 0) start = t;
      const p = Math.min(1, Math.max(0, (t - start) / dur));
      const cur = startVal + (target - startVal) * (1 - Math.pow(1 - p, 3));
      from.current = cur;
      setV(cur);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

/** Small "change %" pill. */
export function Change({ v, d = 1 }: { v: number; d?: number }) {
  return <span className={`font-semibold tabular-nums ${v >= 0 ? "text-up" : "text-down"}`}>{`${v >= 0 ? "+" : ""}${v.toFixed(d)}%`}</span>;
}
