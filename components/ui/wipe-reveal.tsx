"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Unrolls a photo left to right as it scrolls into view, like opening a patrika.
 * Tied to scroll position, so it works the same with a thumb flick on a phone.
 * The reveal finishes while the photo is still in the lower half of the screen,
 * so guests on small screens never look at a half-hidden picture for long.
 * With reduced motion the photo simply shows.
 */
export function WipeReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.98", "start 0.45"] });
  const clipPath = useTransform(scrollYProgress, [0, 1], ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);

  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { clipPath }}>
      <motion.div className="absolute inset-0" style={reduce ? undefined : { scale }}>
        {children}
      </motion.div>
    </motion.div>
  );
}
