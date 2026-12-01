import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { CONFIG } from "../config";

export interface TermLine {
  text: string;
  tone?: "ok" | "info" | "muted" | "warn" | "accent";
  delay?: number;
}

const TONE: Record<NonNullable<TermLine["tone"]>, string> = {
  ok: "text-primary",
  info: "text-ink/90",
  muted: "text-muted",
  warn: "text-warn",
  accent: "text-accent",
};

export const LAUNCH_SCRIPT: TermLine[] = [
  { text: `✔ Authenticated as @you (oauth)`, tone: "ok", delay: 500 },
  { text: "› Resolving agent manifest ./agent.forge.json", tone: "muted" },
  { text: "  model      Forge-Quant", tone: "info" },
  { text: "  skills     perps · risk guard · whale tracking", tone: "info" },
  { text: "  tools      12 attached (3 paid)", tone: "info" },
  { text: "› Creating non-custodial wallet…", tone: "muted", delay: 700 },
  { text: "✔ Wallet  7Hq4…Lm2X  (spend cap 25 SOL/day)", tone: "ok" },
  { text: "› Simulating first 50 actions (sim.dry_run)", tone: "muted", delay: 900 },
  { text: "✔ 50/50 passed · 0 policy violations", tone: "ok" },
  { text: "› Deploying to Solana mainnet-beta…", tone: "muted", delay: 900 },
  { text: "✔ Agent live  →  forge.sh/a/kestrel-7h", tone: "ok" },
  { text: `? Tokenize this agent now? (y/N) y`, tone: "accent", delay: 700 },
  { text: "✔ Token $KEST launched · creator fee 75% · burn 15%", tone: "ok", delay: 900 },
  { text: "Done in 4.2s. Your agent is trading.", tone: "warn" },
];

/** Fake terminal: types a command, then streams output lines. */
export function Terminal({ command = `npx ${CONFIG.cliName} launch`, lines = LAUNCH_SCRIPT, title = "zsh — forge", height = "h-[380px]", autoStart = true }: { command?: string; lines?: TermLine[]; title?: string; height?: string; autoStart?: boolean }) {
  const [typed, setTyped] = useState("");
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);
  const [visible, setVisible] = useState(!autoStart ? true : false);
  const box = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.3 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    setTyped("");
    setShown(0);
    let i = 0;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const typeNext = () => {
      if (cancelled) return;
      i++;
      setTyped(command.slice(0, i));
      if (i < command.length) timers.push(setTimeout(typeNext, 45 + Math.random() * 50));
      else {
        let acc = 400;
        lines.forEach((l, idx) => {
          acc += l.delay ?? 260;
          timers.push(setTimeout(() => !cancelled && setShown(idx + 1), acc));
        });
      }
    };
    timers.push(setTimeout(typeNext, 400));
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [visible, run, command, lines]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [shown]);

  const done = shown >= lines.length;
  return (
    <div ref={box} className="code overflow-hidden shadow-[0_30px_80px_-30px_rgb(0_245_160/0.35)]">
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
        <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
        <span className="h-3 w-3 rounded-full bg-[#28C840]" />
        <span className="ml-3 flex-1 truncate text-xs text-muted">{title}</span>
        {done && (
          <button onClick={() => setRun((r) => r + 1)} className="flex items-center gap-1 text-xs text-muted hover:text-primary" aria-label="Replay">
            <RotateCcw className="h-3.5 w-3.5" /> replay
          </button>
        )}
      </div>
      <div ref={scroller} className={`${height} no-scrollbar overflow-y-auto p-4 sm:p-5`}>
        <p className="break-all">
          <span className="text-primary">~/agents</span> <span className="text-accent">$</span> <span className="text-ink">{typed}</span>
          {shown === 0 && <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-blink bg-primary" />}
        </p>
        {lines.slice(0, shown).map((l, i) => (
          <p key={i} className={`whitespace-pre-wrap break-words ${TONE[l.tone ?? "info"]}`}>
            {l.text}
          </p>
        ))}
        {done && (
          <p className="mt-1">
            <span className="text-primary">~/agents</span> <span className="text-accent">$</span> <span className="inline-block h-4 w-2 translate-y-0.5 animate-blink bg-primary" />
          </p>
        )}
      </div>
    </div>
  );
}
