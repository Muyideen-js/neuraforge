import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Code2, Copy, ExternalLink, KeyRound, MessageSquare, MousePointer2, RefreshCw, ShieldCheck, Sparkles, SquareTerminal, Zap, type LucideIcon } from "lucide-react";
import { CONFIG } from "../config";
import { Terminal, type TermLine } from "../components/Terminal";
import { useToast } from "../components/Toast";

const CLIENTS: { name: string; icon: LucideIcon; steps: string[] }[] = [
  { name: "Claude", icon: Sparkles, steps: ["Copy the connector URL.", "Open Customize → Connectors and choose Add custom connector.", "Paste the URL and click Add.", "Click Connect and sign in once. Check the permissions before you approve.", "In a chat, open Connectors and switch the connector on for that conversation."] },
  { name: "ChatGPT", icon: MessageSquare, steps: ["Copy the connector URL.", "Turn on developer mode in Settings → Connectors.", "Create a connector and paste the URL.", "Sign in when asked and approve the scopes.", "Pick the connector from the tools menu in a chat."] },
  { name: "Grok", icon: Zap, steps: ["Copy the connector URL.", "Open the tools panel and add a remote MCP server.", "Paste the URL and save.", "Authorize your account.", "Ask Grok to list your agents to check it works."] },
  { name: "Claude Code", icon: SquareTerminal, steps: ["Copy the connector URL.", `Run: claude mcp add --transport http ${CONFIG.cliName} ${CONFIG.mcpUrl}`, "Start a new session.", "Approve the sign-in in your browser.", "Ask it to launch or manage an agent."] },
  { name: "Cursor", icon: MousePointer2, steps: ["Copy the connector URL.", "Settings → MCP → Add new MCP server.", "Choose remote (HTTP) and paste the URL.", "Sign in from the prompt.", "Use it from the agent chat."] },
  { name: "VS Code", icon: Code2, steps: ["Copy the connector URL.", "Command palette → MCP: Add Server.", "Choose HTTP and paste the URL.", "Sign in when prompted.", "Enable the tools in Copilot agent mode."] },
];

const DEMO: TermLine[] = [
  { text: "you › launch an agent that DCAs into SOL every 4h", tone: "info", delay: 600 },
  { text: "› create_agent({ name: \"Tidal DCA\", skills: [\"dca\"] })", tone: "muted", delay: 700 },
  { text: "✔ Agent created · wallet 7Hq4…Lm2X", tone: "ok" },
  { text: "› configure_agent_strategy({ every: \"4h\", amount: 0.5 })", tone: "muted", delay: 600 },
  { text: "✔ Strategy saved · daily cap 3 SOL", tone: "ok" },
  { text: "› launch_agent({ id: \"tidal-dca\" })", tone: "muted", delay: 800 },
  { text: "✔ Live. First buy in 3h 58m.", tone: "ok" },
];

const KNOW = [
  { icon: ShieldCheck, title: "You never copy a key", body: "Signing in issues a credential that stays encrypted inside your client's access token. It's never shown to you or to the client." },
  { icon: RefreshCw, title: "One client at a time", body: "Connecting a second client signs the first one out. Reconnect there whenever you want to switch back; your agents and balances are untouched." },
  { icon: KeyRound, title: "Sign in as the account that owns your agents", body: "Tools act on the agents in the account you authorize. Use the same wallet or sign-in you launched with." },
];

export default function Mcp() {
  const toast = useToast();
  const [client, setClient] = useState(0);
  const [copied, setCopied] = useState(false);
  const c = CLIENTS[client];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONFIG.mcpUrl);
    } catch {
      /* clipboard blocked */
    }
    setCopied(true);
    toast("Copied!");
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto max-w-[740px] px-4 pt-10">
      <p className="text-center font-mono text-[11px] font-bold text-primary">MCP</p>
      <h1 className="mt-2 text-center text-[36px] font-bold tracking-[-0.04em] sm:text-[44px]">
        One URL. <span className="text-primary">152 tools.</span>
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-center text-[15px] leading-relaxed text-ink/85">Add {CONFIG.brandName.charAt(0) + CONFIG.brandName.slice(1).toLowerCase()} as a connector and your AI client can swap, trade perps, launch tokens and run your agents. Sign in once; there's no key to copy.</p>

      <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center" role="tablist">
        {CLIENTS.map((x, i) => (
          <button key={x.name} role="tab" aria-selected={client === i} onClick={() => setClient(i)} className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold ${client === i ? "border-primary/50 bg-primary/10 text-primary" : "border-white/10 text-ink/65 hover:text-ink"}`}>
            <x.icon className="h-4 w-4" /> {x.name}
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#0b0b0b] p-5">
        <div className="overflow-hidden rounded-xl border border-white/[0.07]">
          <Terminal key={client} command={`${c.name.toLowerCase().replace(" ", "-")} · ${CONFIG.cliName} connector`} lines={DEMO} title={`${c.name} · demo`} height="h-[260px]" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {["Desktop or web app", "Works on free plans", "Team workspaces: admins only"].map((t) => (
            <span key={t} className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-ink/65">
              {t}
            </span>
          ))}
        </div>
        <ol className="mt-5 space-y-5">
          {c.steps.map((s, i) => (
            <li key={s} className="relative flex gap-4">
              <span className="z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-primary/40 bg-[#0b0b0b] font-mono text-[11px] font-bold text-primary">{String(i + 1).padStart(2, "0")}</span>
              {i < c.steps.length - 1 && <span className="absolute left-[13px] top-7 h-[calc(100%+4px)] w-px bg-white/10" />}
              <div className="min-w-0 flex-1 pt-0.5 text-sm">
                <p className="break-words">{s}</p>
                {i === 0 && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/[0.05] p-1.5 pl-3">
                    <code className="min-w-0 flex-1 truncate font-mono text-[13px]">{CONFIG.mcpUrl}</code>
                    <button onClick={copy} className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-black">
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} Copy
                    </button>
                  </div>
                )}
                {i === 1 && (
                  <button onClick={() => toast(`The connector goes live at launch. Copy the URL to be ready.`)} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-black">
                    Open {c.name} with the URL filled in <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-[11px] text-ink/45">Setup steps follow each client's own documentation and may move. Tell us if they drift.</p>
      </div>

      <div className="mt-8 grid grid-cols-3 overflow-hidden rounded-2xl border border-white/[0.08] text-center">
        {[
          ["152", "Tools"],
          ["12", "Resources"],
          ["10", "Prompts"],
        ].map(([n, l], i) => (
          <div key={l} className={`py-5 ${i ? "border-l border-white/[0.08]" : ""}`}>
            <p className="font-mono text-2xl font-bold text-primary">{n}</p>
            <p className="stat-label mt-1">{l}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-ink/55">
        Trading, perps, launches, portfolios, market intel, wallets and agent control.{" "}
        <Link to="/tools" className="text-primary underline underline-offset-2">
          Browse the tool catalog
        </Link>
        .
      </p>

      <p className="mt-12 font-mono text-[11px] font-bold uppercase tracking-wider text-ink/55">Worth knowing</p>
      <div className="mt-3 space-y-2">
        {KNOW.map((k) => (
          <div key={k.title} className="flex gap-3 rounded-xl border border-white/[0.08] p-4">
            <k.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-bold">{k.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink/60">{k.body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-white/[0.08] p-5">
        <p className="font-bold">Prefer to run the server yourself?</p>
        <p className="mt-1 text-sm text-ink/65">
          <span className="font-mono text-ink">@{CONFIG.cliName}/agents</span> runs locally over stdio with an API key instead of a connector. Create a key in the dashboard, then follow the install steps in the docs.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/developers" className="flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
            Create an API key <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link to="/developers#docs" className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold">
            Read the docs
          </Link>
        </div>
      </div>
    </div>
  );
}
