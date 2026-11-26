// One hand-drawn line-icon set for the invitation.
// 24×24 grid, 1.5px stroke, round caps, currentColor — so every icon
// matches in weight and takes the surrounding text colour.

type IconProps = React.SVGProps<SVGSVGElement>;

const base: IconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

/** Lotus — purity and auspicious beginnings. */
export function LotusIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 5c2 2.2 3 4.6 3 7.2 0 2.6-1.3 4.7-3 5.8-1.7-1.1-3-3.2-3-5.8C9 9.6 10 7.2 12 5Z" />
      <path d="M9.2 9.2C7 8.6 4.8 9 3 10.2c.9 3.6 3.9 6.6 7.6 7.4" />
      <path d="M14.8 9.2c2.2-.6 4.4-.2 6.2 1-.9 3.6-3.9 6.6-7.6 7.4" />
      <path d="M4 19.5c2.5-1 5.2-1.5 8-1.5s5.5.5 8 1.5" />
    </svg>
  );
}

/** Diya — the oil lamp lit for every ceremony. */
export function DiyaIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3.5c1.4 1.6 2 2.9 2 4 0 1.2-.9 2-2 2s-2-.8-2-2c0-1.1.6-2.4 2-4Z" />
      <path d="M3.5 13h17c-.6 3.4-4.2 6-8.5 6s-7.9-2.6-8.5-6Z" />
      <path d="M12 9.5V13" />
    </svg>
  );
}

/** Arch — the venue / palace gateway. */
export function ArchIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 20V10a7 7 0 0 1 14 0v10" />
      <path d="M9 20v-8a3 3 0 0 1 6 0v8" />
      <path d="M3.5 20h17" />
    </svg>
  );
}

/** Small four-point star used as a divider ornament. */
export function SparkIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 4c.6 4.2 1.8 5.4 6 6-4.2.6-5.4 1.8-6 6-.6-4.2-1.8-5.4-6-6 4.2-.6 5.4-1.8 6-6Z" />
    </svg>
  );
}
