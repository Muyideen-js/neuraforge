import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CONFIG } from "../config";
import { getCA } from "../lib/ca";
import { Logo } from "./ui";

type L = { label: string; to: string; ext?: boolean };
const COLS: { title: string; links: L[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Dashboard", to: "/dashboard" },
      { label: "Agent tokens", to: "/agents" },
      { label: "Marketplace", to: "/marketplace" },
      { label: "Arena", to: "/arena" },
      { label: `$${CONFIG.ticker}`, to: "/forge" },
      { label: "Tool catalog", to: "/tools" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Launch an agent", to: "/launch" },
      { label: "Leaderboard", to: "/leaderboard" },
      { label: "Developers / API", to: "/developers" },
      { label: "MCP", to: "/mcp" },
      { label: "Docs", to: "/developers#docs" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "X (Twitter)", to: CONFIG.socials.x, ext: true },
      { label: "Telegram", to: CONFIG.socials.telegram, ext: true },
      { label: "FAQ", to: "/#faq" },
    ],
  },
  {
    title: "Token",
    links: [
      { label: "Tokenomics", to: "/forge#tokenomics" },
      { label: "Flywheel", to: "/forge" },
      { label: "Fee split", to: "/forge#split" },
    ],
  },
];

export function Footer() {
  const ca = getCA();
  return (
    <footer className="wrap mt-24 pb-8">
      <div className="rounded-2xl border border-white/[0.06] bg-[#0b0b0b] px-6 py-10 sm:px-10">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[230px] text-[15px] leading-relaxed text-ink/85">
              The Forge for Autonomous Finance. Build agents with wallets, tools and their own tokens on {CONFIG.chain}.
            </p>
          </div>
          {COLS.map((c) => (
            <div key={c.title}>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink/80">{c.title}</p>
              <ul className="mt-4 space-y-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.ext ? (
                      <a href={l.to} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[15px] text-ink/90 transition hover:text-primary">
                        {l.label} <ArrowUpRight className="h-3 w-3 opacity-60" />
                      </a>
                    ) : (
                      <Link to={l.to} className="text-[15px] text-ink/90 transition hover:text-primary">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 border-t border-white/[0.07] pt-6 text-xs leading-relaxed text-ink/55">
          The only official ${CONFIG.ticker} contract address is the one shown on this site:{" "}
          {ca ? <span className="break-all font-mono text-ink/90">{ca}</span> : <span className="font-semibold text-primary">Coming soon</span>}. Beware of impersonator sites and tokens. Demo data shown before launch.
        </div>
        <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-ink/80">
            © {new Date().getFullYear()} {CONFIG.brandName}. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5 font-medium text-ink/80">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden>
              <defs>
                <linearGradient id="solg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#9945FF" />
                  <stop offset="1" stopColor="#14F195" />
                </linearGradient>
              </defs>
              <path d="M5 6h15l-3 3H2zM5 15h15l-3 3H2zM2 10.5h15l3 3H5z" fill="url(#solg)" />
            </svg>
            Built on {CONFIG.chain}
          </p>
        </div>
      </div>
    </footer>
  );
}
