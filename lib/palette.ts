// The token block. Every colour on the site is declared here once.
// Tailwind (tailwind.config.ts), the canvases and inline styles all read from it,
// so no component carries a literal colour of its own.

export const palette = {
  // Surfaces & ink
  paper: "#FAF7F2",
  paper2: "#F5EFE6",
  parchment: "#E9DFD0",
  card: "#FFFDF9",
  ivory: "#F5EEDB",
  ink: "#2C2225",
  night: "#181214",
  nightWarm: "#24171A",
  shadowInk: "#462D14",

  // Velvet backdrop behind the envelope
  velvet: "#3A0F17",
  velvetLift: "#5A1A24",
  velvetDeep: "#1E070B",
  envelopeInside: "#E4D9C6",

  // Antique gold scale (replaces Tailwind's default amber)
  gold: {
    50: "#FBF7EE",
    100: "#F4EBD6",
    200: "#E9D9B4",
    300: "#DCC38C",
    400: "#CBA866",
    500: "#AE8540",
    600: "#8F6629",
    700: "#765222",
    800: "#5E401C",
    900: "#4A3218",
    950: "#2E1F10",
  },
  // Gold leaf on the wax seal and the envelope thread
  leaf: "#D4AF37",
  leafPale: "#FCE38A",
  leafDeep: "#96671C",

  // Accents with meaning
  sindoor: "#781D26", // the wedding day
  sindoorSoft: "#A8424E",
  rose: "#EBB9C3", // falling petals
  ember: "#B5562B", // Lohri fire
  emberInk: "#A24A22",
  henna: "#6B7F45", // Mehndi
  hennaInk: "#55663A",
} as const;

/** A palette colour at a given opacity, as a CSS colour string. */
export function alpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${a})`;
}
