"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import Lenis from "lenis";
import CustomCursor from "@/components/CustomCursor";
import RoyalPreloader from "@/components/RoyalPreloader";
import RoyalEnvelopeGateway from "@/components/RoyalEnvelopeGateway";
import CardFanGallery from "@/components/ui/card-fan-gallery";
import { Bloom } from "@/components/ui/bloom";
import { WipeReveal } from "@/components/ui/wipe-reveal";
import { Toran, HangingLantern, InkLine, Rise } from "@/components/ui/hero-motion";
import { LotusIcon, ArchIcon, SparkIcon, DiyaIcon } from "@/components/ui/icons";
import { palette, alpha } from "@/lib/palette";


// ==========================================
// SACRED CEREMONIES & 4-DAY ROYAL TIMELINE
// ==========================================
const CEREMONIES = [
  {
    step: "01",
    day: "१३",
    thread: palette.ember,
    tone: palette.emberInk,
    date: "Tuesday, 13th Jan 2027",
    time: "06:30 PM Onwards",
    title: "The Royal Lohri Celebration",
    sanskrit: "लोहड़ी उत्सव एवं अग्नि पूजन",
    when: "13 Jan, 6:30 PM",
    desc: "Bonfire, rewri and peanuts, giddha and bhangra.",
    badge: "Day 1, Lohri eve",
  },
  {
    step: "02",
    day: "१४",
    thread: palette.henna,
    tone: palette.hennaInk,
    date: "Wednesday, 14th Jan 2027",
    time: "05:00 PM Onwards",
    title: "Mehndi & Sangeet Utsav",
    sanskrit: "मेहंदी एवं संगीत उत्सव",
    when: "14 Jan, 5:00 PM",
    desc: "Bridal henna, dhol, family performances and a Punjabi feast.",
    badge: "Day 2, Mehndi & Sangeet",
  },
  {
    step: "03",
    day: "१५",
    thread: palette.gold[500],
    tone: palette.gold[700],
    date: "Thursday, 15th Jan 2027",
    time: "08:00 PM - Late Night",
    title: "The Auspicious Jaggo Night",
    sanskrit: "शाही जग्गो महोत्सव",
    when: "15 Jan, 8:00 PM",
    desc: "The lit brass Jaggo carried through Patti, singing all night.",
    badge: "Day 3, Jaggo night",
  },
  {
    step: "04",
    day: "१६",
    thread: palette.sindoor,
    tone: palette.sindoor,
    date: "Saturday, 16th Jan 2027",
    time: "07:30 PM – 03:00 AM",
    title: "Shubh Vivah & the Wedding Night",
    sanskrit: "शुभ विवाह एवं भव्य रात्रि स्वागत समारोह",
    when: "16 Jan, 7:30 PM – 3:00 AM",
    desc: "Baraat, Jaimala and the Vedic pheras, then the feast and dancing until 3 AM.",
    badge: "Day 4, Wedding & night party",
  },
];

// Petals for the RSVP thank-you card: rose and marigold, fixed so every render matches.
const RSVP_PETALS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 61 + 7) % 96}%`,
  w: 9 + (i % 4) * 3,
  r: (i * 47) % 360,
  d: 3.2 + (i % 5) * 0.5,
  delay: 0.15 + (i % 8) * 0.22,
  c: i % 3 === 0 ? palette.gold[400] : i % 3 === 1 ? palette.rose : palette.ember,
}));

const CONTACTS = [
  {
    name: "Vinayak Bhardwaj",
    role: "The groom",
    display: "+60 18-230 2045",
    tel: "+60182302045",
    waText: "Namaste Vinayak! Looking forward to the royal wedding celebrations.",
  },
  { name: "Ronki Lal", role: "Father of the groom", display: "+91 98145 29644", tel: "+919814529644", waText: "" },
  { name: "Geeta Sharma", role: "Mother of the groom", display: "+91 82647 80087", tel: "+918264780087", waText: "" },
];

const GALLERY = [
  { src: "/gallery/movement-1.webp", title: "First Light", caption: "Where our journey quietly began" },
  { src: "/gallery/movement-2.webp", title: "Golden Hour Glow", caption: "Sunsets shared in quiet laughter" },
  { src: "/gallery/movement-3.webp", title: "Serenade in Red", caption: "Celebrating sacred tradition & elegance" },
  { src: "/gallery/movement-4.webp", title: "Whispers & Promises", caption: "Moments meant to last a lifetime" },
  { src: "/gallery/movement-5.webp", title: "Embrace of Tomorrow", caption: "Two hearts beating in harmony" },
  { src: "/gallery/movement-6.webp", title: "The Celebration", caption: "Ready for our cherished union" },
];

// Helper Component: Editorial Masked Split-Text Reveal
function MaskedHeading({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-20px" }}
      className="overflow-hidden"
    >
      <motion.div
        variants={{
          hidden: { y: "115%", opacity: 0 },
          visible: { y: "0%", opacity: 1 },
        }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

const WEDDING_TIMESTAMP = new Date("2027-01-16T19:30:00+05:30").getTime();

export default function MasterWeddingWebsite() {
  // Opening State (Pinterest Diagonal Flaps Unboxing & Royal Envelope Gateway)
  const [isUnsealed, setIsUnsealed] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [flash, setFlash] = useState(false);

  // Parallax Tilt & Dynamic 24K Specular Sheen for Invitation Card
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [lightPos, setLightPos] = useState({ x: 50, y: 50 });
  const [sealGlint, setSealGlint] = useState({ x: 40, y: 40 });

  const cardRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Active Burst Particles (Wax fracture shards & celebration marigolds)
  const burstParticlesRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    rot: number;
    vRot: number;
    opacity: number;
    color: string;
    isShard: boolean;
    life: number;
    maxLife: number;
  }[]>([]);

  // Audio & Gallery
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP Form State
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpAttending, setRsvpAttending] = useState<"yes" | "no">("yes");
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [weddingLit, setWeddingLit] = useState(false);
  const [copiedHashtag, setCopiedHashtag] = useState(false);

  // RSVP replies go to Vinayak's WhatsApp, pre-filled; the guest taps Send.
  const RSVP_WHATSAPP = "60182302045";
  const rsvpWhatsAppUrl = `https://wa.me/${RSVP_WHATSAPP}?text=${encodeURIComponent(
    [
      "Namaste Vinayak! RSVP for Vinayak & Ririn's wedding",
      "",
      `Name: ${rsvpName.trim()}`,
      rsvpAttending === "yes"
        ? `Attending: Joyfully accepts (${rsvpGuests} ${rsvpGuests === 1 ? "guest" : "guests"})`
        : "Attending: Regretfully declines",
      ...(rsvpMessage.trim() ? ["", `Blessing: ${rsvpMessage.trim()}`] : []),
    ].join("\n")
  )}`;

  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // ==========================================
  // LENIS INERTIAL LUXURY SMOOTH SCROLL (DESKTOP)
  // ==========================================
  useEffect(() => {
    // On touch mobile screens, native 120Hz iOS/Android inertia is vastly smoother
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Countdown timer
  useEffect(() => {
    function updateCountdown() {
      const diff = Math.max(0, WEDDING_TIMESTAMP - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  // ==========================================
  // AMBIENT GOLDEN DUST & ROSE PETAL CANVAS (WITH BURST PHYSICS)
  // ==========================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Particles: Golden stardust + soft rose petals
    interface Particle {
      x: number;
      y: number;
      size: number;
      vx: number;
      vy: number;
      rot: number;
      vRot: number;
      opacity: number;
      isPetal: boolean;
    }

    const particles: Particle[] = Array.from({ length: 32 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: i % 3 === 0 ? Math.random() * 8 + 6 : Math.random() * 2.5 + 1,
      vx: (Math.random() - 0.5) * 0.4,
      vy: i % 3 === 0 ? Math.random() * 0.5 + 0.3 : (Math.random() - 0.5) * 0.3 - 0.2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.02,
      opacity: Math.random() * 0.5 + 0.2,
      isPetal: i % 3 === 0,
    }));

    function render() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // 1. Ambient Golden Dust & Soft Petals
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y > height + 20) p.y = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.x < -20) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.isPetal) {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.7, p.size * 1.3, 0, 0, Math.PI * 2);
          ctx.fillStyle = alpha(palette.rose, p.opacity * 0.6);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fillStyle = alpha(palette.leaf, p.opacity * 0.9);
          ctx.fill();
        }
        ctx.restore();
      });

      // 2. Dynamic Physical Bursts (Wax Fracture Micro-Shards & Marigold Petals)
      const currentBurst = burstParticlesRef.current;
      for (let i = currentBurst.length - 1; i >= 0; i--) {
        const bp = currentBurst[i];
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.rot += bp.vRot;
        bp.life++;
        bp.vy += bp.isShard ? 0.24 : 0.09; // gravity
        bp.vx *= 0.96; // air drag
        bp.opacity = Math.max(0, 1 - bp.life / bp.maxLife);

        if (bp.opacity <= 0 || bp.y > height + 40) {
          currentBurst.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(bp.x, bp.y);
        ctx.rotate(bp.rot);
        ctx.fillStyle = bp.color;
        ctx.globalAlpha = bp.opacity;

        if (bp.isShard) {
          // Sharp angular physical golden wax shard
          ctx.beginPath();
          ctx.moveTo(-bp.size, -bp.size * 0.6);
          ctx.lineTo(bp.size * 0.8, -bp.size);
          ctx.lineTo(bp.size, bp.size * 0.8);
          ctx.lineTo(-bp.size * 0.4, bp.size);
          ctx.closePath();
          ctx.shadowColor = palette.leaf;
          ctx.shadowBlur = 8;
          ctx.fill();
        } else {
          // Auspicious Marigold / Rose petal
          ctx.beginPath();
          ctx.ellipse(0, 0, bp.size * 0.8, bp.size * 1.4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    }
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Trigger: 38 Golden Wax Shards on Unsealing
  const triggerWaxFracture = useCallback((cx: number, cy: number) => {
    const burst: any[] = [];
    const colors = [palette.gold[200], palette.gold[400], palette.gold[500], palette.gold[300], palette.card, palette.gold[600]];
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.4;
      const speed = 4 + Math.random() * 8.5;
      burst.push({
        x: cx + (Math.random() - 0.5) * 20,
        y: cy + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        size: Math.random() * 6 + 3,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.35,
        opacity: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        isShard: true,
        life: 0,
        maxLife: Math.floor(Math.random() * 25 + 50),
      });
    }
    burstParticlesRef.current.push(...burst);
  }, []);

  // Trigger: Auspicious Marigold & Rose Shower on Blessing / RSVP
  const triggerCelebrationShower = useCallback(() => {
    const burst: any[] = [];
    const colors = [palette.gold[400], palette.gold[500], palette.gold[600], palette.gold[200], palette.sindoor, palette.sindoorSoft];
    const width = typeof window !== "undefined" ? window.innerWidth : 1200;
    for (let i = 0; i < 48; i++) {
      burst.push({
        x: Math.random() * width,
        y: -15 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 2,
        vy: 1.5 + Math.random() * 3,
        size: Math.random() * 7 + 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.08,
        opacity: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        isShard: false,
        life: 0,
        maxLife: Math.floor(Math.random() * 60 + 110),
      });
    }
    burstParticlesRef.current.push(...burst);
  }, []);

  // Web Audio Chime Synthesis (Tactile wax snap + 5-note sacred temple chime)
  const playSacredUnsealSound = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;

      // Tactile physical wax fracture snap
      const snap = ctx.createOscillator();
      const snapG = ctx.createGain();
      snap.type = "triangle";
      snap.frequency.setValueAtTime(260, now);
      snap.frequency.exponentialRampToValueAtTime(35, now + 0.07);
      snapG.gain.setValueAtTime(0.4, now);
      snapG.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      snap.connect(snapG);
      snapG.connect(ctx.destination);
      snap.start(now);
      snap.stop(now + 0.08);

      // Pentatonic temple bell chord
      [369.99, 466.16, 554.37, 739.99, 932.33].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        g.gain.setValueAtTime(0, now + i * 0.08);
        g.gain.linearRampToValueAtTime(0.12, now + i * 0.08 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 2.2);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 2.3);
      });
    } catch {
      // AudioContext unavailable
    }
  }, []);

  // Auspicious High Harmonic Temple Bell Chime for Blessings
  const playTempleBellSound = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      [1046.5, 1318.5, 1567.98, 2093].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.05);
        g.gain.setValueAtTime(0, now + i * 0.05);
        g.gain.linearRampToValueAtTime(0.08, now + i * 0.05 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 1.8);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 1.9);
      });
    } catch {}
  }, []);

  // Soft celestial harmonic ping for horological dials
  const playDialHoverSound = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.035);
      gain.gain.setValueAtTime(0.012, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch {}
  }, []);

  // Soft tactile paper rustle for interactive buttons and cards
  const playPaperRustle = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.045);
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch {}
  }, []);


  // Handle Pinterest-Style Unsealing
  const handleUnseal = () => {
    if (isAnimating || isOpened) return;
    setIsAnimating(true);
    setFlash(true);
    playSacredUnsealSound();

    if (sealRef.current) {
      const rect = sealRef.current.getBoundingClientRect();
      triggerWaxFracture(rect.left + rect.width / 2, rect.top + rect.height / 2);
    } else {
      triggerWaxFracture(window.innerWidth / 2, window.innerHeight / 2);
    }

    if (bgAudioRef.current) {
      bgAudioRef.current.volume = 0.32;
      bgAudioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }

    setTimeout(() => setFlash(false), 500);

    // Flaps glide open smoothly in 1.25s
    setTimeout(() => {
      setIsOpened(true);
      setIsAnimating(false);
    }, 1250);
  };

  const handleGatewayUnseal = () => {
    setIsUnsealed(true);
    setIsOpened(true);
    if (bgAudioRef.current) {
      bgAudioRef.current.volume = 0.32;
      bgAudioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleReseal = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setIsUnsealed(false);
    setIsOpened(false);
    setIsAnimating(false);
  };

  const toggleMusic = () => {
    if (!bgAudioRef.current) return;
    if (isPlaying) {
      bgAudioRef.current.pause();
      setIsPlaying(false);
    } else {
      bgAudioRef.current.volume = 0.32;
      bgAudioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  // 3D Mouse Parallax & Dynamic Specular Sheen on Invitation Card
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isOpened || isAnimating || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (y - 0.5) * -11, y: (x - 0.5) * 11 });
    setLightPos({ x: x * 100, y: y * 100 });
    setSealGlint({ x: 30 + (1 - x) * 40, y: 30 + (1 - y) * 40 });
  };

  const handleMouseLeave = () => {
    if (!isOpened && !isAnimating) {
      setTilt({ x: 0, y: 0 });
      setLightPos({ x: 50, y: 50 });
      setSealGlint({ x: 40, y: 40 });
    }
  };

  const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    "Royal Wedding Festivities: Vinayak & Ririn (13th - 16th Jan 2027)"
  )}&dates=20270113T130000Z/20270116T213000Z&details=${encodeURIComponent(
    "Witness the 4-day royal wedding celebrations of Vinayak & Ririn: 13th Jan Lohri, 14th Jan Mehndi & Sangeet, 15th Jan Jaggo Night, and 16th Jan Grand Night Wedding Party (7:30 PM to 3:00 AM) at Mahi Resort, Patti, Punjab."
  )}&location=${encodeURIComponent("Mahi Resort, Patti, Punjab")}`;

  const copyHashtag = async () => {
    try {
      await navigator.clipboard.writeText("#VinayakWedsRirin");
      setCopiedHashtag(true);
      playTempleBellSound();
      triggerCelebrationShower();
      setTimeout(() => setCopiedHashtag(false), 2400);
    } catch {
      // fallback
    }
  };

  return (
    <main
      className={`relative min-h-svh bg-paper text-ink font-body selection:bg-amber-200 selection:text-amber-950 overflow-x-clip ${
        !isUnsealed ? "overflow-y-hidden max-h-dvh" : ""
      }`}
    >
      {/* 1.2s Royal Entrance Preloader */}
      <RoyalPreloader />

      {/* Romantic Sealed Envelope Gateway Portal */}
      <AnimatePresence>
        {!isUnsealed && (
          <RoyalEnvelopeGateway
            onUnseal={handleGatewayUnseal}
            isPlayingMusic={isPlaying}
            onToggleMusic={toggleMusic}
          />
        )}
      </AnimatePresence>

      {/* Contextual Custom Cursor for Desktop */}
      <CustomCursor />

      {/* Background Shehnai Audio (Gentle Ambient 32% Volume) */}
      <audio
        ref={(el) => {
          if (el) {
            el.volume = 0.32;
            bgAudioRef.current = el;
          }
        }}
        src="/audio/wedding-bgm.mp3"
        loop
        preload="none"
      />

      {/* Ambient Canvas: Gold Specks & Drifting Petals */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 opacity-70"
      />

      {/* Floating Audio Controller (Only visible when unsealed into main site) */}
      {isUnsealed && (
        <button
          onClick={toggleMusic}
          aria-label={isPlaying ? "Mute ceremonial music" : "Play ceremonial music"}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-50 flex h-12 w-12 items-center justify-center gap-2 rounded-full border border-amber-400/50 bg-card/95 text-sm sm:bottom-auto sm:right-5 sm:top-5 sm:h-auto sm:min-h-[44px] sm:w-auto sm:px-4 text-amber-900 shadow-md md:backdrop-blur-md transition-[transform,background-color] hover:bg-card hover:scale-105 active:scale-95"
        >
          <div aria-hidden className="flex h-[15px] items-end gap-1">
            {[1, 2, 3, 4].map((bar) => (
              <span
                key={bar}
                className={`h-[15px] w-0.5 origin-bottom rounded-full bg-amber-700 transition-[transform,opacity] duration-300 ${
                  isPlaying ? "animate-pulse" : "opacity-50"
                }`}
                style={{
                  transform: `scaleY(${isPlaying ? (bar * 3 + 3) / 15 : [0.45, 0.8, 0.6, 0.35][bar - 1]})`,
                  animationDelay: `${bar * 0.15}s`,
                }}
              />
            ))}
          </div>
          <span className="hidden font-body text-sm font-semibold sm:inline">
            {isPlaying ? "Shehnai playing" : "Play music"}
          </span>
        </button>
      )}

      {/* ========================================================
          SCENE 1: HERO — names, date and the arch portrait. Nothing else.
          ======================================================== */}
      <section className="relative overflow-hidden bg-hero-halo px-6 pb-20 pt-24 sm:pt-36 lg:flex lg:min-h-svh lg:items-center lg:pb-24 lg:pt-44">
        {/* Gold-fleck paper under everything, faint */}
        <Image src="/images/decor/paper-gold.webp" alt="" aria-hidden fill sizes="100vw" className="pointer-events-none object-cover opacity-20" />

        {/* Patrika border: double gold rule with lotus marks on the lower corners */}
        <div aria-hidden className="pointer-events-none absolute inset-3 z-0 border border-amber-400/70 sm:inset-5 lg:inset-8">
          <div className="absolute inset-[5px] border border-amber-300/60" />
          <LotusIcon className="absolute -bottom-2.5 -left-2.5 h-5 w-5 bg-paper text-amber-600" />
          <LotusIcon className="absolute -bottom-2.5 -right-2.5 h-5 w-5 bg-paper text-amber-600" />
          <LotusIcon className="absolute -bottom-2.5 left-1/2 h-5 w-5 -translate-x-1/2 bg-paper text-amber-600" />
        </div>

        {/* Toran across the top, the traditional welcome over the door */}
        <Toran show={isUnsealed} className="absolute inset-x-0 top-0 z-20 mx-auto w-full max-w-[960px]" />

        {/* Lanterns hanging either side of the names (phones/tablets) and in the margins (wide screens) */}
        <HangingLantern show={isUnsealed} delay={0.35} swingFrom={-8} className="left-5 flex sm:left-10 lg:hidden" chainClass="h-36 sm:h-48" lanternClass="h-20 sm:h-28" />
        <HangingLantern show={isUnsealed} delay={0.5} swingFrom={7} className="right-5 flex sm:right-10 lg:hidden" chainClass="h-36 sm:h-48" lanternClass="h-20 sm:h-28" />
        <HangingLantern show={isUnsealed} delay={0.35} swingFrom={-6} className="left-[3%] hidden xl:flex" chainClass="h-48" lanternClass="h-36" sizes="64px" />
        <HangingLantern show={isUnsealed} delay={0.5} swingFrom={6} className="right-[3%] hidden xl:flex" chainClass="h-48" lanternClass="h-36" sizes="64px" />
        <Bloom kind="gold" show={isUnsealed} delay={2.6} className="absolute bottom-0 right-0 hidden w-[320px] rotate-180 xl:block" sizes="320px" />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
          {/* Text column. On phones it dissolves (display: contents) so the order is
              blessing + names, then the photo, then the invitation and details. */}
          <div className="contents text-center lg:block lg:text-left">
            <div className="order-1 text-center lg:text-left">
            <Rise show={isUnsealed} delay={0.55}>
            <p className="inline-flex items-center gap-2.5 font-sanskrit text-base text-amber-800">
              <LotusIcon className="h-5 w-5" />
              ॥ श्री गणेशाय नमः ॥
              <LotusIcon className="h-5 w-5" />
            </p>
            </Rise>


            <h1 className="mt-4 font-display text-[clamp(3.75rem,12vw,8.5rem)] font-light italic leading-[0.9] text-amber-900">
              <InkLine show={isUnsealed} delay={0.75}>Vinayak</InkLine>
              <motion.span
                aria-hidden
                className="my-1 block font-normal not-italic text-amber-500 text-[0.42em] leading-none lg:my-2"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={isUnsealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: isUnsealed ? 1.7 : 0 }}
              >
                &amp;
              </motion.span>
              <span className="sr-only"> and </span>
              <InkLine show={isUnsealed} delay={1.85}>Ririn</InkLine>
            </h1>
            </div>

            <Rise show={isUnsealed} delay={2.4} className="order-3 text-center lg:text-left">
            <p className="mx-auto max-w-md font-body text-base leading-relaxed text-ink/80 lg:mx-0 lg:mt-7">
              With the divine blessings of our revered ancestors, the <span className="font-semibold text-ink">Bhardwaj &amp; Saragih</span> families warmly request the honour of your presence and blessings.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <button
                onClick={() => {
                  playPaperRustle();
                  const target = document.getElementById("story");
                  if (target && lenisRef.current) {
                    lenisRef.current.scrollTo(target, { duration: 1.2 });
                  } else if (target) {
                    target.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                data-cursor="interactive"
                className="inline-flex min-h-[48px] items-center gap-2.5 whitespace-nowrap rounded-full bg-amber-600 px-8 font-body text-sm font-semibold text-card transition-colors hover:bg-amber-700 active:scale-95"
              >
                Explore the celebrations
              </button>
              <button
                onClick={handleReseal}
                data-cursor="interactive"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-amber-400/80 px-6 font-body text-sm font-semibold text-ink/85 transition-colors hover:border-amber-600 hover:bg-amber-50 active:scale-95"
              >
                Re-seal
              </button>
            </div>
            <dl className="mx-auto mt-10 grid max-w-md grid-cols-2 border-y border-amber-300/60 text-left lg:mx-0">
              <div className="py-4 pr-4">
                <dt className="font-body text-sm font-semibold text-ink/70">Celebrations</dt>
                <dd className="mt-1 font-display text-lg text-ink">13 &ndash; 16 Jan 2027</dd>
              </div>
              <div className="border-l border-amber-300/60 py-4 pl-4">
                <dt className="font-body text-sm font-semibold text-ink/70">Wedding night</dt>
                <dd className="mt-1 font-display text-lg text-sindoor">16 Jan, 7:30 PM</dd>
              </div>
            </dl>
            <p className="mt-4 inline-flex items-center gap-2 font-body text-sm text-ink/75">
              <ArchIcon className="h-4 w-4 text-amber-700" />
              Mahi Resort, Patti, Punjab
            </p>
            </Rise>
          </div>

          {/* Portrait: no frame. The photo's edges are brushed into the paper, like a painted print. */}
          <div className="relative order-2 mx-auto w-full max-w-[clamp(260px,calc((100svh-330px)*0.8),min(94vw,360px))] sm:max-w-[440px] lg:max-w-[460px]">
            {/* flowers: a bouquet spilling over the lower-left of the photo, a spray at the upper right */}
            <Bloom kind="roses" show={isUnsealed} delay={2.2} depth={0.15} className="absolute bottom-[8%] -left-[9%] z-20 w-[52%] -scale-y-100 sm:w-[46%] lg:-left-[14%]" sizes="(min-width: 1024px) 240px, 190px" />
            <Bloom kind="roses" show={isUnsealed} delay={1.9} depth={0.3} className="absolute -right-[8%] -top-[5%] z-20 w-[58%] -scale-x-100 sm:w-[50%]" sizes="(min-width: 1024px) 240px, 210px" />
            <div
              ref={cardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative z-10 aspect-[4/5] w-full"
              style={{
                transform: `perspective(1400px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: "transform 0.15s ease-out",
              }}
            >
              <motion.div
                className="absolute inset-0 overflow-hidden"
                style={{
                  WebkitMaskImage: "url(/images/decor/brush-mask.webp)",
                  maskImage: "url(/images/decor/brush-mask.webp)",
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  WebkitMaskPosition: "center",
                  maskPosition: "center",
                }}
                initial={{ WebkitMaskSize: "40% 40%", maskSize: "40% 40%", opacity: 0 }}
                animate={
                  isUnsealed
                    ? { WebkitMaskSize: "100% 100%", maskSize: "100% 100%", opacity: 1 }
                    : { WebkitMaskSize: "40% 40%", maskSize: "40% 40%", opacity: 0 }
                }
                transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: isUnsealed ? 0.9 : 0 }}
              >
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.12 }}
                  animate={{ scale: isUnsealed ? 1 : 1.12 }}
                  transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1], delay: isUnsealed ? 0.9 : 0 }}
                >
                  {/* a very slow breathing drift */}
                  <motion.div
                    className="absolute inset-0"
                    animate={isUnsealed ? { scale: [1, 1.05], x: ["0%", "-1.2%"] } : { scale: 1, x: "0%" }}
                    transition={{ duration: 18, repeat: Infinity, repeatType: "mirror", ease: "easeInOut", delay: 4 }}
                  >
                    <Image
                      src="/images/couple-hero-graded.webp"
                      alt="Vinayak and Ririn"
                      fill
                      priority
                      sizes="(min-width: 1024px) 460px, (min-width: 640px) 440px, 360px"
                      quality={82}
                      className="object-cover object-[50%_34%]"
                    />
                  </motion.div>
                </motion.div>
                {/* golden light sweeping across the photo every few seconds */}
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute -inset-y-[10%] left-0 z-[5] w-[55%] mix-blend-soft-light"
                  style={{ background: "linear-gradient(105deg, transparent 0%, rgb(255 232 180 / 0) 20%, rgb(255 232 180 / 0.75) 50%, rgb(255 232 180 / 0) 80%, transparent 100%)" }}
                  initial={{ x: "-120%", opacity: 0 }}
                  animate={isUnsealed ? { x: ["-120%", "230%"], opacity: [0, 1, 1, 0] } : { x: "-120%", opacity: 0 }}
                  transition={{ duration: 2.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 5.5, delay: 4.2, times: [0, 0.15, 0.85, 1] }}
                />
              </motion.div>
            </div>

            {/* the blessing, as a quiet caption under the print */}
            <Rise show={isUnsealed} delay={2.2} className="relative z-10 mt-3 text-center">
              <p className="font-sanskrit text-sm leading-relaxed text-amber-800">
                &ldquo;ॐ समञ्जन्तु विश्वेदेवाः समापो हृदयानि नौ&rdquo;
              </p>
              <p className="mt-0.5 font-sanskrit text-xs text-amber-700">॥ सदा सौभाग्यवती भव ॥</p>
            </Rise>
          </div>
        </div>
      </section>

      {/* ========================================================
          SCENE 2: THE ROYAL CHRONICLES — full-bleed photo, text overlaps it
          ======================================================== */}
      <div aria-hidden className="relative h-20 overflow-hidden sm:h-28">
        <Image src="/images/decor/petals.webp" alt="" fill sizes="100vw" className="object-cover [mask-image:linear-gradient(to_bottom,transparent,black_35%,black_65%,transparent)]" />
      </div>

      <section id="story" className="relative overflow-hidden bg-paper py-24 sm:py-32">
        <div className="mx-auto max-w-7xl lg:px-8">
          <div className="relative lg:grid lg:grid-cols-12 lg:items-center">
            {/* Photo: edge-to-edge on phones, left 7 columns on desktop */}
            <div
              className="relative aspect-[4/5] w-full overflow-hidden sm:aspect-[3/2] lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:aspect-[6/7] lg:rounded-3xl"
            >
              <WipeReveal className="absolute inset-0">
                <Image
                  src="/images/couple-story.webp"
                  alt="Vinayak and Ririn together"
                  fill
                  quality={80}
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover object-[50%_30%]"
                />
              </WipeReveal>
            </div>

            <Bloom kind="leaves" className="absolute z-20 hidden -scale-y-100 lg:-bottom-10 lg:block lg:-left-10 lg:w-72" sizes="288px" />

            {/* Text block overlaps the photo */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 mx-4 -mt-24 rounded-3xl border border-amber-200/80 bg-card p-7 shadow-paper sm:mx-10 sm:-mt-32 sm:p-10 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:-ml-20 lg:mt-0 lg:p-12"
            >
              <Bloom kind="roses" className="absolute -right-6 -top-16 w-24 -scale-x-100 sm:-right-10 sm:-top-16 sm:w-36" sizes="160px" />
              <MaskedHeading>
                <h2 className="font-display text-4xl font-light italic leading-[1.05] text-ink sm:text-5xl">
                  Two Destinies, One Sacred Union
                </h2>
              </MaskedHeading>
              <p className="mt-3 font-sanskrit text-lg text-amber-800">॥ प्रणय कथा ॥</p>

              <div className="mt-8 space-y-5 font-body text-base leading-relaxed text-ink/85 sm:text-[17px]">
                <p>
                  <span className="float-left mr-3 mt-1 font-display text-6xl font-light leading-[0.8] text-amber-800">I</span>
                  t began quietly, the way eternal love stories do: two paths crossing by divine design, neither of us noticing that destiny was already weaving them together.
                </p>
                <p>
                  Lingering glances became late-night conversations, then shared dreams, and a bond built on laughter, loyalty and trust.
                </p>
              </div>

              <blockquote className="mt-8 border-t border-amber-300/60 pt-6 font-display text-lg italic leading-snug text-ink sm:text-xl">
                &ldquo;On 16 January 2027, under the sacred Agni and the blessings of our elders, two journeys become one.&rdquo;
              </blockquote>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SCENE 3: SHUBH MUHURAT — one line of large numerals, no boxes
          ======================================================== */}
      <section aria-labelledby="countdown-heading" className="relative overflow-hidden border-y border-amber-200/70 bg-paper-2 px-6 py-20 sm:py-28">
        <Image src="/images/decor/paper-gold.webp" alt="" aria-hidden fill sizes="100vw" className="pointer-events-none object-cover opacity-70" />
        <Bloom kind="gold" className="absolute bottom-0 left-0 hidden w-28 -scale-y-100 sm:block" sizes="112px" />
        <Bloom kind="gold" className="absolute bottom-0 right-0 hidden w-28 rotate-180 sm:block" sizes="112px" />
        {["left-[3%]", "right-[3%]"].map((side) => (
          <div key={side} aria-hidden className={`pointer-events-none absolute top-0 hidden flex-col items-center xl:flex ${side}`}>
            <span className="h-14 w-px bg-amber-600/70" />
            <Image src="/images/decor/lantern.webp" alt="" aria-hidden width={331} height={700} sizes="64px" className="-mt-1 h-36 w-auto select-none drop-shadow-[0_16px_16px_rgb(70_45_20_/_0.22)]" />
          </div>
        ))}
        <div className="relative mx-auto max-w-6xl">
          <div className="flex flex-col items-center gap-2 border-b border-amber-300/60 pb-5 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
            <div>
              <h2 id="countdown-heading" className="font-display text-3xl font-light italic text-ink sm:text-4xl">
                Counting the Sacred Hours
              </h2>
              <p className="mt-2 font-sanskrit text-lg text-amber-800">॥ शुभ मुहूर्त ॥</p>
            </div>
            <p className="text-balance font-body text-base tabular-nums text-ink/75">
              Until the pheras, 16 January 2027 at 7:30 PM IST
            </p>
          </div>

          <div className="mt-8 grid grid-cols-4" role="timer" aria-live="off">
            {[
              { label: "Days", sub: "दिवस", val: timeLeft.days },
              { label: "Hours", sub: "घण्टा", val: timeLeft.hours },
              { label: "Minutes", sub: "क्षण", val: timeLeft.minutes },
              { label: "Seconds", sub: "पल", val: timeLeft.seconds },
            ].map((u, i) => (
              <div
                key={u.label}
                onMouseEnter={playDialHoverSound}
                className={`text-center sm:text-left ${i > 0 ? "border-l border-amber-300/60 sm:pl-6" : ""}`}
              >
                <div className="font-display text-[clamp(2.75rem,12.5vw,10rem)] font-light leading-[0.9] tabular-nums text-amber-900">
                  {String(u.val).padStart(2, "0")}
                </div>
                <p className="mt-3 font-body text-sm font-semibold text-ink/75 sm:text-sm ">
                  {u.label}
                  <span className="ml-2 hidden font-sanskrit text-xs tracking-normal text-amber-700 sm:inline">{u.sub}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          SCENE 4: VIVAH SANSKAR — pinned facts column + four days with colour threads
          ======================================================== */}
      <section id="details" className="relative bg-paper px-6 py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          {/* Left: stays pinned while the days scroll past */}
          <div className="self-start lg:sticky lg:top-24">
            <MaskedHeading>
              <h2 className="font-display text-4xl font-light italic leading-[1.05] text-ink sm:text-5xl">
                Sacred Rites &amp; Celebrations
              </h2>
            </MaskedHeading>
            <p className="mt-3 font-sanskrit text-lg text-amber-800">॥ विवाह संस्कार ॥</p>
            <div className="relative mt-8">
            <Bloom kind="roses" className="absolute -bottom-8 -right-8 z-10 w-44 rotate-180 sm:w-56" sizes="224px" />
            <Bloom kind="leaves" className="absolute -bottom-8 -left-8 z-10 w-28 -scale-y-100 sm:w-36" sizes="144px" />
            <div className="relative aspect-[16/10] overflow-hidden rounded-t-[999px] border-[3px] border-amber-300/80 bg-card p-1.5 shadow-paper">
              <div className="relative h-full w-full overflow-hidden rounded-t-[999px]">
                <WipeReveal className="absolute inset-0">
                  <Image src="/images/decor/mandap-aisle.webp" alt="A mandap dressed in blush flowers at the end of a petal aisle" fill sizes="(min-width: 1024px) 440px, 100vw" className="object-cover" />
                </WipeReveal>
              </div>
            </div>
            </div>


            <div className="mt-10 flex flex-wrap gap-3">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Mahi+Resort,+Patti,+Punjab"
                target="_blank"
                rel="noopener noreferrer"
                onClick={playPaperRustle}
                data-cursor="view"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-amber-600 bg-amber-600 px-7 font-body text-sm font-semibold text-card transition-colors hover:bg-amber-700 active:scale-95"
              >
                Venue map and directions
              </a>
              <a
                href={googleCalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={playPaperRustle}
                data-cursor="view"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-amber-400/80 bg-card px-7 font-body text-sm font-medium text-ink/85 transition-colors hover:border-amber-600 hover:bg-amber-50 active:scale-95"
              >
                Add to calendar
              </a>
            </div>
          </div>

          {/* Right: the four days, each with its own colour thread */}
          <ol className="border-t border-amber-300/50">
            {CEREMONIES.map((c, idx) => (
              <motion.li
                key={c.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                onViewportEnter={() => idx === CEREMONIES.length - 1 && setWeddingLit(true)}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-amber-300/50 py-12 pl-7 sm:gap-8 sm:py-16 sm:pl-10"
              >
                <span
                  aria-hidden
                  className="absolute bottom-12 left-0 top-12 w-[3px] rounded-full sm:bottom-16 sm:top-16"
                  style={{ backgroundColor: c.thread }}
                />
                {/* The wedding day: three diyas light up along its thread, one after another */}
                {idx === CEREMONIES.length - 1 &&
                  ["top-12 sm:top-16", "top-1/2 -translate-y-1/2", "bottom-12 sm:bottom-16"].map((pos, d) => (
                    <span key={pos} aria-hidden className={`pointer-events-none absolute -left-[10px] ${pos}`}>
                      <motion.span
                        className="absolute -inset-3 rounded-full"
                        style={{ background: `radial-gradient(closest-side, ${alpha(palette.leafPale, 0.9)}, ${alpha(palette.ember, 0.25)} 60%, transparent)` }}
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={weddingLit ? { opacity: [0, 1, 0.7, 1, 0.75, 0.95], scale: 1 } : { opacity: 0, scale: 0.4 }}
                        transition={{ duration: 3, delay: 0.4 + d * 0.45, opacity: { duration: 3, repeat: Infinity, repeatType: "mirror", delay: 0.4 + d * 0.45 } }}
                      />
                      <motion.span
                        className="relative flex h-[23px] w-[23px] items-center justify-center rounded-full border bg-paper"
                        style={{ borderColor: alpha(palette.sindoor, 0.5), color: palette.sindoor }}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={weddingLit ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.3 + d * 0.45 }}
                      >
                        <DiyaIcon className="h-3.5 w-3.5" />
                      </motion.span>
                    </span>
                  ))}
                <div className="min-w-0">
                <p className="font-body text-sm font-semibold tabular-nums" style={{ color: c.tone }}>
                  {c.when}
                </p>
                <h3 className="mt-2 font-display text-2xl leading-tight text-ink sm:text-3xl">{c.title}</h3>
                <p className="mt-1 font-sanskrit text-sm text-amber-800/85">॥ {c.sanskrit} ॥</p>
                <p className="mt-4 max-w-xl font-body text-base leading-relaxed text-ink/75">{c.desc}</p>
                </div>
                {/* The day in Hindi numerals, in the ceremony's own colour */}
                <p aria-hidden className="text-center leading-none" style={{ color: c.thread }}>
                  <span className="block font-numeral text-[4.25rem] italic opacity-80 sm:text-8xl">{c.day}</span>
                  <span className="mt-1 block font-sanskrit text-sm opacity-90 sm:text-base" style={{ color: c.tone }}>जनवरी</span>
                </p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* ========================================================
          SCENE 5: THE ROYAL ARCHIVE GALLERY
          ======================================================== */}
      <section id="gallery" className="relative overflow-hidden bg-paper-2 px-6 py-28 sm:py-36">
        <Bloom kind="roses" className="absolute left-0 top-0 w-28 sm:w-36 xl:w-72" sizes="288px" />
        <Bloom kind="strand" className="absolute right-[3%] top-0 hidden w-24 lg:block" sizes="96px" />
        <Bloom kind="roses" className="absolute right-0 top-0 w-28 -scale-x-100 sm:w-36 lg:hidden" sizes="288px" />
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <MaskedHeading>
              <h2 className="font-display text-4xl sm:text-5xl italic text-ink font-light">
                Moments of Grace &amp; Devotion
              </h2>
            </MaskedHeading>
            <p className="mt-3 font-sanskrit text-lg text-amber-800">॥ छायाचित्र संग्रह ॥</p>
            <p className="mt-2 font-body text-base text-ink/75">
              Glimpses from the journey of Vinayak &amp; Ririn
            </p>
          </div>

          <div className="mt-14">
            <CardFanGallery items={GALLERY} onNavigate={playPaperRustle} />
          </div>
        </div>
      </section>

      {/* ========================================================
          SCENE 6: ASHIRWAD & RSVP — a printed reply card
          ======================================================== */}
      <section id="rsvp" className="relative overflow-hidden bg-paper px-6 py-24 sm:py-32">
        <div className="relative mx-auto max-w-2xl">
          <Bloom kind="roses" className="absolute -left-8 -top-16 z-10 w-28 sm:-left-20 sm:-top-14 sm:w-60" sizes="240px" />
          <Bloom kind="leaves" className="absolute -bottom-12 -right-6 z-10 w-28 rotate-180 sm:-right-16 sm:w-36" sizes="144px" />
          <motion.div
            initial={{ opacity: 0, y: 30, rotate: -0.6 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl bg-card p-2.5 shadow-paper sm:p-3"
          >
            {/* Inner printed border, like a letterpress reply card */}
            <div className="rounded-[18px] border border-amber-400/60 px-6 py-10 sm:px-12 sm:py-14 letterpress">
              <div className="text-center">
                <MaskedHeading>
                  <h2 className="font-display text-4xl font-light italic leading-[1.05] text-ink sm:text-5xl">
                    Kindly Grace Us With Your Presence
                  </h2>
                </MaskedHeading>
                <p className="mt-3 font-sanskrit text-lg text-amber-800">॥ उपस्थिति सूचना ॥</p>
                <p className="mx-auto mt-4 max-w-md font-body text-base text-ink/75">
                  Please confirm your attendance so we may reserve your royal welcome.
                </p>
                <div aria-hidden className="mx-auto mt-8 h-px w-24 bg-amber-400/70" />
              </div>

              {rsvpSubmitted ? (
                <div className="relative overflow-hidden py-10 text-center" role="status">
                  {/* rose and marigold petals drifting down through the card */}
                  {RSVP_PETALS.map((p, i) => (
                    <motion.span
                      key={i}
                      aria-hidden
                      className="pointer-events-none absolute top-0 rounded-[60%_40%_60%_40%]"
                      style={{ left: p.left, width: p.w, height: p.w * 0.7, backgroundColor: p.c }}
                      initial={{ y: -30, rotate: p.r, opacity: 0 }}
                      animate={{ y: [-30, 420], rotate: [p.r, p.r + 220], opacity: [0, 1, 1, 0] }}
                      transition={{ duration: p.d, ease: [0.3, 0, 0.6, 1], delay: p.delay, times: [0, 0.1, 0.8, 1] }}
                    />
                  ))}
                  {/* a gold ring draws itself around a lotus */}
                  <div className="relative mx-auto h-20 w-20">
                    <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
                      <motion.circle
                        cx="40"
                        cy="40"
                        r="37"
                        fill="none"
                        stroke={palette.gold[500]}
                        strokeWidth="1.5"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
                      />
                    </svg>
                    <motion.span
                      className="absolute inset-0 flex items-center justify-center text-amber-700"
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 160, damping: 12, delay: 0.9 }}
                    >
                      <LotusIcon className="h-9 w-9" />
                    </motion.span>
                  </div>
                  <motion.p
                    className="mt-5 font-sanskrit text-lg text-amber-800"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 1.1 }}
                  >
                    ॥ धन्यवाद ॥
                  </motion.p>
                  <motion.h3
                    className="mt-2 font-display text-3xl italic text-ink sm:text-4xl"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 1.25 }}
                  >
                    Thank you, {rsvpName}
                  </motion.h3>
                  <motion.p
                    className="mx-auto mt-2 max-w-sm font-display text-lg italic text-amber-800"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 1.6 }}
                  >
                    We can&rsquo;t wait to celebrate with you.
                  </motion.p>
                  <p className="mx-auto mt-4 max-w-sm font-body text-base text-ink/75">
                    Your reply is ready in WhatsApp. Please tap <strong className="font-semibold text-ink">Send</strong> there so it reaches us.
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <a
                      href={rsvpWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-amber-600 px-8 font-body text-sm font-semibold text-card transition-colors [text-shadow:none] hover:bg-amber-700"
                    >
                      Open WhatsApp again
                    </a>
                    <button
                      type="button"
                      onClick={() => setRsvpSubmitted(false)}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-amber-400/80 px-8 font-body text-sm font-semibold text-ink/85 transition-colors hover:bg-amber-50"
                    >
                      Edit reply
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (rsvpName.trim()) {
                      playPaperRustle();
                      playTempleBellSound();
                      triggerCelebrationShower();
                      // Hand the reply to WhatsApp; the guest taps Send there.
                      window.open(rsvpWhatsAppUrl, "_blank", "noopener,noreferrer");
                      setRsvpSubmitted(true);
                    }
                  }}
                  className="mt-10 space-y-9"
                >
                  <div>
                    <label htmlFor="rsvp-name" className="block font-body text-sm font-semibold text-ink/70">
                      Your full name
                    </label>
                    <input
                      id="rsvp-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="e.g. Gurpreet Singh & Family"
                      className="mt-2 w-full border-0 border-b border-amber-400/80 bg-transparent px-0 py-2.5 font-display text-xl text-ink placeholder:font-body placeholder:text-base placeholder:text-ink/35 focus:border-amber-700 focus:outline-none focus:ring-0"
                    />
                  </div>

                  <fieldset>
                    <legend className="font-body text-sm font-semibold text-ink/70">Will you attend?</legend>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {[
                        { v: "yes" as const, label: "Joyfully accepts" },
                        { v: "no" as const, label: "Regretfully declines" },
                      ].map((opt) => (
                        <label
                          key={opt.v}
                          className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-full border px-5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber-700 ${
                            rsvpAttending === opt.v ? "border-amber-600 bg-amber-50" : "border-amber-300/70 hover:border-amber-500"
                          }`}
                        >
                          <input
                            type="radio"
                            name="rsvp-attending"
                            value={opt.v}
                            checked={rsvpAttending === opt.v}
                            onChange={() => {
                              playPaperRustle();
                              setRsvpAttending(opt.v);
                            }}
                            className="sr-only"
                          />
                          <span
                            aria-hidden
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              rsvpAttending === opt.v ? "border-amber-700" : "border-amber-400"
                            }`}
                          >
                            {rsvpAttending === opt.v && <span className="h-2 w-2 rounded-full bg-amber-700" />}
                          </span>
                          <span className="font-display text-lg italic text-ink">{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {rsvpAttending === "yes" && (
                    <fieldset>
                      <legend className="font-body text-sm font-semibold text-ink/70">Number of guests</legend>
                      <div className="mt-3 flex gap-1.5 sm:gap-2.5">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            type="button"
                            aria-pressed={rsvpGuests === num}
                            onClick={() => {
                              playPaperRustle();
                              setRsvpGuests(num);
                            }}
                            className={`flex h-10 w-10 shrink-0 items-center sm:h-11 sm:w-11 justify-center rounded-full border font-display text-lg tabular-nums transition-colors ${
                              rsvpGuests === num
                                ? "border-amber-700 bg-amber-700 text-card [text-shadow:none]"
                                : "border-amber-300/80 text-ink/80 hover:border-amber-600"
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  )}

                  <div>
                    <label htmlFor="rsvp-message" className="block font-body text-sm font-semibold text-ink/70">
                      Ashirwad &amp; blessings <span className="tracking-normal text-ink/60">(optional)</span>
                    </label>
                    <textarea
                      id="rsvp-message"
                      rows={3}
                      value={rsvpMessage}
                      onChange={(e) => setRsvpMessage(e.target.value)}
                      placeholder="Share a blessing for Vinayak & Ririn…"
                      className="mt-2 w-full resize-none border-0 border-b border-amber-400/80 bg-transparent px-0 py-2.5 font-body text-base text-ink placeholder:text-ink/35 focus:border-amber-700 focus:outline-none focus:ring-0"
                    />
                  </div>

                  <div className="pt-2 text-center">
                    <button
                      type="submit"
                      className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-amber-600 px-14 font-body text-sm font-semibold text-card transition-colors [text-shadow:none] hover:bg-amber-700 active:scale-[0.98] sm:w-auto"
                    >
                      Confirm RSVP
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ========================================================
          SCENE 7: CONTACT — typographic list, no cards
          ======================================================== */}
      <section id="contact" className="relative border-t border-amber-200/60 bg-paper-2 px-6 py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div>
            <MaskedHeading>
              <h2 className="font-display text-4xl font-light italic leading-[1.05] text-ink sm:text-5xl">
                Reach Out &amp; Celebrate With Us
              </h2>
            </MaskedHeading>
            <p className="mt-3 font-sanskrit text-lg text-amber-800">॥ सम्पर्क ॥</p>
            <p className="mt-4 max-w-md font-body text-base leading-relaxed text-ink/75">
              Questions about travel, stays or directions? Call or message us.
            </p>

            <div className="mt-10 border-t border-amber-300/60 pt-6">
              <p className="font-body text-sm font-semibold text-ink/70">Share your moments</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="select-all font-display text-3xl italic text-amber-900 sm:text-4xl">#VinayakWedsRirin</span>
                <button
                  type="button"
                  onClick={() => {
                    playPaperRustle();
                    copyHashtag();
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-amber-400/80 px-5 font-body text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100"
                >
                  {copiedHashtag ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-body text-lg sm:text-xl">
                <a
                  href="https://www.instagram.com/bhardwajvinayak104/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={playPaperRustle}
                  className="inline-flex min-h-[44px] items-center text-ink/80 underline decoration-amber-400 underline-offset-4 transition-colors hover:text-amber-800"
                >
                  @bhardwajvinayak104
                </a>
                <a
                  href="https://www.instagram.com/ririnsaragihh/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={playPaperRustle}
                  className="inline-flex min-h-[44px] items-center text-ink/80 underline decoration-amber-400 underline-offset-4 transition-colors hover:text-amber-800"
                >
                  @ririnsaragihh
                </a>
              </div>
            </div>

            <div aria-hidden className="pointer-events-none relative mt-10 flex items-end justify-between lg:mt-12">
              <div className="relative flex items-end gap-5">
              <Image src="/images/decor/lantern.webp" alt="" aria-hidden width={331} height={700} sizes="96px" className="h-36 w-auto select-none drop-shadow-[0_18px_18px_rgb(70_45_20_/_0.22)] sm:h-56" />
              <Image src="/images/decor/lantern.webp" alt="" aria-hidden width={331} height={700} sizes="72px" className="h-24 w-auto select-none drop-shadow-[0_14px_14px_rgb(70_45_20_/_0.2)] sm:h-40" />
              </div>
              <Bloom kind="roses" className="relative -mb-2 w-36 shrink-0 rotate-180 sm:w-48" sizes="192px" />
            </div>
          </div>

          <ul className="self-start border-t border-amber-300/60">
            {CONTACTS.map((c) => (
              <li
                key={c.tel}
                className="flex items-center justify-between gap-4 border-b border-amber-300/60 py-7"
              >
                <div className="min-w-0">
                  <p className="font-body text-sm font-semibold text-amber-800">{c.role}</p>
                  <p className="mt-1 font-display text-2xl text-ink sm:text-3xl">{c.name}</p>
                  <p className="mt-1 font-body text-base tabular-nums tracking-wide text-ink/75">{c.display}</p>
                </div>
                <div className="flex w-32 shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
                  <a
                    href={`https://wa.me/${c.tel.replace("+", "")}${c.waText ? `?text=${encodeURIComponent(c.waText)}` : ""}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={playPaperRustle}
                    aria-label={`WhatsApp ${c.name}`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-amber-600 px-5 font-body text-sm font-semibold text-card transition-colors hover:bg-amber-700 active:scale-95"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`tel:${c.tel}`}
                    onClick={playPaperRustle}
                    aria-label={`Call ${c.name}`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-amber-400/80 px-5 font-body text-sm font-semibold text-ink/85 transition-colors hover:border-amber-600 hover:bg-amber-50 active:scale-95"
                  >
                    Call
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ========================================================
          SCENE 8: SACRED CLOSING FOOTER
          ======================================================== */}
      <footer className="relative overflow-hidden border-t border-amber-200/70 bg-paper px-6 pb-24 pt-40 text-center sm:pb-32 sm:pt-56">
        <Image src="/images/decor/garden-arch.webp" alt="" aria-hidden fill sizes="100vw" className="pointer-events-none object-cover object-[50%_40%]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-paper via-paper/55 to-paper/80" />
        <div className="relative mx-auto max-w-md rounded-t-[999px] bg-paper/80 px-8 pb-10 pt-16 shadow-paper md:backdrop-blur-sm">
          <div className="mb-3 inline-flex items-center gap-2 text-xs text-amber-800 font-semibold">
            <SparkIcon className="h-3 w-3 text-amber-600" />
            <span className="font-sanskrit text-sm tracking-normal ">॥ शुभमस्तु ॥</span>
            <SparkIcon className="h-3 w-3 text-amber-600" />
          </div>
          <p className="font-display text-4xl italic text-amber-900 font-light">Vinayak &amp; Ririn</p>
          <p className="mt-2 font-body text-sm text-ink/70">
            16th January 2027, Mahi Resort, Patti, Punjab
          </p>
          <p className="mt-4 font-body text-xs text-ink/70">
            Under the divine grace of the Almighty, with eternal love and gratitude
          </p>
          <button
            onClick={() => {
              playPaperRustle();
              handleReseal();
            }}
            data-cursor="seal"
            className="mt-6 inline-flex items-center gap-2 font-body text-sm text-amber-800 hover:-translate-y-0.5 transition-transform bg-card px-5 py-2 rounded-full border border-amber-300/60 shadow-sm"
          >
            Re-seal invitation
          </button>
        </div>
      </footer>
    </main>
  );
}
