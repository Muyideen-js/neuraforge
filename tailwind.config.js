/** @type {import('tailwindcss').Config} */
const v = (n) => `rgb(var(--c-${n}) / <alpha-value>)`;
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        surface: v("surface"),
        primary: v("primary"),
        accent: v("accent"),
        ink: v("text"),
        muted: v("muted"),
        up: "#14F195",
        down: "#F87171",
        warn: "#F5B544",
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        blink: { "0%,49%": { opacity: "1" }, "50%,100%": { opacity: "0" } },
        scan: { from: { transform: "translateY(-100%)" }, to: { transform: "translateY(100%)" } },
      },
      animation: {
        marquee: "marquee 50s linear infinite",
        spinslow: "spin 40s linear infinite",
        spinrev: "spin 60s linear infinite reverse",
        blink: "blink 1s step-end infinite",
        scan: "scan 3s linear infinite",
      },
    },
  },
  plugins: [],
};
