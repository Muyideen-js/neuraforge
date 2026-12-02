import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { CONFIG } from "../config";
import { Logo } from "../components/ui";
import { useWallet } from "../components/WalletModal";

const WALLETS = [
  { name: "Phantom", icon: "/wallets/phantom.svg" },
  { name: "Solflare", icon: "/wallets/solflare.svg" },
  { name: "Backpack", icon: "/wallets/backpack.png" },
];

/** Sign-in gate for the agent dashboard. Connecting opens the wallet modal. */
export default function Dashboard() {
  const openWallet = useWallet();
  return (
    <div className="relative -mt-[66px] flex min-h-[calc(100vh-0px)] items-center justify-center overflow-hidden px-4 pb-24 pt-[120px]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_20%_100%,rgba(20,241,149,.08),transparent_60%),radial-gradient(60%_50%_at_90%_0%,rgba(20,241,149,.06),transparent_60%)]" />
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative w-full max-w-[352px]">
        <Logo />
        <h1 className="mt-8 text-[36px] font-bold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink/60">Deploy, manage and earn from your AI agents on {CONFIG.chain}.</p>
        <div className="mt-10 grid grid-cols-3 gap-3">
          {WALLETS.map((w) => (
            <button key={w.name} onClick={openWallet} aria-label={`Continue with ${w.name}`} title={w.name} className="grid h-14 place-items-center rounded-xl border border-white/[0.08] bg-black transition hover:border-primary/40 hover:bg-white/[0.03]">
              <img src={w.icon} alt="" className="h-7 w-7 rounded-md" />
            </button>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-[#2a7a8a]/40 bg-[#0f2a30]/60 p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <Send className="h-4 w-4" /> Sign in via Telegram
          </p>
          <p className="mt-2 text-ink/80">
            Send <span className="font-mono text-[#4cc9e8]">/dashboard</span> to the {CONFIG.brandName.charAt(0) + CONFIG.brandName.slice(1).toLowerCase()} bot
          </p>
          <p className="mt-2 text-ink/80">Tap the login link the bot sends back</p>
          <p className="mt-2 text-xs text-ink/55">No password needed. Telegram sign-in opens at launch.</p>
        </div>
        <p className="mt-5 text-sm text-ink/55">
          Need help?{" "}
          <Link to="/developers#docs" className="text-primary hover:underline">
            Open the guide
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
