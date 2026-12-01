import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Check,
  CircleDot,
  Coins,
  Copy,
  Dices,
  Flame,
  FlaskConical,
  Gauge,
  Hammer,
  Layers,
  Rocket,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { CONFIG } from "../config";
import { MODELS, SKILLS, TOOLS, type SkillGroup } from "../data/catalog";
import { base58 } from "../data/agents";
import { hashStr, walk } from "../lib/random";
import { truncateAddr } from "../lib/format";
import { useDraft } from "../lib/live";
import { AgentAvatar, LiveDot, Meter } from "../components/ui";
import { Terminal, type TermLine } from "../components/Terminal";
import { useWallet } from "../components/WalletModal";
import { useToast } from "../components/Toast";

const STEP_META = [
  { title: "Model", icon: Brain },
  { title: "Skills", icon: Layers },
  { title: "Strategy", icon: SlidersHorizontal },
  { title: "Preview", icon: Rocket },
];
const GROUPS: SkillGroup[] = ["Trading", "Finance", "Intel", "Social"];
const PAIRS = ["SOL", "BTC", "ETH", "JUP", "WIF", "BONK", "JTO", "PYTH", "RAY"];
const SCHEDULES = ["24/7", "Every 15 min", "Hourly", "Daily close"];
const PREFIX = ["Apex", "Nyx", "Cobalt", "Vanta", "Ember", "Halcyon", "Quartz", "Sable", "Zephyr", "Onyx", "Lumen", "Rook", "Cinder", "Iris", "Atlas", "Kestrel"];
const SUFFIX = ["Quant", "Arbiter", "Sentinel", "Scout", "Herald", "Engine", "Runner", "Oracle", "Pilot", "Warden", "Hunter", "Smith"];

const riskLabel = (r: number) => (r < 25 ? "Conservative" : r < 55 ? "Balanced" : r < 80 ? "Aggressive" : "Full degen");

function genName(seed: number) {
  return `${PREFIX[seed % PREFIX.length]} ${SUFFIX[Math.floor(seed / 7) % SUFFIX.length]}`;
}

export default function Builder() {
  const openWallet = useWallet();
  const toast = useToast();
  const { tools, toggleTool } = useDraft();

  const [step, setStep] = useState(0);
  const [modelId, setModelId] = useState("quant");
  const [skills, setSkills] = useState<string[]>(["perps", "risk", "whales"]);
  const [risk, setRisk] = useState(45);
  const [budget, setBudget] = useState("10");
  const [pairs, setPairs] = useState<string[]>(["SOL", "BTC"]);
  const [schedule, setSchedule] = useState("24/7");
  const [guards, setGuards] = useState({ rug: true, sim: true, cosign: false });
  const [nameSeed, setNameSeed] = useState(37);
  const [tokenize, setTokenize] = useState(false);
  const [dryRun, setDryRun] = useState(0);
  const [dir, setDir] = useState(1);

  const model = MODELS.find((m) => m.id === modelId)!;
  const name = genName(nameSeed);
  const ticker = name.split(" ")[0].slice(0, 4).toUpperCase();
  const agentId = `${name}-${modelId}`;
  const wallet = useMemo(() => base58(hashStr(agentId)), [agentId]);
  const bud = Math.max(0, Number(budget) || 0);
  const leverage = Math.max(1, Math.round(1 + (risk / 100) * 9));
  const stop = (2 + (risk / 100) * 18).toFixed(1);
  const costDay = (0.02 + model.cost / 100 * 0.25 + skills.length * 0.01 + tools.length * 0.004).toFixed(3);

  const projection = useMemo(() => {
    const seed = hashStr(`${agentId}-${risk}-${skills.join()}`);
    const expected = bud * model.edge * (0.03 + (risk / 100) * 0.32) * (1 + skills.length * 0.03);
    const vol = Math.max(0.01, bud * (0.008 + (risk / 100) * 0.05));
    const pts = walk(seed, 31, 0, expected, vol);
    let peak = 0;
    let dd = 0;
    pts.forEach((p) => {
      peak = Math.max(peak, p);
      dd = Math.max(dd, peak - p);
    });
    return { data: pts.map((v, d) => ({ d, v: +v.toFixed(3) })), end: expected, dd };
  }, [agentId, risk, skills, bud, model.edge]);

  const canNext = step !== 1 || skills.length > 0;
  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const dryLines: TermLine[] = [
    { text: `› Loading ${model.name} with ${skills.length} skills, ${tools.length} tools`, tone: "muted" },
    { text: `› Strategy: ${riskLabel(risk).toLowerCase()} · max ${leverage}x · stop ${stop}% · ${schedule}`, tone: "info" },
    { text: `› Pairs: ${pairs.join(", ") || "none"} · budget ${bud} SOL`, tone: "info" },
    { text: `› Simulating 50 actions against the last 7 days…`, tone: "muted", delay: 900 },
    { text: `✔ 50/50 passed · ${guards.rug ? "rug checks on" : "rug checks OFF"} · ${guards.sim ? "dry-run on" : "dry-run off"}`, tone: guards.rug ? "ok" : "warn" },
    { text: `✔ Projected 30d: ${projection.end >= 0 ? "+" : ""}${projection.end.toFixed(2)} SOL · max drawdown ${projection.dd.toFixed(2)} SOL`, tone: "ok", delay: 600 },
    { text: `Ready. Connect a wallet to deploy ${name}.`, tone: "warn" },
  ];

  const copyWallet = async () => {
    try {
      await navigator.clipboard.writeText(wallet);
    } catch {
      /* ignore */
    }
    toast("Wallet address copied");
  };

  return (
    <div className="container-x pt-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="eyebrow">
            <Hammer className="h-3.5 w-3.5" /> Agent builder
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">Forge an agent</h1>
          <p className="mt-2 max-w-xl text-muted">Four steps. No code. Fully interactive without a wallet. You only connect one to deploy.</p>
        </div>
        <span className="chip self-start font-mono md:self-auto">
          <FlaskConical className="h-3.5 w-3.5 text-primary" /> sandbox mode
        </span>
      </div>

      {/* Stepper */}
      <div className="card mt-8 p-2">
        <div className="grid grid-cols-4 gap-1">
          {STEP_META.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <button
                key={s.title}
                onClick={() => (i <= step || skills.length > 0 ? go(i) : null)}
                className={`relative flex items-center justify-center gap-2 overflow-hidden rounded-xl px-2 py-3 text-sm font-semibold transition ${
                  active ? "text-bg" : done ? "text-primary" : "text-muted hover:text-ink"
                }`}
              >
                {active && <motion.span layoutId="step-bg" className="absolute inset-0 rounded-xl bg-primary" transition={{ type: "spring", damping: 28, stiffness: 320 }} />}
                <span className="relative grid h-6 w-6 place-items-center rounded-full border border-current font-mono text-[11px]">
                  {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="relative hidden sm:inline">{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Step content */}
        <div className="min-w-0">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -30 }}
              transition={{ duration: 0.28 }}
            >
              {step === 0 && (
                <div>
                  <StepTitle n={1} title="Choose a model" sub="The brain. Faster models react quicker; smarter ones plan better and cost more per call." />
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {MODELS.map((m) => {
                      const sel = m.id === modelId;
                      return (
                        <button
                          key={m.id}
                          onClick={() => setModelId(m.id)}
                          className={`card relative p-5 text-left transition ${sel ? "glow !border-primary/60" : "hover:border-white/20"}`}
                        >
                          {sel && (
                            <span className="absolute right-4 top-4 grid h-6 w-6 place-items-center rounded-full bg-primary text-bg">
                              <Check className="h-4 w-4" />
                            </span>
                          )}
                          <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: `${m.color}1F`, color: m.color }}>
                            <Brain className="h-5 w-5" />
                          </span>
                          <p className="mt-3 font-display text-lg font-bold">{m.name}</p>
                          <p className="mt-1 min-h-[2.5rem] text-sm text-muted">{m.blurb}</p>
                          <div className="mt-4 space-y-2.5">
                            <Meter label="Speed" value={m.speed} />
                            <Meter label="Cost" value={m.cost} color="bg-warn" />
                            <Meter label="IQ" value={m.iq} color="bg-accent" />
                          </div>
                          <p className="mt-4 font-mono text-[11px] text-muted">{m.price}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <StepTitle n={2} title="Pick skills" sub="What your agent knows how to do. Stack as many as you want; each one adds tools and behaviors." />
                  <div className="space-y-5">
                    {GROUPS.map((g) => (
                      <div key={g} className="card p-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{g}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {SKILLS.filter((s) => s.group === g).map((s) => {
                            const on = skills.includes(s.id);
                            return (
                              <motion.button
                                key={s.id}
                                whileTap={{ scale: 0.94 }}
                                onClick={() => setSkills((x) => toggle(x, s.id))}
                                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                                  on ? "border-primary/60 bg-primary/15 text-primary" : "border-white/10 text-muted hover:border-white/25 hover:text-ink"
                                }`}
                              >
                                {on ? <Check className="h-3.5 w-3.5" /> : <span className="text-xs">+</span>} {s.name}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                    <div className="card p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Attached tools · {tools.length}</p>
                        <Link to="/tools" className="text-xs font-semibold text-primary hover:underline">
                          Browse 48 tools →
                        </Link>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {tools.map((t) => (
                          <span key={t} className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-1.5 font-mono text-xs">
                            {t}
                            <button onClick={() => toggleTool(t)} aria-label={`Remove ${t}`} className="text-muted hover:text-down">
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                        {TOOLS.filter((t) => !tools.includes(t.id))
                          .slice(0, 4)
                          .map((t) => (
                            <button key={t.id} onClick={() => toggleTool(t.id)} className="rounded-lg border border-dashed border-white/15 px-2.5 py-1.5 font-mono text-xs text-muted hover:border-primary/40 hover:text-primary">
                              + {t.id}
                            </button>
                          ))}
                      </div>
                    </div>
                    {skills.length === 0 && <p className="text-sm text-warn">Pick at least one skill to continue.</p>}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <StepTitle n={3} title="Set the strategy" sub="Guardrails first. The agent can never exceed these limits, whatever the model decides." />
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="card p-5 md:col-span-2">
                      <div className="flex items-center justify-between">
                        <p className="flex items-center gap-2 font-semibold">
                          <Gauge className="h-4 w-4 text-primary" /> Risk appetite
                        </p>
                        <span className={`font-mono text-sm font-bold ${risk >= 80 ? "text-down" : risk >= 55 ? "text-warn" : "text-primary"}`}>
                          {risk} · {riskLabel(risk)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={risk}
                        onChange={(e) => setRisk(+e.target.value)}
                        className="range mt-5 w-full"
                        style={{ background: `linear-gradient(90deg, rgb(var(--c-primary)) ${risk}%, rgba(255,255,255,0.08) ${risk}%)` }}
                        aria-label="Risk"
                      />
                      <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-xs">
                        <div className="rounded-lg bg-white/[0.03] p-2.5">
                          <p className="text-muted">MAX LEVERAGE</p>
                          <p className="mt-0.5 text-sm font-bold">{leverage}x</p>
                        </div>
                        <div className="rounded-lg bg-white/[0.03] p-2.5">
                          <p className="text-muted">STOP LOSS</p>
                          <p className="mt-0.5 text-sm font-bold">{stop}%</p>
                        </div>
                        <div className="rounded-lg bg-white/[0.03] p-2.5">
                          <p className="text-muted">POSITION CAP</p>
                          <p className="mt-0.5 text-sm font-bold">{Math.round(10 + risk * 0.4)}%</p>
                        </div>
                      </div>
                    </div>
                    <div className="card p-5">
                      <label htmlFor="budget" className="flex items-center gap-2 font-semibold">
                        <Coins className="h-4 w-4 text-primary" /> Budget
                      </label>
                      <div className="relative mt-3">
                        <input id="budget" type="number" min={0} value={budget} onChange={(e) => setBudget(e.target.value)} className="input !py-3 !pr-14 font-display text-lg font-bold" />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-muted">SOL</span>
                      </div>
                      <div className="mt-2 grid grid-cols-4 gap-1.5">
                        {[1, 5, 25, 100].map((v) => (
                          <button key={v} onClick={() => setBudget(String(v))} className="rounded-lg bg-white/[0.04] py-1.5 font-mono text-xs text-muted hover:bg-white/[0.08] hover:text-ink">
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="card p-5">
                      <p className="flex items-center gap-2 font-semibold">
                        <CircleDot className="h-4 w-4 text-primary" /> Schedule
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {SCHEDULES.map((s) => (
                          <button
                            key={s}
                            onClick={() => setSchedule(s)}
                            className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${schedule === s ? "border-primary/60 bg-primary/15 text-primary" : "border-white/10 text-muted hover:text-ink"}`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="card p-5 md:col-span-2">
                      <p className="font-semibold">Trading pairs</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {PAIRS.map((p) => {
                          const on = pairs.includes(p);
                          return (
                            <button
                              key={p}
                              onClick={() => setPairs((x) => toggle(x, p))}
                              className={`rounded-xl border px-3.5 py-2 font-mono text-sm font-semibold transition ${on ? "border-accent/60 bg-accent/15 text-accent" : "border-white/10 text-muted hover:text-ink"}`}
                            >
                              {p}/USDC
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="card space-y-3 p-5 md:col-span-2">
                      <p className="flex items-center gap-2 font-semibold">
                        <ShieldCheck className="h-4 w-4 text-primary" /> Safety guards
                      </p>
                      {(
                        [
                          ["rug", "Rug & honeypot check before every buy"],
                          ["sim", "Simulate every transaction before signing"],
                          ["cosign", "Require my signature for moves over 5 SOL"],
                        ] as const
                      ).map(([k, label]) => (
                        <button key={k} onClick={() => setGuards((g) => ({ ...g, [k]: !g[k] }))} className="flex w-full items-center justify-between gap-3 rounded-xl bg-white/[0.03] px-4 py-3 text-left text-sm">
                          <span>{label}</span>
                          <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${guards[k] ? "bg-primary" : "bg-white/10"}`}>
                            <motion.span layout className={`absolute top-1 h-4 w-4 rounded-full bg-white ${guards[k] ? "right-1" : "left-1"}`} />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <StepTitle n={4} title="Preview & deploy" sub="Your agent, assembled. Reroll the name, run a dry run, then deploy or tokenize." />
                  <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", damping: 20 }} className="card glow relative overflow-hidden">
                    <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
                    <motion.div className="pointer-events-none absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-primary/10 to-transparent" animate={{ y: ["-100%", "600%"] }} transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }} />
                    <div className="relative p-5 sm:p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <motion.div key={name} initial={{ rotate: -20, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring" }}>
                          <AgentAvatar id={agentId} name={name} size={72} />
                        </motion.div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <AnimatePresence mode="wait">
                              <motion.h3 key={name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="font-display text-2xl font-bold sm:text-3xl">
                                {name}
                              </motion.h3>
                            </AnimatePresence>
                            <button onClick={() => setNameSeed((s) => s + 13 + Math.floor(Math.random() * 40))} className="btn-ghost !px-2.5 !py-1.5 text-xs" aria-label="Generate new name">
                              <Dices className="h-3.5 w-3.5" /> Reroll
                            </button>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded-md px-2 py-0.5 font-mono" style={{ background: `${model.color}1F`, color: model.color }}>
                              {model.name}
                            </span>
                            <button onClick={copyWallet} className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.05] px-2 py-0.5 font-mono hover:text-primary">
                              <Wallet className="h-3 w-3" /> {truncateAddr(wallet)} <Copy className="h-3 w-3" />
                            </button>
                            <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2 py-0.5 font-mono font-bold text-primary">
                              <LiveDot /> READY TO DEPLOY
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {skills.map((s) => (
                          <span key={s} className="rounded-lg border border-accent/30 bg-accent/10 px-2 py-1 text-xs font-semibold text-accent">
                            {SKILLS.find((x) => x.id === s)?.name}
                          </span>
                        ))}
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-4">
                        {[
                          ["PROJECTED 30D", `${projection.end >= 0 ? "+" : ""}${projection.end.toFixed(2)} SOL`, projection.end >= 0 ? "text-up" : "text-down"],
                          ["MAX DRAWDOWN", `-${projection.dd.toFixed(2)} SOL`, "text-down"],
                          ["RUN COST", `${costDay} SOL/day`, "text-ink"],
                          ["RISK", riskLabel(risk), "text-ink"],
                        ].map(([l, v, c]) => (
                          <div key={l} className="rounded-lg bg-white/[0.03] p-2.5">
                            <p className="text-muted">{l}</p>
                            <p className={`mt-0.5 text-sm font-bold ${c}`}>{v}</p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={projection.data} margin={{ top: 5, right: 5, left: -22, bottom: 0 }}>
                            <defs>
                              <linearGradient id="pj" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={CONFIG.colors.primary} stopOpacity={0.4} />
                                <stop offset="100%" stopColor={CONFIG.colors.primary} stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                            <XAxis dataKey="d" tickFormatter={(d: number) => `D${d}`} tick={{ fill: CONFIG.colors.muted, fontSize: 10 }} axisLine={false} tickLine={false} interval={5} />
                            <YAxis tick={{ fill: CONFIG.colors.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
                            <ReferenceLine y={0} stroke="rgba(255,255,255,0.15)" />
                            <Tooltip
                              contentStyle={{ background: CONFIG.colors.surface, border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                              labelFormatter={(d: number) => `Day ${d}`}
                              formatter={(v: number) => [`${v.toFixed(3)} SOL`, "Projected PnL"]}
                            />
                            <Area type="monotone" dataKey="v" stroke={CONFIG.colors.primary} strokeWidth={2} fill="url(#pj)" isAnimationActive />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      <p className="font-mono text-[10px] text-muted">Simulated projection from your settings. Not a guarantee of returns.</p>

                      <div className="mt-5 grid gap-2 sm:grid-cols-3">
                        <button onClick={openWallet} className="btn-primary !py-3">
                          <Rocket className="h-4 w-4" /> Deploy (connect wallet)
                        </button>
                        <button onClick={() => setTokenize((t) => !t)} className={`btn-ghost !py-3 ${tokenize ? "!border-primary/50 !text-primary" : ""}`}>
                          <Sparkles className="h-4 w-4" /> Tokenize this agent
                        </button>
                        <button
                          onClick={() => {
                            setDryRun((d) => d + 1);
                            setTimeout(() => document.getElementById("dry-run")?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
                          }}
                          className="btn-ghost !py-3"
                        >
                          <FlaskConical className="h-4 w-4" /> Dry run
                        </button>
                      </div>
                    </div>
                  </motion.div>

                  <AnimatePresence>
                    {tokenize && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                        <div className="card mt-4 p-5">
                          <p className="font-display text-lg font-bold">Launch ${ticker}</p>
                          <p className="text-sm text-muted">A token tied to {name}. Holders share in its upside.</p>
                          <div className="mt-4 grid gap-2 font-mono text-xs sm:grid-cols-3">
                            <div className="rounded-lg bg-white/[0.03] p-3">
                              <p className="text-muted">TICKER</p>
                              <p className="mt-0.5 text-sm font-bold text-primary">${ticker}</p>
                            </div>
                            <div className="rounded-lg bg-white/[0.03] p-3">
                              <p className="text-muted">SUPPLY</p>
                              <p className="mt-0.5 text-sm font-bold">1,000,000,000</p>
                            </div>
                            <div className="rounded-lg bg-white/[0.03] p-3">
                              <p className="text-muted">LAUNCH</p>
                              <p className="mt-0.5 text-sm font-bold">Bonding curve</p>
                            </div>
                          </div>
                          <div className="mt-4 space-y-2">
                            {CONFIG.feeSplit.map((f, i) => (
                              <div key={f.label} className="flex items-center gap-3 text-sm">
                                <span className="w-44 shrink-0 text-muted">{f.label}</span>
                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5">
                                  <motion.div className={`h-full rounded-full ${i === 0 ? "bg-primary" : i === 1 ? "bg-[#FF7A45]" : "bg-accent"}`} initial={{ width: 0 }} animate={{ width: `${f.pct}%` }} transition={{ delay: i * 0.1 }} />
                                </div>
                                <span className="w-10 text-right font-mono font-bold">{f.pct}%</span>
                              </div>
                            ))}
                          </div>
                          <button onClick={openWallet} className="btn-primary mt-5 w-full !py-3">
                            <Flame className="h-4 w-4" /> Launch ${ticker} (connect wallet)
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {dryRun > 0 && (
                    <div id="dry-run" className="mt-4">
                      <Terminal key={dryRun} command={`npx ${CONFIG.cliName} dry-run --agent "${name}"`} lines={dryLines} title="dry run · sandbox" height="h-[240px]" autoStart={false} />
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between">
            <button onClick={() => go(step - 1)} disabled={step === 0} className="btn-ghost">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            {step < 3 ? (
              <button onClick={() => canNext && go(step + 1)} disabled={!canNext} className="btn-primary">
                Next: {STEP_META[step + 1].title} <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button onClick={() => go(0)} className="btn-ghost">
                Start over
              </button>
            )}
          </div>
        </div>

        {/* Manifest */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="code overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5">
              <span className="text-xs text-muted">agent.forge.json</span>
              <span className="flex items-center gap-1.5 text-[11px] text-primary">
                <LiveDot /> live
              </span>
            </div>
            <pre className="no-scrollbar max-h-[520px] overflow-auto p-4 text-[12px] leading-relaxed">
              <span className="text-muted">{"{"}</span>
              {"\n"}
              <J k="name" v={`"${name}"`} />
              <J k="model" v={`"${model.name}"`} />
              <J k="wallet" v={`"${truncateAddr(wallet)}"`} />
              <J k="skills" v={`[${skills.map((s) => `"${s}"`).join(", ")}]`} />
              <J k="tools" v={`${tools.length} attached`} raw />
              <J k="risk" v={`${risk}`} />
              <J k="maxLeverage" v={`${leverage}`} />
              <J k="stopLossPct" v={stop} />
              <J k="budgetSol" v={`${bud}`} />
              <J k="pairs" v={`[${pairs.map((p) => `"${p}"`).join(", ")}]`} />
              <J k="schedule" v={`"${schedule}"`} />
              <J k="guards" v={`{ rug: ${guards.rug}, sim: ${guards.sim}, cosign: ${guards.cosign} }`} />
              <J k="tokenize" v={`${tokenize}`} last />
              <span className="text-muted">{"}"}</span>
            </pre>
          </div>
          <div className="card mt-4 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Estimated run cost</span>
              <span className="font-mono font-bold">{costDay} SOL/day</span>
            </div>
            <div className="mt-2 flex justify-between">
              <span className="text-muted">Paid in ${CONFIG.ticker}</span>
              <span className="font-mono font-bold text-primary">{(+costDay * 0.75).toFixed(3)} SOL/day</span>
            </div>
            <p className="mt-3 text-xs text-muted">Holders of ${CONFIG.ticker} pay 25% less on deploys, model calls and paid tools.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StepTitle({ n, title, sub }: { n: number; title: string; sub: string }) {
  return (
    <div className="mb-5">
      <p className="font-mono text-xs text-primary">STEP {n} / 4</p>
      <h2 className="mt-1 font-display text-2xl font-bold">{title}</h2>
      <p className="mt-1 text-sm text-muted">{sub}</p>
    </div>
  );
}

function J({ k, v, last, raw }: { k: string; v: string; last?: boolean; raw?: boolean }) {
  return (
    <motion.span key={v} initial={{ backgroundColor: "rgba(0,245,160,0.18)" }} animate={{ backgroundColor: "rgba(0,245,160,0)" }} transition={{ duration: 0.9 }} className="block whitespace-pre-wrap break-all">
      {"  "}
      <span className="text-accent">"{k}"</span>
      <span className="text-muted">: </span>
      <span className={raw ? "text-muted" : v.startsWith('"') || v.startsWith("[") ? "text-primary" : "text-warn"}>{v}</span>
      {!last && <span className="text-muted">,</span>}
    </motion.span>
  );
}
