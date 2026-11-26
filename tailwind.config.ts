import type { Config } from "tailwindcss";
import { palette as p, alpha } from "./lib/palette";

// Every colour, shadow and gradient here comes from lib/palette.ts,
// the site's single token block. Components never write a colour literal.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: p.paper,
        "paper-2": p.paper2,
        parchment: p.parchment,
        card: p.card,
        ivory: p.ivory,
        ink: p.ink,
        night: { DEFAULT: p.night, warm: p.nightWarm },
        // Antique gold replaces Tailwind's default amber everywhere.
        amber: p.gold,
        leaf: { DEFAULT: p.leaf, pale: p.leafPale, deep: p.leafDeep },
        sindoor: { DEFAULT: p.sindoor, soft: p.sindoorSoft },
        rose: p.rose,
        ember: { DEFAULT: p.ember, ink: p.emberInk },
        henna: { DEFAULT: p.henna, ink: p.hennaInk },
      },
      fontFamily: {
        // Three typefaces, one job each:
        //   display  → Playfair Display (headings only)
        //   body     → Jost (copy, labels, buttons)
        //   sanskrit → Rozha One (Devanagari lines only)
        //   numeral  → Tiro Devanagari Hindi italic (timeline day numerals only)
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        sanskrit: ["var(--font-rozha)", "serif"],
        numeral: ["var(--font-tiro)", "var(--font-rozha)", "serif"],
        serif: ["var(--font-display)", "serif"],
      },
      boxShadow: {
        paper: `0 1px 0 ${alpha(p.card, 0.7)} inset, 0 18px 40px -18px ${alpha(p.shadowInk, 0.28)}`,
        arch: `0 35px 80px -20px ${alpha(p.shadowInk, 0.4)}`,
        envelope: `0 35px 90px -15px ${alpha(p.shadowInk, 0.48)}`,
        lift: `0 8px 25px ${alpha(p.shadowInk, 0.1)}`,
        fold: `0 -8px 25px ${alpha(p.shadowInk, 0.18)}`,
        flap: `0 10px 30px ${alpha(p.shadowInk, 0.3)}`,
      },
      dropShadow: {
        seal: [`0 12px 22px ${alpha(p.shadowInk, 0.45)}`, `0 0 20px ${alpha(p.leaf, 0.5)}`],
      },
      backgroundImage: {
        "hero-halo": `radial-gradient(ellipse at 70% 40%, ${p.card} 0%, ${p.paper2} 55%, ${p.parchment} 100%)`,
        "gateway-halo": `radial-gradient(circle 850px at 50% 48%, ${alpha(p.card, 0.35)} 0%, ${alpha(p.card, 0.7)} 60%, ${alpha(p.paper2, 0.92)} 100%)`,
        "gateway-flash": `radial-gradient(circle at center, ${alpha(p.card, 0.98)}, ${alpha(p.leaf, 0.5)} 40%, transparent 75%)`,
        "preloader-halo": `radial-gradient(circle at center, ${alpha(p.card, 0.85)} 0%, ${alpha(p.paper2, 0.7)} 60%, ${alpha(p.parchment, 0.9)} 100%)`,
        "gold-thread": `repeating-linear-gradient(90deg, ${p.leafDeep} 0px, ${p.leafPale} 4px, ${p.leaf} 8px, ${p.leafDeep} 12px)`,
      },
    },
  },
  plugins: [],
};

export default config;
