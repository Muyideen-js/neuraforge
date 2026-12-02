import { motion } from "framer-motion";

/** Left: a chrome robotic hand reaching in, index finger extended. Original art. */
export function RobotHand({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 400" className={className} aria-hidden>
      <defs>
        <linearGradient id="rh-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9EEEA" />
          <stop offset=".35" stopColor="#9AA59D" />
          <stop offset=".7" stopColor="#4C5650" />
          <stop offset="1" stopColor="#1E2420" />
        </linearGradient>
        <linearGradient id="rh-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A433D" />
          <stop offset="1" stopColor="#111512" />
        </linearGradient>
        <radialGradient id="rh-tip" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#B6FFDF" />
          <stop offset=".4" stopColor="#14F195" stopOpacity=".9" />
          <stop offset="1" stopColor="#14F195" stopOpacity="0" />
        </radialGradient>
        <filter id="rh-sh" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000" floodOpacity=".6" />
        </filter>
      </defs>
      <g filter="url(#rh-sh)">
        {/* forearm */}
        <path d="M-40 250 C 40 238, 110 226, 170 214 L 186 290 C 120 300, 40 312, -40 322 Z" fill="url(#rh-metal)" />
        <path d="M-40 268 C 40 256, 110 246, 172 236" stroke="#14F195" strokeOpacity=".55" strokeWidth="3" fill="none" />
        <rect x="150" y="206" width="34" height="92" rx="10" transform="rotate(-9 167 252)" fill="url(#rh-dark)" />
        {/* palm */}
        <path d="M176 196 C 230 184, 282 186, 306 204 C 324 220, 322 262, 300 286 C 270 310, 214 312, 188 296 Z" fill="url(#rh-metal)" />
        <circle cx="246" cy="246" r="20" fill="url(#rh-dark)" />
        <circle cx="246" cy="246" r="9" fill="#14F195" opacity=".85" />
        {/* curled fingers */}
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${282 - i * 4} ${236 + i * 22})`}>
            <rect width="64" height="20" rx="10" fill="url(#rh-metal)" />
            <rect x="52" y="0" width="22" height="34" rx="10" fill="url(#rh-metal)" />
            <circle cx="44" cy="10" r="4" fill="#1E2420" />
          </g>
        ))}
        {/* thumb */}
        <path d="M232 196 C 252 168, 284 160, 300 170 C 310 178, 302 190, 290 192 C 272 194, 256 202, 246 214 Z" fill="url(#rh-metal)" />
        {/* index finger, three segments */}
        <rect x="300" y="190" width="74" height="26" rx="13" fill="url(#rh-metal)" />
        <circle cx="374" cy="203" r="10" fill="url(#rh-dark)" />
        <rect x="378" y="192" width="58" height="22" rx="11" fill="url(#rh-metal)" />
        <circle cx="436" cy="203" r="8" fill="url(#rh-dark)" />
        <rect x="440" y="194" width="42" height="18" rx="9" fill="url(#rh-metal)" />
        <path d="M304 196 H 370 M 382 197 H 432 M 444 199 H 478" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
      </g>
      <motion.circle cx="486" cy="203" r="34" fill="url(#rh-tip)" animate={{ opacity: [0.55, 1, 0.55], r: [28, 36, 28] }} transition={{ duration: 3, repeat: Infinity }} />
    </svg>
  );
}

/** Right: a faceted glass shard glowing from inside, like hot metal leaving the forge. Original art. */
export function ForgeShard({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 520" className={className} aria-hidden>
      <defs>
        <linearGradient id="fs-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#CFFFF0" stopOpacity=".95" />
          <stop offset=".35" stopColor="#5FE3B4" stopOpacity=".85" />
          <stop offset=".7" stopColor="#1C7F62" stopOpacity=".85" />
          <stop offset="1" stopColor="#0B3328" stopOpacity=".95" />
        </linearGradient>
        <linearGradient id="fs-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".9" />
          <stop offset="1" stopColor="#14F195" stopOpacity=".2" />
        </linearGradient>
        <radialGradient id="fs-core" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#14F195" stopOpacity=".7" />
          <stop offset="1" stopColor="#14F195" stopOpacity="0" />
        </radialGradient>
        <filter id="fs-sh" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="-10" dy="18" stdDeviation="18" floodColor="#000" floodOpacity=".55" />
        </filter>
      </defs>
      <circle cx="250" cy="250" r="170" fill="url(#fs-core)" />
      <g filter="url(#fs-sh)">
        <path d="M420 60 C 300 70, 170 150, 96 300 C 150 232, 236 184, 330 170 C 290 220, 268 300, 300 420 C 330 300, 380 230, 420 200 Z" fill="url(#fs-glass)" />
        <path d="M420 60 C 300 70, 170 150, 96 300" fill="none" stroke="url(#fs-edge)" strokeWidth="3" />
        <path d="M330 170 C 290 220, 268 300, 300 420" fill="none" stroke="url(#fs-edge)" strokeWidth="2" />
        <path d="M200 190 L 330 170 M 260 132 L 300 196 M 160 246 L 250 210" stroke="#ffffff" strokeOpacity=".28" strokeWidth="2" />
        <path d="M150 232 C 210 180, 300 150, 400 120" fill="none" stroke="#ffffff" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />
      </g>
      {[[140, 330, 5], [380, 260, 4], [260, 440, 3.5], [190, 120, 3]].map(([x, y, r], i) => (
        <motion.circle key={i} cx={x} cy={y} r={r} fill="#14F195" animate={{ opacity: [0.2, 1, 0.2], y: [0, -10, 0] }} transition={{ duration: 3 + i, repeat: Infinity, delay: i * 0.6 }} />
      ))}
    </svg>
  );
}
