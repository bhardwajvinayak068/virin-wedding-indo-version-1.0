"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { LotusIcon } from "@/components/ui/icons";

// The hero's opening sequence after the envelope opens. Every piece takes `show`
// (the unsealed state) and a `delay`, so the page conducts them like an orchestra:
// toran, lanterns, names, doors, flowers, then the details.
// Only transform, opacity and clip-path move, so it stays smooth on mid-range phones.
// Under "reduce motion" framer-motion skips the movement and shows the end state.

const SILK = [0.16, 1, 0.3, 1] as const; // starts sure, settles slowly
const INK = [0.6, 0.05, 0.3, 1] as const; // a pen stroke: hesitant start, steady draw
const DOOR = [0.7, 0, 0.2, 1] as const; // heavy doors: slow to start, glide open

/** The toran drops in on its string and then breathes in a faint breeze. */
export function Toran({ show, className = "" }: { show: boolean; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none select-none ${className}`}>
      <motion.div
        initial={{ y: "-110%" }}
        animate={{ y: show ? "0%" : "-110%" }}
        transition={{ type: "spring", stiffness: 80, damping: 13, mass: 1.1, delay: show ? 0.1 : 0 }}
      >
        <motion.div
          style={{ transformOrigin: "50% 0%" }}
          animate={show ? { rotate: [0, 0.35, 0, -0.35, 0] } : { rotate: 0 }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2.4 }}
        >
          <Image
            src="/images/decor/toran.webp"
            alt=""
            width={1600}
            height={302}
            priority
            sizes="(min-width: 1024px) 960px, 100vw"
            className="h-auto w-full drop-shadow-[0_10px_12px_rgb(70_45_20_/_0.18)]"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * A lantern lowered on its chain: it drops, swings with weight, slows to rest,
 * then keeps a slow pendulum sway. The candle flickers inside.
 */
export function HangingLantern({
  show,
  delay = 0,
  className = "",
  chainClass = "h-36",
  lanternClass = "h-20",
  sizes = "48px",
  swingFrom = -7,
}: {
  show: boolean;
  delay?: number;
  className?: string;
  chainClass?: string;
  lanternClass?: string;
  sizes?: string;
  swingFrom?: number;
}) {
  const s = swingFrom;
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute top-0 z-10 flex-col items-center ${className}`}
      initial={{ y: "-105%" }}
      animate={{ y: show ? "0%" : "-105%" }}
      transition={{ type: "spring", stiffness: 60, damping: 11, mass: 1.2, delay: show ? delay : 0 }}
    >
      {/* damped swing after the drop */}
      <motion.div
        className="flex flex-col items-center"
        style={{ transformOrigin: "50% 0%" }}
        animate={show ? { rotate: [0, s, -s * 0.66, s * 0.4, -s * 0.22, s * 0.1, 0] } : { rotate: 0 }}
        transition={{ duration: 3.4, ease: "easeOut", delay: show ? delay + 0.35 : 0 }}
      >
        {/* slow pendulum that never stops */}
        <motion.div
          className="flex flex-col items-center"
          style={{ transformOrigin: "50% 0%" }}
          animate={show ? { rotate: [0, 1.3, 0, -1.3, 0] } : { rotate: 0 }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: delay + 3.8 }}
        >
          <span className={`w-px bg-amber-600/70 ${chainClass}`} />
          <div className="relative -mt-1">
            <Image
              src="/images/decor/lantern.webp"
              alt=""
              width={331}
              height={700}
              sizes={sizes}
              className={`w-auto select-none drop-shadow-[0_12px_14px_rgb(70_45_20_/_0.22)] ${lanternClass}`}
            />
            {/* candle glow: warm light that breathes and flickers */}
            <motion.span
              className="absolute left-1/2 top-[50%] h-[42%] w-[150%] -translate-x-1/2 rounded-full mix-blend-screen"
              style={{
                background:
                  "radial-gradient(closest-side, rgb(255 222 150 / 0.95), rgb(255 186 96 / 0.4) 50%, transparent 100%)",
              }}
              initial={{ opacity: 0 }}
              animate={show ? { opacity: [0.45, 0.9, 0.6, 1, 0.55, 0.85, 0.5] } : { opacity: 0 }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: delay + 0.8 }}
            />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** A name written in: a mask travels along the line like a pen, the ink sharpens as it lands. */
export function InkLine({ show, delay = 0, children, className = "" }: { show: boolean; delay?: number; children: ReactNode; className?: string }) {
  return (
    <motion.span
      className={`block ${className}`}
      initial={{ clipPath: "inset(-15% 102% -25% -6%)", filter: "blur(6px)", opacity: 0.5 }}
      animate={
        show
          ? { clipPath: "inset(-15% -12% -25% -6%)", filter: "blur(0px)", opacity: 1 }
          : { clipPath: "inset(-15% 102% -25% -6%)", filter: "blur(6px)", opacity: 0.5 }
      }
      transition={{
        clipPath: { duration: 1.25, ease: INK, delay: show ? delay : 0 },
        filter: { duration: 1.1, ease: SILK, delay: show ? delay + 0.25 : 0 },
        opacity: { duration: 0.6, delay: show ? delay : 0 },
      }}
    >
      {children}
    </motion.span>
  );
}

/** Fade and rise into place; used for the blessing line and the details under the photo. */
export function Rise({ show, delay = 0, children, className = "" }: { show: boolean; delay?: number; children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={{ duration: 1.1, ease: SILK, delay: show ? delay : 0 }}
    >
      {children}
    </motion.div>
  );
}

/** Two temple doors over the arch photo that swing open from the centre. */
export function ArchDoors({ show, delay = 0 }: { show: boolean; delay?: number }) {
  return (
    <>
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 z-30 w-1/2 overflow-hidden bg-card ${
            side === "left" ? "left-0 origin-left" : "right-0 origin-right"
          }`}
          style={{ backfaceVisibility: "hidden" }}
          initial={{ rotateY: 0 }}
          animate={{ rotateY: show ? (side === "left" ? -104 : 104) : 0 }}
          transition={{ duration: 1.6, ease: DOOR, delay: show ? delay : 0 }}
        >
          <Image src="/images/decor/paper-gold.webp" alt="" fill sizes="220px" className="object-cover opacity-90" />
          <div className={`absolute inset-3 border border-amber-400/70 ${side === "left" ? "border-r-0" : "border-l-0"}`} />
          <div className={`absolute inset-y-0 w-px bg-amber-500/80 ${side === "left" ? "right-0" : "left-0"}`} />
          <LotusIcon
            className={`absolute top-1/2 h-6 w-6 -translate-y-1/2 text-amber-600 ${side === "left" ? "-right-3" : "-left-3"}`}
          />
        </motion.div>
      ))}
    </>
  );
}
