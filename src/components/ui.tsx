import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { CONFIG } from "../config";
import { agentHue } from "../data/agents";

/* ── Logo: a forge flame with a neural node at its core ─── */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7CFFC7" />
          <stop offset=".55" stopColor="#14F195" />
          <stop offset="1" stopColor="#0A9E62" />
        </linearGradient>
      </defs>
      <path d="M20 4c2 6 10 9.5 10 18.5A10 10 0 0 1 10 22.5c0-4.5 2.5-7.5 5-9.5.5 3 2 4.5 4 5C18 12.5 19 8 20 4z" fill={`url(#${id})`} />
      <circle cx="20" cy="25" r="3.6" fill="#0B0E0B" />
      <path d="M20 25 13 33M20 25l7 8" stroke="#0B0E0B" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <LogoMark className={size === "lg" ? "h-8 w-8" : "h-7 w-7"} />
      <span className={`font-display font-bold lowercase tracking-[-0.02em] ${size === "lg" ? "text-[20px]" : "text-[18px]"}`}>{CONFIG.brandName}</span>
    </span>
  );
}

/* ── Agent avatar: rounded tile with gradient art and initials ── */
export function AgentAvatar({ id, name, size = 36, rounded = "rounded-[10px]" }: { id: string; name: string; size?: number; rounded?: string }) {
  const { a, b } = agentHue(id);
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden ${rounded} ring-1 ring-white/10`}
      style={{ width: size, height: size, background: `radial-gradient(circle at 30% 25%, hsl(${a} 85% 62%), hsl(${b} 75% 28%) 75%)` }}
      aria-hidden
    >
      <span className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.18)_1px,transparent_1px)] [background-size:5px_5px] opacity-40" />
      <span className="relative font-display font-bold text-white drop-shadow" style={{ fontSize: size * 0.36 }}>
        {initials}
      </span>
    </span>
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
