"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

// Cut-out flowers used as decoration around sections. Always decorative:
// empty alt, hidden from assistive tech, never catches pointer events.
const FLOWERS = {
  bouquet: { src: "/images/decor/bouquet-cut.webp", width: 900, height: 634 },
  peony: { src: "/images/decor/peony.webp", width: 520, height: 505 },
} as const;

type Props = {
  kind?: keyof typeof FLOWERS;
  /** Position, size, rotation and flip. Lives on an outer wrapper so it never fights the motion. */
  className?: string;
  sizes?: string;
  /** Controlled entrance (hero, after the envelope opens). Omit to bloom when scrolled into view. */
  show?: boolean;
  delay?: number;
  /** Scroll parallax strength. Foreground flowers drift faster than the page, which gives it layers. */
  depth?: number;
};

const SILK = [0.16, 1, 0.3, 1] as const;

export function Bloom({ kind = "bouquet", className = "", sizes = "320px", show, delay = 0, depth = 0.6 }: Props) {
  const f = FLOWERS[kind];
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [depth * 48, depth * -48]);

  const variants = {
    hidden: { opacity: 0, scale: 0.78, rotate: -9 },
    shown: { opacity: 1, scale: 1, rotate: 0 },
  };

  return (
    <div aria-hidden className={`pointer-events-none select-none ${className}`}>
      <motion.div
        ref={ref}
        style={{ y }}
        variants={variants}
        initial="hidden"
        animate={show === undefined ? undefined : show ? "shown" : "hidden"}
        whileInView={show === undefined ? "shown" : undefined}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 1.4, ease: SILK, delay }}
      >
        <Image
          src={f.src}
          alt=""
          width={f.width}
          height={f.height}
          sizes={sizes}
          className="h-auto w-full drop-shadow-[0_14px_18px_rgb(70_45_20_/_0.18)]"
        />
      </motion.div>
    </div>
  );
}
