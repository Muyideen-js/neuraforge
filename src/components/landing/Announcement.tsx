import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Rocket, X } from "lucide-react";
import { ANNOUNCEMENTS } from "../../data/content";

/** Rotating announcement strip with pager dots and a dismiss button. */
export function Announcement() {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % ANNOUNCEMENTS.length), 7000);
    return () => clearInterval(id);
  }, []);
  if (!open || !ANNOUNCEMENTS[0].title) return null;
  const a = ANNOUNCEMENTS[i];
  return (
    <div className="wrap relative z-20 mt-3">
      <div className="mx-auto max-w-[976px]">
        <div className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-primary/25 bg-[#0a1a12]/80 px-3 py-2.5 backdrop-blur">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
            <Rocket className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <AnimatePresence mode="wait">
              <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="truncate text-[13px]">
                <span className="font-bold">{a.title}</span> <span className="hidden text-ink/60 sm:inline">{a.text}</span>
              </motion.p>
            </AnimatePresence>
          </div>
          <Link to={a.href} className="hidden shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-black hover:brightness-110 sm:flex">
            {a.cta} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button onClick={() => setOpen(false)} aria-label="Dismiss" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[0.05] text-ink/70 hover:text-ink">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-2 flex justify-center gap-1.5">
          {ANNOUNCEMENTS.map((_, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Announcement ${k + 1}`} className={`h-1 rounded-full transition-all ${k === i ? "w-4 bg-primary" : "w-1.5 bg-white/25"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
