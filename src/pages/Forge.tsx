import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Building2, ExternalLink, Flame, Hammer, RefreshCw, Rocket, Sparkles, Target } from "lucide-react";
import { CONFIG } from "../config";
import { ForgeShard } from "../components/HeroArt";
import { TokenomicsSection } from "../components/TokenomicsSection";
import { Reveal } from "../components/ui";

const T = `$${CONFIG.ticker}`;
const FLOW = ["Activity", "Fees", `${T} buybacks`, "Burns", "Builders", "Creators"];
const DESC: Record<string, string> = {
  creators: "Paid to the people building and launching agents here.",
  burn: `Used to buy ${T} on the open market and remove it from supply.`,
  treasury: "Keeps the infrastructure running and the product moving.",
};
const SHARE = [
  { icon: Rocket, title: "Ship tools agents pay for", body: "New tools, models and integrations, voted on by holders and funded from the protocol share." },
  { icon: Target, title: "Grow agent activity", body: "Arena prize pools, builder grants and launch support that bring more agents and more volume." },
  { icon: Building2, title: "Keep it running", body: "Infrastructure, audits and the people who keep agent wallets fast and safe." },
];

export default function Forge() {
  return (
    <div className="relative -mt-[66px] pt-[66px]">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_75%_30%,rgba(20,241,149,.18),transparent_60%)]" />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }} className="pointer-events-none absolute -right-20 top-10 hidden w-[620px] md:block">
          <div className="floaty">
            <ForgeShard className="w-full opacity-90" />
          </div>
        </motion.div>
        <div className="wrap relative pb-24 pt-24">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-primary">The agentic finance flywheel</p>
          <h1 className="mt-5 max-w-[620px] font-display text-[44px] font-bold leading-[0.98] tracking-[-0.045em] sm:text-[68px]">{T} is built to compound the forge.</h1>
          <p className="mt-6 max-w-[540px] text-[17px] leading-relaxed text-ink/80">
            {CONFIG.brandName.charAt(0) + CONFIG.brandName.slice(1).toLowerCase()} turns agent activity into creator rewards, open-market {T} buybacks and burns, product growth, and support for the builders pushing agentic finance forward.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#tokenomics" className="btn-primary">
              Buy {T} <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#proof" className="btn-ghost">
              See live buybacks <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div className="border-y border-white/[0.06] bg-black/40 py-3">
          <div className="mask-x overflow-hidden">
            <div className="flex w-max animate-marquee gap-6 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink/70">
              {[...FLOW, ...FLOW, ...FLOW, ...FLOW].map((f, i) => (
                <span key={i} className="flex items-center gap-6">
                  {f} <span className="text-primary">→</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Proof */}
      <section id="proof" className="wrap scroll-mt-24 grid items-center gap-10 py-24 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          <div className="flex flex-wrap items-center gap-3">
            <p className="eyebrow">Live on-chain proof</p>
            <span className="flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Tracks at launch
            </span>
          </div>
          <h2 className="h-section mt-4">The flywheel starts with the first agent.</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-ink/75">Every open-market purchase and burn will be read from the public buyback wallet. The counters on the right sit at zero until {T} is live, so nothing here can be mistaken for on-chain data.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#tokenomics" className="btn-primary">
              Buy {T} <ArrowRight className="h-4 w-4" />
            </a>
            <Link to="/agents" className="btn-ghost">
              Open analytics <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a]">
            <div className="p-6">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-ink/70">{T} bought back</p>
              <p className="mt-3 font-mono text-[48px] font-bold leading-none text-primary glow-text sm:text-[60px]">0.00</p>
              <p className="mt-2 text-sm text-ink/60">$0 at current price</p>
              <span className="mt-4 inline-flex rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-ink/70">Public wallet · at launch</span>
            </div>
            <div className="grid border-t border-white/[0.07] sm:grid-cols-[1.4fr_1fr]">
              <div className="p-6">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-ink/70">Permanently burned</p>
                <p className="mt-3 flex items-center justify-between font-mono text-[28px] font-bold">
                  0.00 <Flame className="h-5 w-5 text-primary" />
                </p>
                <div className="mt-4 h-1.5 rounded-full bg-white/[0.08]" />
                <p className="mt-2 text-xs text-ink/55">0% of tracked purchases burned</p>
              </div>
              <div className="border-t border-white/[0.07] sm:border-l sm:border-t-0">
                <div className="border-b border-white/[0.07] p-5">
                  <p className="font-mono text-xl font-bold">0</p>
                  <p className="stat-label mt-1">Verified purchases</p>
                </div>
                <div className="p-5">
                  <p className="font-mono text-xl font-bold">0</p>
                  <p className="stat-label mt-1">Burn events</p>
                </div>
              </div>
            </div>
            <p className="flex items-center gap-2 border-t border-white/[0.07] px-6 py-3 text-xs text-ink/55">
              <RefreshCw className="h-3.5 w-3.5" /> Verification starts at launch
            </p>
          </div>
        </Reveal>
      </section>

      {/* Split */}
      <section id="split" className="relative scroll-mt-24 border-y border-white/[0.06] py-24">
        <div className="aurora pointer-events-none absolute inset-0 opacity-50" />
        <div className="wrap relative grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <p className="eyebrow">Where every $100 goes</p>
            <h2 className="h-section mt-4">
              Creator first.
              <br />
              Ecosystem aligned.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/75">Agent tokens pay a small fee on every trade. The collected creator fees are split transparently across these priorities.</p>
            <div className="mt-8 flex h-2 max-w-sm overflow-hidden rounded-full">
              {CONFIG.feeSplit.map((f, i) => (
                <motion.span key={f.label} initial={{ width: 0 }} whileInView={{ width: `${f.pct}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.15 }} className="h-full" style={{ background: ["#14F195", "#7FD8B0", "#3F7F67"][i] ?? "#2a2a2a" }} />
              ))}
            </div>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
              {CONFIG.feeSplit.map((f) => `${f.pct}% ${f.label.split(" ")[0]}`).join(" / ")}
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a]">
              {CONFIG.feeSplit.map((f, i) => (
                <div key={f.label} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 border-b border-l-2 border-b-white/[0.07] border-l-primary px-5 py-5 last:border-b-0">
                  <div>
                    <p className="text-[22px] font-bold">{f.pct}%</p>
                    <p className="font-mono text-[10px] text-ink/50">${f.pct}</p>
                  </div>
                  <div>
                    <p className="font-bold">{f.label}</p>
                    <p className="mt-0.5 text-sm text-ink/65">{DESC[["creators", "burn", "treasury"][i]] ?? "Allocated by holder vote."}</p>
                  </div>
                  <span className="font-mono text-[10px] text-ink/40">{String(i + 1).padStart(2, "0")}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Protocol share */}
      <section className="wrap py-24">
        <Reveal>
          <p className="eyebrow">
            <Sparkles className="h-3.5 w-3.5" /> Inside the protocol share
          </p>
          <h2 className="mt-4 max-w-[720px] font-display text-[34px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-[52px]">The protocol share has one job: spin the flywheel.</h2>
        </Reveal>
        <div className="mt-10 grid gap-3 md:grid-cols-3">
          {SHARE.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <div className="h-full rounded-2xl border border-white/[0.07] bg-[#0a0a0a]/90 p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-primary/40 bg-primary/10 text-primary">
                  <s.icon className="h-5 w-5" />
                </span>
                <p className="mt-5 text-lg font-bold">{s.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-6">
          <Link to="/launch" className="flex items-center justify-between rounded-2xl border border-primary/30 bg-primary/[0.06] p-6 transition hover:bg-primary/10">
            <span className="flex items-center gap-3 text-lg font-bold">
              <Hammer className="h-5 w-5 text-primary" /> Every agent you launch turns the wheel.
            </span>
            <ArrowRight className="h-5 w-5 text-primary" />
          </Link>
        </Reveal>
      </section>

      <TokenomicsSection />
    </div>
  );
}
