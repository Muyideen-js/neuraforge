import { useEffect, useMemo, useRef, useState } from "react";
import { rng } from "../lib/random";

export interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }

const STEP: Record<string, number> = { "5m": 5, "1H": 60, "4H": 240, "1D": 1440 };

/** Seeded OHLCV series ending at `last`, one candle per timeframe step. */
export function makeCandles(seed: number, tf: string, last: number, n = 96): Candle[] {
  const r = rng(seed + STEP[tf]);
  const vol = tf === "5m" ? 0.012 : tf === "1H" ? 0.025 : tf === "4H" ? 0.045 : 0.08;
  const closes: number[] = [last];
  for (let i = 1; i < n; i++) closes.unshift(closes[0] / (1 + (r() - 0.49) * vol * 2));
  const now = Date.now();
  return closes.map((c, i) => {
    const o = i ? closes[i - 1] : c * (1 + (r() - 0.5) * vol);
    const hi = Math.max(o, c) * (1 + r() * vol * 0.6);
    const lo = Math.min(o, c) * (1 - r() * vol * 0.6);
    const spike = r() < 0.06 ? 4 + r() * 6 : 1;
    return { t: now - (n - 1 - i) * STEP[tf] * 60_000, o, h: hi, l: lo, c, v: (0.3 + r()) * spike };
  });
}

const fmtMc = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(3)}M` : `${(n / 1e3).toFixed(1)}K`);

export function CandleChart({ data, ticker }: { data: Candle[]; ticker: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(800);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const H = 400;
  const AX = 64;
  const plotW = Math.max(200, w - AX);
  const priceH = 300;
  const volTop = 318;
  const volH = H - volTop - 22;
  const { lo, hi, vmax } = useMemo(() => {
    let lo = Infinity, hi = -Infinity, vmax = 0;
    for (const d of data) {
      lo = Math.min(lo, d.l);
      hi = Math.max(hi, d.h);
      vmax = Math.max(vmax, d.v);
    }
    const pad = (hi - lo) * 0.08;
    return { lo: lo - pad, hi: hi + pad, vmax };
  }, [data]);
  const cw = plotW / data.length;
  const y = (p: number) => 10 + (1 - (p - lo) / (hi - lo)) * (priceH - 10);
  const ticks = Array.from({ length: 6 }, (_, i) => lo + ((hi - lo) * (i + 0.5)) / 6);
  const last = data[data.length - 1];
  const cur = hover !== null ? data[hover] : last;
  const timeTicks = [0.12, 0.3, 0.48, 0.66, 0.84].map((f) => Math.floor(f * (data.length - 1)));

  return (
    <div ref={box} className="relative w-full select-none">
      <div className="pointer-events-none absolute left-3 top-2 z-10 flex flex-wrap gap-x-3 font-mono text-[11px]">
        <span className="font-bold">{ticker}</span>
        <span>O <span className="text-ink/80">{fmtMc(cur.o)}</span></span>
        <span>H <span className="text-ink/80">{fmtMc(cur.h)}</span></span>
        <span>L <span className="text-ink/80">{fmtMc(cur.l)}</span></span>
        <span>C <span className={cur.c >= cur.o ? "text-primary" : "text-down"}>{fmtMc(cur.c)}</span></span>
      </div>
      <svg
        width={w}
        height={H}
        className="block"
        onMouseMove={(e) => {
          const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const i = Math.floor((e.clientX - rect.left) / cw);
          setHover(i >= 0 && i < data.length ? i : null);
        }}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1="0" x2={plotW} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.05)" />
            <text x={plotW + 8} y={y(t) + 4} fontSize="10" fill="#8a918a" fontFamily="JetBrains Mono, monospace">
              {fmtMc(t)}
            </text>
          </g>
        ))}
        {timeTicks.map((i) => (
          <g key={i}>
            <line x1={i * cw + cw / 2} x2={i * cw + cw / 2} y1="0" y2={H - 22} stroke="rgba(255,255,255,0.04)" />
            <text x={i * cw + cw / 2} y={H - 6} textAnchor="middle" fontSize="10" fill="#8a918a" fontFamily="JetBrains Mono, monospace">
              {new Date(data[i].t).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const up = d.c >= d.o;
          const x = i * cw;
          const col = up ? "#14F195" : "#F87171";
          const bw = Math.max(1.5, cw * 0.62);
          return (
            <g key={d.t}>
              <line x1={x + cw / 2} x2={x + cw / 2} y1={y(d.h)} y2={y(d.l)} stroke={col} strokeWidth="1" />
              <rect x={x + (cw - bw) / 2} y={y(Math.max(d.o, d.c))} width={bw} height={Math.max(1, Math.abs(y(d.o) - y(d.c)))} fill={col} />
              <rect x={x + (cw - bw) / 2} y={volTop + volH - (d.v / vmax) * volH} width={bw} height={(d.v / vmax) * volH} fill={col} opacity=".35" />
            </g>
          );
        })}
        <line x1="0" x2={plotW} y1={y(last.c)} y2={y(last.c)} stroke="#14F195" strokeDasharray="2 3" strokeOpacity=".8" />
        <rect x={plotW + 2} y={y(last.c) - 9} width={AX - 4} height="18" rx="3" fill="#14F195" />
        <text x={plotW + AX / 2} y={y(last.c) + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#000" fontFamily="JetBrains Mono, monospace">
          {fmtMc(last.c)}
        </text>
        {hover !== null && (
          <g pointerEvents="none">
            <line x1={hover * cw + cw / 2} x2={hover * cw + cw / 2} y1="0" y2={H - 22} stroke="rgba(255,255,255,.25)" strokeDasharray="3 3" />
            <line x1="0" x2={plotW} y1={y(data[hover].c)} y2={y(data[hover].c)} stroke="rgba(255,255,255,.25)" strokeDasharray="3 3" />
          </g>
        )}
      </svg>
    </div>
  );
}
