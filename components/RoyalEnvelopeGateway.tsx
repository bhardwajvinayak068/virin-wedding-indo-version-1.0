"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { motion, type PanInfo } from "framer-motion";
import { LotusIcon } from "@/components/ui/icons";
import { palette, alpha } from "@/lib/palette";

interface RoyalEnvelopeGatewayProps {
  /** The hero should start: the card's paper is still opening over it. */
  onUnseal: () => void;
  /** The envelope has fully faded out and can be removed from the page. */
  onDone: () => void;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
}

/*
  The envelope, one object on maroon velvet. Two gestures open it:
    1. pull (or tap) the silk thread: it unties and slides away
    2. tap the wax seal: it cracks in two, the flap folds back in 3D,
       the invitation card rises out, and its cream paper opens out to fill the screen,
       which is the hero's own paper, so there is no cut.
  Only transform, opacity and clip-path animate: smooth on mid-range phones.
*/

type Stage = "tied" | "untied" | "opening" | "rising" | "unfolding";

const SILK = [0.16, 1, 0.3, 1] as const;
const DOOR = [0.7, 0, 0.2, 1] as const;
const FALL = [0.5, 0, 0.75, 0] as const;

// Flap outline on the envelope photo, in % of the envelope box.
const FLAP = "polygon(0% 0%, 100% 0%, 100% 6%, 52.5% 29.2%, 49.5% 29.6%, 44.5% 28.4%, 0% 7%)";
const FRONT = "polygon(0% 7%, 44.5% 28.4%, 49.5% 29.6%, 52.5% 29.2%, 100% 6%, 100% 100%, 0% 100%)";
const SEAL_AT = { x: 49.5, y: 29 }; // the flap's tip
// Zig-zag crack through the seal
const CRACK_L = "polygon(0 0, 53% 0, 46% 20%, 56% 38%, 44% 58%, 55% 77%, 47% 100%, 0 100%)";
const CRACK_R = "polygon(53% 0, 100% 0, 100% 100%, 47% 100%, 55% 77%, 44% 58%, 56% 38%, 46% 20%)";

const GOLD_FOIL: CSSProperties = {
  backgroundImage: `linear-gradient(100deg, ${palette.gold[700]} 0%, ${palette.gold[400]} 30%, ${palette.leafPale} 45%, ${palette.gold[500]} 60%, ${palette.gold[800]} 100%)`,
  backgroundSize: "220% 100%",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

const DUST = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + (i % 2 ? 0.2 : -0.15);
  const r = 70 + (i % 4) * 22;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r - 20, s: 3 + (i % 3) * 2, d: (i % 5) * 0.03 };
});

const SPECKS = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 53 + 11) % 100}%`,
  dur: 9 + (i % 5) * 2,
  delay: (i % 6) * 0.9,
}));

export default function RoyalEnvelopeGateway({ onUnseal, onDone, isPlayingMusic, onToggleMusic }: RoyalEnvelopeGatewayProps) {
  const [stage, setStage] = useState<Stage>("tied");
  const [leaving, setLeaving] = useState(false);
  const [flapBehind, setFlapBehind] = useState(false);
  const timers = useRef<number[]>([]);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));

  const ctx = useCallback(() => {
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      audioRef.current ??= new AC();
      if (audioRef.current.state === "suspended") audioRef.current.resume();
      return audioRef.current;
    } catch {
      return null;
    }
  }, []);

  // A soft silk pluck when the thread comes undone
  const playPluck = useCallback(() => {
    const c = ctx();
    if (!c) return;
    const now = c.currentTime;
    [659.25, 987.77].forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, now + i * 0.06);
      g.gain.setValueAtTime(0, now + i * 0.06);
      g.gain.linearRampToValueAtTime(0.07, now + i * 0.06 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.9);
      o.connect(g).connect(c.destination);
      o.start(now + i * 0.06);
      o.stop(now + i * 0.06 + 1);
    });
  }, [ctx]);

  // Wax snap, then a five-note temple bell chord
  const playUnseal = useCallback(() => {
    const c = ctx();
    if (!c) return;
    const now = c.currentTime;
    const snap = c.createOscillator();
    const sg = c.createGain();
    snap.type = "triangle";
    snap.frequency.setValueAtTime(160, now);
    snap.frequency.exponentialRampToValueAtTime(32, now + 0.08);
    sg.gain.setValueAtTime(0.35, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    snap.connect(sg).connect(c.destination);
    snap.start(now);
    snap.stop(now + 0.09);
    [369.99, 466.16, 554.37, 739.99, 932.33].forEach((f, i) => {
      const t = now + 0.12 + i * 0.07;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + 2.3);
    });
  }, [ctx]);

  const untie = useCallback(() => {
    if (stage !== "tied") return;
    playPluck();
    setStage("untied");
  }, [stage, playPluck]);

  const open = useCallback(() => {
    if (stage !== "tied" && stage !== "untied") return;
    const lead = stage === "tied" ? 550 : 0; // a seal tap on a tied envelope unties it first
    if (stage === "tied") untie();
    later(lead, () => {
      playUnseal();
      setStage("opening");
      later(850, () => setFlapBehind(true)); // the flap passes the vertical, so it now sits behind the card
      later(1250, () => setStage("rising"));
      later(2450, () => setStage("unfolding"));
      later(2850, () => {
        onUnseal(); // hero starts while the paper is still opening, so there is no empty beat
        setLeaving(true); // fade out and stop catching taps
      });
      later(3400, onDone); // fully faded: the page removes the envelope
    });
  }, [stage, untie, playUnseal, onUnseal, onDone]);

  const onBowDrag = (_: unknown, info: PanInfo) => {
    if (Math.hypot(info.offset.x, info.offset.y) > 36) untie();
  };

  const cracked = stage === "opening" || stage === "rising" || stage === "unfolding";
  const flapOpen = cracked;
  const cardUp = stage === "rising" || stage === "unfolding";
  const untied = stage !== "tied";

  return (
    <motion.div
      data-gateway
      className={`fixed inset-0 z-50 flex select-none flex-col items-center justify-center gap-7 overflow-hidden px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-20 ${leaving ? "pointer-events-none" : ""}`}
      style={{
        backgroundColor: palette.velvet,
        backgroundImage: `radial-gradient(ellipse 75% 55% at 50% 46%, ${palette.velvetLift} 0%, ${palette.velvet} 55%, ${palette.velvetDeep} 100%)`,
      }}
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      // From the moment it starts fading, taps go straight to the page underneath.
      aria-hidden={leaving || undefined}
      data-leaving={leaving || undefined}
    >
      {/* drifting gold specks in the light */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {SPECKS.map((p, i) => (
          <motion.span
            key={i}
            className="absolute h-1 w-1 rounded-full"
            style={{ left: p.left, top: p.top, backgroundColor: palette.leafPale }}
            animate={{ y: [0, -40, 0], opacity: [0, 0.7, 0] }}
            transition={{ duration: p.dur, repeat: Infinity, ease: "easeInOut", delay: p.delay }}
          />
        ))}
      </div>

      {/* Top: blessing, and a small music control */}
      <div className="absolute inset-x-4 top-6 z-10 mx-auto flex max-w-md items-center justify-center">
        <motion.p
          className="inline-flex items-center gap-2 font-sanskrit text-base"
          style={{ color: palette.gold[300] }}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: SILK, delay: 0.3 }}
        >
          <LotusIcon className="h-4 w-4" />॥ श्री गणेशाय नमः ॥<LotusIcon className="h-4 w-4" />
        </motion.p>
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={isPlayingMusic ? "Mute shehnai" : "Play shehnai"}
          className="absolute right-0 flex h-11 w-11 items-center justify-center rounded-full border"
          style={{ borderColor: alpha(palette.gold[300], 0.45), color: palette.gold[300] }}
        >
          <span aria-hidden className="flex h-3.5 items-end gap-[3px]">
            {[0.45, 0.8, 0.6, 0.35].map((h, i) => (
              <span
                key={i}
                className={`w-0.5 origin-bottom rounded-full ${isPlayingMusic ? "animate-pulse" : ""}`}
                style={{ height: "100%", transform: `scaleY(${isPlayingMusic ? 0.4 + i * 0.18 : h})`, backgroundColor: palette.gold[300] }}
              />
            ))}
          </span>
        </button>
      </div>

      {/* The envelope */}
      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: cardUp ? 60 : 0, scale: 1 }}
        transition={{ duration: cardUp ? 1.3 : 1.4, ease: SILK, delay: cardUp ? 0 : 0.15 }}
      >
        <motion.div
          animate={untied ? { y: 0 } : { y: [0, -5, 0] }}
          transition={untied ? { duration: 0.4 } : { duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="relative"
          style={
            {
              "--w": "min(84vw, calc((100svh - 200px) * 0.659), 400px)",
              width: "var(--w)",
              aspectRatio: "625 / 949",
              perspective: "1400px",
            } as CSSProperties
          }
        >
          {/* soft contact shadow on the velvet */}
          <div aria-hidden className="absolute inset-x-[4%] -bottom-[2.5%] h-[5%] rounded-[50%] bg-black/55 blur-xl" />

          {/* inside of the envelope, seen once the flap lifts */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{ clipPath: FLAP, background: `linear-gradient(180deg, ${palette.envelopeInside} 0%, ${palette.parchment} 100%)`, zIndex: 1 }}
          />

          {/* the invitation card inside */}
          <motion.div
            className="absolute left-[7%] right-[7%] top-[5%] h-[86%] rounded-[3px] shadow-[0_-6px_20px_rgb(0_0_0_/_0.18)]"
            style={{ backgroundColor: palette.card, zIndex: 3 }}
            initial={{ y: "0%" }}
            animate={{ y: cardUp ? "-52%" : "0%" }}
            transition={{ duration: 1.3, ease: SILK }}
          >
            <div className="absolute inset-[5%] border" style={{ borderColor: alpha(palette.gold[400], 0.8) }}>
              <div className="absolute inset-[3px] border" style={{ borderColor: alpha(palette.gold[300], 0.6) }} />
            </div>
            <div className="relative flex h-1/2 flex-col items-center justify-center px-[10%] text-center">
              <p className="font-sanskrit leading-none" style={{ fontSize: "calc(var(--w) * 0.05)", color: palette.gold[700] }}>
                ॥ शुभ विवाह ॥
              </p>
              <p className="mt-[6%] font-display italic leading-[1.05]" style={{ fontSize: "calc(var(--w) * 0.1)", color: palette.gold[900] }}>
                Vinayak &amp; Ririn
              </p>
              <p className="mt-[5%] font-body uppercase tracking-[0.25em]" style={{ fontSize: "calc(var(--w) * 0.032)", color: palette.gold[700] }}>
                16 · January · 2027
              </p>
            </div>
          </motion.div>

          {/* front of the envelope */}
          <div aria-hidden className="absolute inset-0" style={{ clipPath: FRONT, zIndex: 4 }}>
            <Image src="/images/decor/envelope.webp" alt="" fill priority sizes="380px" className="object-fill" />
          </div>

          {/* names in gold foil on the front */}
          <div className="pointer-events-none absolute inset-x-0 top-[37%] text-center" style={{ zIndex: 5 }}>
            <motion.p
              className="font-display italic leading-[0.95]"
              style={{ ...GOLD_FOIL, fontSize: "calc(var(--w) * 0.155)" }}
              initial={{ backgroundPosition: "100% 0" }}
              animate={{ backgroundPosition: ["100% 0", "0% 0", "100% 0"] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            >
              Vinayak
              <span className="block not-italic leading-none" style={{ fontSize: "0.4em" }}>
                &amp;
              </span>
              Ririn
            </motion.p>
            <p
              className="mt-[4%] font-body uppercase tracking-[0.3em]"
              style={{ fontSize: "calc(var(--w) * 0.032)", color: palette.gold[700] }}
            >
              13 – 16 January 2027
            </p>
          </div>

          {/* the flap: folds back in 3D; its inside face is plain paper */}
          <motion.div
            aria-hidden
            className="absolute inset-0"
            style={{ transformOrigin: "50% 0%", transformStyle: "preserve-3d", zIndex: flapBehind ? 2 : 6 }}
            initial={{ rotateX: 0 }}
            animate={{ rotateX: flapOpen ? 178 : 0 }}
            transition={{ duration: 1.5, ease: DOOR, delay: flapOpen ? 0.2 : 0 }}
          >
            <div className="absolute inset-0" style={{ clipPath: FLAP, backfaceVisibility: "hidden" }}>
              <Image src="/images/decor/envelope.webp" alt="" fill priority sizes="380px" className="object-fill" />
            </div>
            <div
              className="absolute inset-0"
              style={{
                clipPath: FLAP,
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
                background: `linear-gradient(0deg, ${palette.envelopeInside}, ${palette.card})`,
              }}
            />
          </motion.div>

          {/* the silk thread: pull or tap the bow to untie */}
          <div className="absolute inset-x-[-38%] top-[68%] flex items-start" style={{ zIndex: 7 }}>
            <motion.div
              aria-hidden
              className="w-[41.3%]"
              animate={untied ? { x: "-70%", opacity: 0 } : { x: 0, opacity: 1 }}
              transition={{ duration: 0.9, ease: SILK }}
            >
              <Image src="/images/decor/thread-left.webp" alt="" width={826} height={345} sizes="200px" className="h-auto w-full" />
            </motion.div>
            <motion.button
              type="button"
              aria-label="Untie the silk thread"
              onClick={untie}
              disabled={untied}
              drag={!untied}
              dragSnapToOrigin
              dragElastic={0.5}
              dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
              onDrag={onBowDrag}
              className="relative w-[19.35%] cursor-grab touch-none active:cursor-grabbing"
              animate={untied ? { y: 90, rotate: 24, opacity: 0, scale: 0.8 } : { y: 0, rotate: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: SILK }}
            >
              <Image src="/images/decor/thread-bow.webp" alt="" width={387} height={345} sizes="100px" className="pointer-events-none h-auto w-full" />
            </motion.button>
            <motion.div
              aria-hidden
              className="w-[39.35%]"
              animate={untied ? { x: "70%", opacity: 0 } : { x: 0, opacity: 1 }}
              transition={{ duration: 0.9, ease: SILK }}
            >
              <Image src="/images/decor/thread-right.webp" alt="" width={787} height={345} sizes="200px" className="h-auto w-full" />
            </motion.div>
          </div>

          {/* the wax seal on the flap's tip */}
          <div
            className="absolute w-[34%] -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${SEAL_AT.x}%`, top: `${SEAL_AT.y}%`, aspectRatio: "1", zIndex: 8 }}
          >
            {/* breathing glow that invites the tap */}
            {!cracked && (
              <motion.span
                aria-hidden
                className="absolute inset-[8%] rounded-full"
                style={{ boxShadow: `0 0 28px 6px ${alpha(palette.leaf, 0.55)}` }}
                animate={{ opacity: untied ? [0.35, 1, 0.35] : [0.15, 0.45, 0.15] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
            <motion.button
              type="button"
              onClick={open}
              disabled={cracked}
              aria-label="Unseal Royal Wedding Invitation"
              className="relative block h-full w-full rounded-full"
              whileTap={cracked ? undefined : { scale: 0.9 }}
            >
              {(["L", "R"] as const).map((half) => (
                <motion.span
                  key={half}
                  aria-hidden
                  className="absolute inset-0"
                  style={{ clipPath: half === "L" ? CRACK_L : CRACK_R }}
                  animate={
                    cracked
                      ? { x: half === "L" ? -34 : 34, y: 120, rotate: half === "L" ? -28 : 28, opacity: 0 }
                      : { x: 0, y: 0, rotate: 0, opacity: 1 }
                  }
                  transition={cracked ? { duration: 1, ease: FALL, delay: 0.08 } : { duration: 0.3 }}
                >
                  <Image src="/images/royal-wax-seal.webp" alt="" fill sizes="120px" className="object-contain drop-shadow-[0_6px_10px_rgb(0_0_0_/_0.45)]" />
                </motion.span>
              ))}
              {/* a sweep of light across the wax, every few seconds */}
              {!cracked && (
                <span
                  aria-hidden
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    WebkitMaskImage: "url(/images/royal-wax-seal.webp)",
                    maskImage: "url(/images/royal-wax-seal.webp)",
                    WebkitMaskSize: "contain",
                    maskSize: "contain",
                    WebkitMaskRepeat: "no-repeat",
                    maskRepeat: "no-repeat",
                    WebkitMaskPosition: "center",
                    maskPosition: "center",
                  }}
                >
                  <motion.span
                    className="absolute inset-y-0 w-1/2"
                    style={{ background: "linear-gradient(100deg, transparent, rgb(255 246 214 / 0.55), transparent)" }}
                    initial={{ x: "-120%" }}
                    animate={{ x: ["-120%", "260%"] }}
                    transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 3.2, ease: "easeInOut", delay: 1.5 }}
                  />
                </span>
              )}
            </motion.button>
            {/* gold dust when the wax breaks */}
            {cracked &&
              DUST.map((d, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 rounded-full"
                  style={{ width: d.s, height: d.s, backgroundColor: i % 2 ? palette.leafPale : palette.leaf }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: d.x, y: d.y + 40, opacity: 0, scale: 0.4 }}
                  transition={{ duration: 1.1, ease: SILK, delay: d.d }}
                />
              ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Bottom: the one instruction, quietly */}
      <div className="relative z-10 h-12 text-center">
        <motion.p
          key={untied ? "seal" : "thread"}
          className="font-body text-sm uppercase tracking-[0.28em]"
          style={{ color: palette.gold[300] }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: cracked ? 0 : 1, y: 0 }}
          transition={{ duration: 0.8, ease: SILK, delay: untied ? 0.4 : 1.6 }}
        >
          {untied ? "Tap the seal to open" : "Pull the thread to untie"}
        </motion.p>
        {!untied && (
          <motion.span
            aria-hidden
            className="mx-auto mt-2 block h-5 w-px"
            style={{ backgroundColor: palette.gold[400] }}
            animate={{ scaleY: [0.2, 1, 0.2], opacity: [0.2, 0.9, 0.2], originY: 0 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          />
        )}
      </div>

      {/* The card's paper opens out to the whole screen: the hero is printed on this same paper */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20"
        style={{ backgroundColor: palette.paper }}
        initial={{ clipPath: "circle(0% at 50% 34%)" }}
        animate={{ clipPath: stage === "unfolding" ? "circle(150% at 50% 34%)" : "circle(0% at 50% 34%)" }}
        transition={{ duration: 0.95, ease: [0.65, 0, 0.35, 1] }}
      />
    </motion.div>
  );
}
