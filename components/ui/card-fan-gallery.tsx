"use client";

import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";

export interface FanGalleryItem {
  src: string;
  title: string;
  caption: string;
}

interface CardFanGalleryProps {
  items: FanGalleryItem[];
  /** Called on every navigation (arrow, swipe, dot or card tap), e.g. for a sound cue. */
  onNavigate?: () => void;
}

// Cards further than this from the centre are hidden.
const MAX_OFFSET = 2;
const SWIPE_THRESHOLD = 50;

/**
 * Signed distance of card i from the centre card on a looping ring,
 * in the range [-floor(n/2), ceil(n/2) - 1].
 */
function ringOffset(i: number, center: number, n: number) {
  const half = Math.floor(n / 2);
  return ((i - center + n + half) % n) - half;
}

export default function CardFanGallery({ items, onNavigate }: CardFanGalleryProps) {
  const n = items.length;
  const [center, setCenter] = useState(0);
  const [isWide, setIsWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const wrap = useCallback((i: number) => ((i % n) + n) % n, [n]);
  const goTo = useCallback(
    (index: number) => {
      setCenter(wrap(index));
      onNavigate?.();
    },
    [wrap, onNavigate]
  );
  const step = useCallback(
    (delta: number) => {
      setCenter((c) => wrap(c + delta));
      onNavigate?.();
    },
    [wrap, onNavigate]
  );
  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_THRESHOLD) next();
    else if (info.offset.x > SWIPE_THRESHOLD) prev();
  };

  if (!n) return null;

  // Horizontal spread per step, as % of card width. Tighter on phones so side cards peek.
  const spread = isWide ? 62 : 36;
  const active = items[center];

  return (
    <div
      className="relative w-full select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="Photo gallery"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      {/* Fan stage — clipped so off-stage cards never cause horizontal page scroll */}
      <div className="relative mx-auto w-full overflow-x-clip py-6 [--card-w:min(62vw,300px)]">
        {/* Spacer sets the stage height from the card size */}
        <div aria-hidden className="invisible mx-auto w-[var(--card-w)] p-3">
          <div className="aspect-[3/4] w-full" />
        </div>

        {items.map((item, i) => {
          const offset = ringOffset(i, center, n);
          const dist = Math.abs(offset);
          const hidden = dist > MAX_OFFSET;
          const isCenter = offset === 0;

          return (
            <motion.div
              key={item.src}
              className="absolute left-1/2 top-6 w-[var(--card-w)] -ml-[calc(var(--card-w)/2)]"
              initial={false}
              animate={{
                x: `${offset * spread}%`,
                y: dist * dist * 6,
                rotate: offset * 7,
                scale: 1 - dist * 0.08,
                opacity: hidden ? 0 : 1,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 30, mass: 0.9 }}
              style={{ zIndex: 10 - dist, pointerEvents: hidden ? "none" : "auto" }}
              drag={isCenter ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.35}
              onDragEnd={isCenter ? onDragEnd : undefined}
              aria-hidden={hidden}
            >
              <button
                type="button"
                tabIndex={isCenter || hidden ? -1 : 0}
                onClick={() => !isCenter && goTo(i)}
                aria-label={isCenter ? undefined : `Show ${item.title}`}
                className={`block w-full rounded-3xl border border-amber-400/40 bg-card p-3 text-left shadow-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700 ${
                  isCenter ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
                }`}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-amber-200/50 bg-paper">
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    sizes="300px"
                    quality={80}
                    draggable={false}
                    className="pointer-events-none object-cover"
                  />
                  {!isCenter && <div className="absolute inset-0 bg-paper/25" />}
                </div>
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Caption for the centre card */}
      <div className="mx-auto mt-4 min-h-[4.5rem] max-w-sm px-6 text-center" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.src}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <h3 className="font-display text-xl font-semibold text-ink">{active.title}</h3>
            <p className="mt-1 font-body text-sm text-ink/70">{active.caption}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous photograph"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-400/80 bg-card text-amber-900 shadow-md transition-colors hover:border-amber-600 hover:bg-amber-100 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="flex items-center gap-1">
          {items.map((item, i) => (
            <button
              key={item.src}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Photo ${i + 1} of ${n}: ${item.title}`}
              aria-current={i === center}
              className="flex h-11 w-6 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-700"
            >
              <span
                className={`block h-2 w-5 rounded-full transition-[transform,background-color] duration-300 ${
                  i === center ? "scale-x-100 bg-amber-700" : "scale-x-[0.4] bg-amber-700/25"
                }`}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next photograph"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-400/80 bg-card text-amber-900 shadow-md transition-colors hover:border-amber-600 hover:bg-amber-100 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <p className="mt-3 text-center font-body text-sm text-ink/70">
        0{center + 1} / 0{n}
      </p>
    </div>
  );
}
