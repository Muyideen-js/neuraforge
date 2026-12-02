import { useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle, ArrowLeftRight, Check, ChevronDown, ChevronRight, Coins, FileJson, Gift, ImagePlus, Megaphone, Play, Rocket, Shield, Shuffle, TrendingUp, Trophy, Wrench, X,
} from "lucide-react";
import { CONFIG } from "../config";
import { MODELS, SKILLS, type SkillGroup } from "../data/catalog";
import { base58 } from "../data/agents";
import { useDraft } from "../lib/live";
import { hashStr } from "../lib/random";
import { Terminal, type TermLine } from "../components/Terminal";
import { useToast } from "../components/Toast";
import { useWallet } from "../components/WalletModal";
import { SolMark } from "./Agents";

const NAMES = ["Quant Kestrel", "Night Ledger", "Pulse Arbiter", "Velvet Yield", "Signal Wren", "Iron Herald", "Delta Moth", "Copper Scout"];
const GROUPS: SkillGroup[] = ["Trading", "Intel", "Finance", "Social"];
const LAUNCH_FEE = 0.02;

function Card({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

function Field({ label, count, max, children }: { label: string; count?: number; max?: number; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex justify-between text-[13px] font-semibold text-ink/85">
        {label}
        {max !== undefined && (
          <span className="font-mono text-[11px] font-normal text-ink/50">
            {count}/{max}
          </span>
        )}
      </span>
      {children}
    </label>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-primary" : "bg-white/15"}`}>
      <motion.span layout className="absolute top-1 h-4 w-4 rounded-full bg-white shadow" style={{ left: on ? 24 : 4 }} />
    </button>
  );
}

const OPTIONS = [
  { id: "buyback", icon: Shuffle, title: "Auto-buyback", body: "Spend creator fees buying the agent's token back.", isNew: false },
  { id: "perps", icon: TrendingUp, title: "Perps strategy", body: "Trade a slice of fees on perps with TP / SL.", isNew: false },
  { id: "rewards", icon: Gift, title: "Holder rewards", body: "Share fees with holders or fund a weekly raffle.", isNew: true },
  { id: "payout", icon: Coins, title: "Get paid in a token", body: `Receive your ${CONFIG.feeSplit[0]?.pct ?? 75}% in USDC or $${CONFIG.ticker} instead of SOL.`, isNew: false },
  { id: "guard", icon: Shield, title: "Anti-rug guard", body: "Creator fees are escrowed for holders if you dump.", isNew: true },
  { id: "bounties", icon: Megaphone, title: "Community bounties", body: "Reserve part of fees to pay people for tasks.", isNew: true },
] as const;

export default function Launch() {
  const toast = useToast();
  const openWallet = useWallet();
  const { tools, toggleTool } = useDraft();
  const fileRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [ticker, setTicker] = useState("");
  const [desc, setDesc] = useState("");
  const [network, setNetwork] = useState<"Solana" | "Devnet">("Solana");
  const [pad, setPad] = useState<"Pump.fun" | "Direct LP">("Pump.fun");
  const [socialsOpen, setSocialsOpen] = useState(false);
  const [socials, setSocials] = useState({ x: "", telegram: "", site: "" });
  const [model, setModel] = useState("quant");
  const [skills, setSkills] = useState<string[]>(["perps", "risk"]);
  const [risk, setRisk] = useState(40);
  const [budget, setBudget] = useState(10);
  const [tokenize, setTokenize] = useState(true);
  const [opts, setOpts] = useState<Record<string, boolean>>({ buyback: true, guard: true });
  const [agree, setAgree] = useState(false);
  const [manifestOpen, setManifestOpen] = useState(false);
  const [dryRun, setDryRun] = useState(0);
  const [buyOpen, setBuyOpen] = useState(false);
  const [initialBuy, setInitialBuy] = useState("");

  const m = MODELS.find((x) => x.id === model)!;
  const leverage = Math.max(1, Math.round(1 + (risk / 100) * 9));
  const stop = (2 + (risk / 100) * 18).toFixed(0);
  const wallet = useMemo(() => base58(hashStr(name || "draft"), 44), [name]);
  const sym = ticker || "AGENT";
  const checks = [
    { ok: !!image, text: "The agent needs an image.", fix: () => fileRef.current?.click(), fixLabel: "Add one." },
    { ok: name.trim().length >= 2, text: "Give the agent a name." },
    { ok: !tokenize || ticker.length >= 2, text: "Give the token a ticker." },
    { ok: desc.trim().length >= 20, text: "The description needs at least 20 characters." },
    { ok: skills.length > 0, text: "Pick at least one skill." },
  ];
  const ready = checks.every((c) => c.ok) && agree;

  const manifest = {
    name: name || "Untitled agent",
    ticker: tokenize ? `$${sym}` : null,
    network: network.toLowerCase(),
    model: m.name,
    skills,
    tools,
    strategy: { risk, maxLeverage: `${leverage}x`, stopLoss: `${stop}%`, dailyBudgetSol: budget },
    token: tokenize ? { launchpad: pad, ...Object.fromEntries(OPTIONS.map((o) => [o.id, !!opts[o.id]])) } : null,
    wallet: `${wallet.slice(0, 4)}…${wallet.slice(-4)}`,
  };
  const dryLines: TermLine[] = [
    { text: `› Loading ${m.name} with ${skills.length} skills, ${tools.length} tools`, tone: "muted", delay: 400 },
    { text: `› Sandbox wallet funded with ${budget} SOL (devnet)`, tone: "muted" },
    { text: `✔ Risk limits: ${leverage}x max, stop ${stop}%`, tone: "ok" },
    { text: "› Simulating 50 decisions against the last 7 days…", tone: "muted", delay: 900 },
    { text: `✔ 50/50 within policy · est. ${(m.edge * 6 * (1 + risk / 120)).toFixed(1)}% weekly ROI (simulated)`, tone: "ok" },
    { text: "✔ Dry run passed. Ready to launch.", tone: "ok", delay: 500 },
  ];

  const pickImage = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast("Choose an image file");
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(f);
  };
  const toggleSkill = (id: string) => setSkills((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 6 ? s : [...s, id]));

  return (
    <div className="relative -mt-[66px] pt-[66px]">
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 h-[600px] opacity-60" />
      <div className="relative mx-auto w-full max-w-[1440px] px-4 pt-6 sm:px-6">
        <h1 className="text-[24px] font-bold tracking-tight">Launch an agent</h1>
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <Card title="The agent">
              <div className="grid gap-4 md:grid-cols-[minmax(0,220px)_1fr_minmax(0,290px)]">
                <Field label="Image">
                  <button
                    onClick={() => fileRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      pickImage(e.dataTransfer.files[0]);
                    }}
                    className="flex h-[44px] w-full items-center gap-3 rounded-[10px] border border-dashed border-white/15 bg-[#121512] px-3 text-left hover:border-primary/40"
                  >
                    {image ? <img src={image} alt="" className="h-8 w-8 rounded-md object-cover" /> : <ImagePlus className="h-5 w-5 text-ink/70" />}
                    <span>
                      <span className="block text-[13px] font-semibold">{image ? "Change image" : "Select image"}</span>
                      <span className="block text-[11px] text-ink/55">or drag and drop it here</span>
                    </span>
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => pickImage(e.target.files?.[0])} />
                </Field>
                <Field label="Name" count={name.length} max={32}>
                  <div className="flex gap-2">
                    <input value={name} onChange={(e) => setName(e.target.value.slice(0, 32))} placeholder="Quant Kestrel" className="input" />
                    <button onClick={() => setName(NAMES[(NAMES.indexOf(name) + 1) % NAMES.length])} aria-label="Suggest a name" title="Suggest a name" className="grid w-11 shrink-0 place-items-center rounded-[10px] border border-white/10 text-ink/70 hover:text-primary">
                      <Shuffle className="h-4 w-4" />
                    </button>
                  </div>
                </Field>
                <Field label="Ticker" count={ticker.length} max={10}>
                  <input value={ticker} onChange={(e) => setTicker(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))} placeholder="KEST" disabled={!tokenize} className="input font-mono tracking-[0.15em] disabled:opacity-40" />
                </Field>
              </div>
              <div className="mt-4">
                <Field label="Description" count={desc.length} max={500}>
                  <textarea value={desc} onChange={(e) => setDesc(e.target.value.slice(0, 500))} rows={3} placeholder="What it does, in a sentence or two. Holders read this first." className="input resize-none" />
                </Field>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
                <div className="flex items-center gap-2">
                  <span className="stat-label">Network</span>
                  {(["Solana", "Devnet"] as const).map((n) => (
                    <button key={n} onClick={() => setNetwork(n)} aria-pressed={network === n} className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-semibold ${network === n ? "border-primary/50 bg-primary/10 text-primary" : "border-white/10 text-ink/75"}`}>
                      <SolMark /> {n}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="stat-label">Launchpad</span>
                  {(["Pump.fun", "Direct LP"] as const).map((n) => (
                    <button key={n} onClick={() => setPad(n)} disabled={!tokenize} aria-pressed={pad === n} className={`rounded-full border px-3 py-1 text-[13px] font-semibold disabled:opacity-40 ${pad === n ? "border-primary/50 bg-primary/10 text-primary" : "border-white/10 text-ink/75"}`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => setSocialsOpen((v) => !v)} aria-expanded={socialsOpen} className="mt-4 flex w-full items-center gap-2 border-t border-white/[0.06] pt-4 text-sm font-semibold">
                <ChevronRight className={`h-4 w-4 transition ${socialsOpen ? "rotate-90" : ""}`} /> Add social links <span className="font-normal text-ink/50">optional</span>
              </button>
              <AnimatePresence>
                {socialsOpen && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="grid gap-3 pt-3 sm:grid-cols-3">
                      {(["x", "telegram", "site"] as const).map((k) => (
                        <input key={k} value={socials[k]} onChange={(e) => setSocials({ ...socials, [k]: e.target.value })} placeholder={k === "x" ? "X handle" : k === "telegram" ? "Telegram link" : "Website"} aria-label={k} className="input" />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>

            <Card title="Brain" right={<span className="text-xs text-ink/55">Model and up to 6 skills</span>}>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
                {MODELS.map((x) => (
                  <button key={x.id} onClick={() => setModel(x.id)} aria-pressed={model === x.id} className={`rounded-xl border p-3 text-left transition ${model === x.id ? "border-primary/60 bg-primary/[0.07]" : "border-white/[0.07] hover:border-white/20"}`}>
                    <span className="flex items-center justify-between">
                      <span className="text-sm font-bold">{x.name}</span>
                      {model === x.id && <Check className="h-4 w-4 text-primary" />}
                    </span>
                    <span className="mt-1 block text-[11px] leading-snug text-ink/60">{x.blurb}</span>
                    <span className="mt-2 block font-mono text-[10px] text-primary">{x.price}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {GROUPS.map((g) => (
                  <div key={g}>
                    <p className="stat-label">{g}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {SKILLS.filter((s) => s.group === g).map((s) => {
                        const on = skills.includes(s.id);
                        return (
                          <button key={s.id} onClick={() => toggleSkill(s.id)} aria-pressed={on} className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${on ? "border-primary/50 bg-primary/10 text-primary" : "border-white/10 text-ink/75 hover:border-white/25"}`}>
                            {s.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card title="Strategy & risk" right={<span className="font-mono text-xs text-primary">{risk < 34 ? "Conservative" : risk < 67 ? "Balanced" : "Aggressive"}</span>}>
                <input type="range" min={0} max={100} value={risk} onChange={(e) => setRisk(+e.target.value)} aria-label="Risk" className="range w-full" style={{ background: `linear-gradient(90deg, rgb(var(--c-primary)) ${risk}%, rgba(255,255,255,.12) ${risk}%)` }} />
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Max leverage", `${leverage}x`],
                    ["Stop-loss", `${stop}%`],
                    ["Position cap", `${Math.round(10 + risk * 0.4)}%`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-white/[0.03] py-2">
                      <p className="stat-label">{k}</p>
                      <p className="mt-0.5 font-mono text-sm font-bold">{v}</p>
                    </div>
                  ))}
                </div>
                <label className="mt-4 flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold">Daily budget</span>
                  <span className="flex items-center gap-2 rounded-lg border border-white/10 px-2">
                    <input type="number" min={1} max={500} value={budget} onChange={(e) => setBudget(Math.max(1, Math.min(500, +e.target.value || 1)))} className="w-14 bg-transparent py-1.5 text-right font-mono outline-none" aria-label="Daily budget in SOL" />
                    <span className="text-xs text-ink/60">SOL</span>
                  </span>
                </label>
              </Card>
              <Card title="Tools" right={<Link to="/tools" className="text-xs font-semibold text-primary hover:underline">Browse 152 →</Link>}>
                {tools.length === 0 ? (
                  <p className="text-sm text-ink/60">No tools attached yet.</p>
                ) : (
                  <ul className="flex flex-wrap gap-1.5">
                    {tools.map((t) => (
                      <li key={t} className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] py-1 pl-2.5 pr-1 font-mono text-[11px]">
                        {t}
                        <button onClick={() => toggleTool(t)} aria-label={`Remove ${t}`} className="rounded p-0.5 text-ink/50 hover:text-ink">
                          <X className="h-3 w-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <Link to="/tools" className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 py-3 text-sm font-semibold text-ink/80 hover:border-primary/40 hover:text-primary">
                  <Wrench className="h-4 w-4" /> Add tools
                </Link>
              </Card>
            </div>

            <Card title="Trading market" right={<span className="text-xs text-ink/55">{network} · {pad}</span>}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] px-4 py-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.06]">
                    <ArrowLeftRight className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">Trading pair · SOL</span>
                    <span className="block text-xs text-ink/60">{pad} bonding curve, graduates to a full pool</span>
                  </span>
                  <ChevronDown className="ml-4 h-4 w-4 text-ink/50" />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold">Tokenize at launch</span>
                  <Toggle on={tokenize} onChange={setTokenize} label="Tokenize at launch" />
                </div>
              </div>
            </Card>

            <Card title="Options" right={<span className="text-xs text-ink/55">You keep {CONFIG.feeSplit[0]?.pct ?? 75}% of creator fees. All optional.</span>}>
              <div className="grid gap-2 md:grid-cols-2">
                {OPTIONS.map((o) => (
                  <div key={o.id} className={`flex items-center gap-3 rounded-xl border border-white/[0.07] p-3.5 ${tokenize ? "" : "opacity-40"}`}>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/[0.05]">
                      <o.icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-sm font-bold">
                        {o.title} {o.isNew && <span className="rounded-md border border-primary/40 bg-primary/10 px-1.5 font-mono text-[9px] text-primary">NEW</span>}
                      </span>
                      <span className="block text-xs text-ink/65">{o.body}</span>
                    </span>
                    <Toggle on={!!opts[o.id] && tokenize} onChange={(v) => tokenize && setOpts({ ...opts, [o.id]: v })} label={o.title} />
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right rail */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-5">
              <p className="stat-label">Preview</p>
              <div className="mt-3 flex items-center gap-3">
                {image ? <img src={image} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><Rocket className="h-5 w-5" /></span>}
                <div className="min-w-0">
                  <p className="truncate text-lg font-bold">{name || "Your agent"}</p>
                  {tokenize && <p className="font-mono text-sm tracking-[0.12em] text-primary">${sym}</p>}
                </div>
              </div>
              <p className="mt-3 line-clamp-3 text-sm text-ink/75">{desc || "Tell holders what this agent does."}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="chip">{m.name}</span>
                {skills.slice(0, 3).map((s) => (
                  <span key={s} className="chip">
                    {SKILLS.find((x) => x.id === s)?.name}
                  </span>
                ))}
                {skills.length > 3 && <span className="chip">+{skills.length - 3}</span>}
              </div>
              <p className="mt-3 font-mono text-[11px] text-ink/50">
                wallet {wallet.slice(0, 6)}…{wallet.slice(-6)}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 p-5">
              <p className="flex items-start gap-2 text-sm">
                <Coins className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <span className="block font-bold">{LAUNCH_FEE} SOL + network fee</span>
                  <span className="text-ink/65">Paid from your connected wallet. An initial purchase is optional.</span>
                </span>
              </p>
              <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 accent-[#14F195]" />
                <span>
                  I agree to the <Link to="/developers#docs" className="text-primary hover:underline">Terms</Link> and understand what happens next.
                </span>
              </label>
              <ul className="mt-4 space-y-2 rounded-xl border border-white/[0.06] p-3 text-xs leading-relaxed text-ink/75">
                {[
                  tokenize ? `The mint is permanent: $${sym} cannot be renamed or undone once live.` : "The agent goes live without a token. You can tokenize it later.",
                  "Trading opens straight away on the bonding curve. The market sets the price, not you.",
                  `You keep ${CONFIG.feeSplit[0]?.pct ?? 75}% of creator fees, paid to your wallet every hour.`,
                  "The agent wallet is non-custodial and capped by the limits you set above.",
                ].map((t) => (
                  <li key={t} className="flex gap-2">
                    <span className="text-ink/40">•</span> {t}
                  </li>
                ))}
              </ul>
              {checks.some((c) => !c.ok) && (
                <ul className="mt-4 space-y-1.5 rounded-xl border border-warn/30 bg-warn/[0.06] p-3 text-xs text-warn">
                  {checks
                    .filter((c) => !c.ok)
                    .map((c) => (
                      <li key={c.text} className="flex gap-2">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          {c.text}{" "}
                          {c.fix && (
                            <button onClick={c.fix} className="font-semibold text-primary hover:underline">
                              {c.fixLabel}
                            </button>
                          )}
                        </span>
                      </li>
                    ))}
                </ul>
              )}
              <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
                <button disabled={!ready} onClick={openWallet} className="btn-primary !py-3">
                  <Rocket className="h-4 w-4" /> Launch {tokenize ? "agent + token" : "agent"}
                </button>
                <button onClick={() => setDryRun((n) => n + 1)} title="Dry run" aria-label="Dry run" className="btn-ghost !px-3.5">
                  <Play className="h-4 w-4" />
                </button>
              </div>
              {!ready && <p className="mt-2 text-center text-[11px] text-ink/50">Fix the items above and accept the terms to launch.</p>}
              <button onClick={() => setBuyOpen((v) => !v)} className="mt-3 text-xs text-ink/60 underline underline-offset-2 hover:text-ink">
                Add an initial purchase (optional)
              </button>
              <AnimatePresence>
                {buyOpen && (
                  <motion.label initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-2 flex items-center gap-2 overflow-hidden rounded-lg border border-white/10 px-3">
                    <input value={initialBuy} onChange={(e) => setInitialBuy(e.target.value.replace(/[^\d.]/g, ""))} placeholder="0.5" inputMode="decimal" aria-label="Initial purchase in SOL" className="w-full bg-transparent py-2 font-mono outline-none" />
                    <span className="text-xs text-ink/60">SOL</span>
                  </motion.label>
                )}
              </AnimatePresence>
            </div>

            {dryRun > 0 && (
              <div className="overflow-hidden rounded-2xl border border-white/[0.07]">
                <Terminal key={dryRun} command={`npx ${CONFIG.cliName} dry-run --agent "${name || "draft"}"`} lines={dryLines} title="dry run · sandbox" height="h-[230px]" />
              </div>
            )}

            <div className="rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95">
              <button onClick={() => setManifestOpen((v) => !v)} aria-expanded={manifestOpen} className="flex w-full items-center justify-between px-5 py-4 text-sm font-semibold">
                <span className="flex items-center gap-2">
                  <FileJson className="h-4 w-4 text-primary" /> agent.forge.json
                </span>
                <ChevronDown className={`h-4 w-4 transition ${manifestOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {manifestOpen && (
                  <motion.pre initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="no-scrollbar max-h-[320px] overflow-auto border-t border-white/[0.06] px-5 py-4 font-mono text-[11px] leading-relaxed text-ink/80">
                    {JSON.stringify(manifest, null, 2)}
                  </motion.pre>
                )}
              </AnimatePresence>
            </div>
            <Link to="/leaderboard" className="flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/95 px-5 py-4 text-sm hover:border-primary/30">
              <Trophy className="h-4 w-4 text-warn" /> See what top agents run <ChevronRight className="ml-auto h-4 w-4 text-ink/50" />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
