"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

// Hand-painted watercolour vines used across the whole site, so every section
// reads as one painting. Always decorative: empty alt, hidden from assistive tech,
// never catches pointer events.
//
// Corner pieces are painted growing from their top-left corner; flip them with
// -scale-x-100 / -scale-y-100 / rotate-180 on className to anchor another corner.
const VINES = {
  roses: { src: "/images/decor/vine-roses.webp", width: 830, height: 822, grow: "corner" },
  gold: { src: "/images/decor/vine-gold.webp", width: 800, height: 698, grow: "corner" },
  leaves: { src: "/images/decor/vine-leaves.webp", width: 672, height: 700, grow: "corner" },
  strand: { src: "/images/decor/vine-strand.webp", width: 325, height: 1672, grow: "down" },
} as const;

type Props = {
  kind?: keyof typeof VINES;
  /** Position, size, rotation and flip. Lives on an outer wrapper so it never fights the motion. */
  className?: string;
  sizes?: string;
  /** Controlled entrance (hero, after the envelope opens). Omit to grow in when scrolled into view. */
  show?: boolean;
  delay?: number;
  /** Scroll parallax strength. */
  depth?: number;
};

const GROW = [0.33, 0, 0.2, 1] as const; // a stem lengthening: slow start, steady reach

export function Bloom({ kind = "roses", className = "", sizes = "320px", show, delay = 0, depth = 0.4 }: Props) {
  const v = VINES[kind];
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [depth * 40, depth * -40]);

  // grows from its anchor: along the diagonal for corners, top to bottom for the hanging strand
  const hiddenClip = v.grow === "down" ? "inset(0% 0% 100% 0%)" : "inset(0% 100% 100% 0%)";
  const variants = {
    hidden: { clipPath: hiddenClip, opacity: 0 },
    shown: { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 },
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
        transition={{ clipPath: { duration: 2.4, ease: GROW, delay }, opacity: { duration: 0.8, delay } }}
      >
        {/* a breath of air through the vine, pivoting at its anchor */}
        <motion.div
          style={{ transformOrigin: v.grow === "down" ? "50% 0%" : "0% 0%" }}
          animate={{ rotate: [0, 1.2, 0, -0.8, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: delay + 2.4 }}
        >
          <Image src={v.src} alt="" width={v.width} height={v.height} sizes={sizes} className="h-auto w-full" />
        </motion.div>
      </motion.div>
    </div>
  );
}
