"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { palette, alpha } from "@/lib/palette";

interface RoyalPreloaderProps {
  onComplete?: () => void;
}

// The first 1.2s. Same maroon velvet and spotlight as the envelope screen behind it,
// so when this fades the velvet simply stays and the envelope rises into the light.
export default function RoyalPreloader({ onComplete }: RoyalPreloaderProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      if (onComplete) onComplete();
    }, 1200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          data-preloader
          className="pointer-events-auto fixed inset-0 z-[100000] flex select-none flex-col items-center justify-center"
          style={{
            backgroundColor: palette.velvet,
            backgroundImage: `radial-gradient(ellipse 75% 55% at 50% 46%, ${palette.velvetLift} 0%, ${palette.velvet} 55%, ${palette.velvetDeep} 100%)`,
          }}
        >
          <div className="relative z-10 flex flex-col items-center px-6 text-center">
            {/* gold monogram in two slow rings */}
            <div className="relative mb-7 flex h-28 w-28 items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border border-dashed"
                style={{ borderColor: alpha(palette.gold[400], 0.45) }}
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                className="absolute inset-2 rounded-full border"
                style={{ borderColor: alpha(palette.gold[300], 0.6) }}
              />
              <motion.span
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-3xl italic"
                style={{ color: palette.gold[300] }}
              >
                V<span className="mx-0.5 text-lg not-italic" style={{ color: palette.gold[500] }}>&amp;</span>R
              </motion.span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-2"
            >
              <p className="font-sanskrit text-base" style={{ color: palette.gold[300] }}>
                ॥ श्री गणेशाय नमः ॥
              </p>
              <p className="font-display text-2xl font-light italic" style={{ color: palette.ivory }}>
                Vinayak &amp; Ririn
              </p>
            </motion.div>

            {/* fine gold filament */}
            <div className="mt-8 h-px w-32 overflow-hidden" style={{ backgroundColor: alpha(palette.gold[300], 0.2) }}>
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 1.1, ease: "easeInOut", repeat: Infinity }}
                className="h-full w-1/2"
                style={{ background: `linear-gradient(90deg, transparent, ${palette.gold[300]}, transparent)` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
