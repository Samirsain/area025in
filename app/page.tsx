"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* ══════════════════════════════════════════════
   AREA 025 — Royal Gold Spinner
   Egyptian + Chinese Prosperity Theme
   ══════════════════════════════════════════════ */

const PRIZES = [
  { label: "\u20b95,000", icon: "\ud83c\udfc6", bg1: "#C41E3A", bg2: "#8B0000" },
  { label: "iPhone 17", icon: "\ud83d\udcf1", bg1: "#DAA520", bg2: "#B8860B" },
  { label: "\u20b92,500", icon: "\ud83d\udcb5", bg1: "#C41E3A", bg2: "#8B0000" },
  { label: "Galaxy S26", icon: "\u2b50", bg1: "#DAA520", bg2: "#B8860B" },
  { label: "\u20b910,000", icon: "\ud83c\udf81", bg1: "#C41E3A", bg2: "#8B0000" },
  { label: "Free Spin", icon: "\ud83d\udc8e", bg1: "#DAA520", bg2: "#B8860B" },
  { label: "\u20b91,000", icon: "\ud83d\udc51", bg1: "#C41E3A", bg2: "#8B0000" },
  { label: "MacBook", icon: "\ud83e\ude99", bg1: "#DAA520", bg2: "#B8860B" },
  { label: "\u20b9225", icon: "\ud83d\udcb0", bg1: "#1a6b1a", bg2: "#0f4a0f" },
];

// Index of the ₹225 prize — user always wins this
const RIGGED_WIN_INDEX = 8;

const NUM = PRIZES.length;
const SLICE_ANGLE = 360 / NUM;

const FAKE_WINNERS = [
  { name: "Raj K.", phone: "98***12", prize: "\u20b910,000", time: "2 min ago" },
  { name: "Priya S.", phone: "76***45", prize: "iPhone 17", time: "5 min ago" },
  { name: "Amit P.", phone: "91***78", prize: "\u20b95,000", time: "8 min ago" },
  { name: "Sneha R.", phone: "84***23", prize: "MacBook", time: "12 min ago" },
  { name: "Vikram M.", phone: "77***56", prize: "\u20b92,500", time: "15 min ago" },
  { name: "Anita D.", phone: "88***34", prize: "Galaxy S26", time: "18 min ago" },
  { name: "Rohit J.", phone: "90***67", prize: "\u20b91,000", time: "22 min ago" },
  { name: "Meera T.", phone: "85***89", prize: "Free Spin", time: "25 min ago" },
];

/* ── Helpers ── */
function easeOutQuart(t: number) {
  return 1 - Math.pow(1 - t, 4);
}

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const s = polarToXY(cx, cy, r, startDeg);
  const e = polarToXY(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${s.x} ${s.y} A ${r} ${r} 0 ${largeArc} 1 ${e.x} ${e.y} Z`;
}

/* ── Gold Particles Background ── */
function GoldParticles() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: 2 + Math.random() * 4,
    duration: 8 + Math.random() * 12,
    delay: Math.random() * 10,
    drift: -40 + Math.random() * 80,
    opacity: 0.3 + Math.random() * 0.5,
  }));

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: `${p.left}%`,
            bottom: "-10px",
            width: p.size,
            height: p.size,
            background: `radial-gradient(circle, #FFD700 0%, rgba(218,165,32,0.6) 60%, transparent 100%)`,
            boxShadow: `0 0 ${p.size * 2}px rgba(255,215,0,0.4)`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            opacity: p.opacity,
            ["--drift" as string]: `${p.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

/* ── Confetti Effect ── */
function Confetti() {
  const pieces = Array.from({ length: 50 }, (_, i) => {
    const colors = ["#FFD700", "#C41E3A", "#DAA520", "#8B0000", "#FFF8DC", "#2E8B57"];
    return {
      id: i,
      left: Math.random() * 100,
      color: colors[i % colors.length],
      size: 6 + Math.random() * 8,
      duration: 2 + Math.random() * 3,
      delay: Math.random() * 1.5,
      shape: i % 3 === 0 ? "circle" : i % 3 === 1 ? "square" : "triangle",
    };
  });

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999, overflow: "hidden" }}>
      {pieces.map((p) => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            top: -20,
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.shape === "circle" ? "50%" : p.shape === "square" ? "2px" : "0",
            clipPath: p.shape === "triangle" ? "polygon(50% 0%, 0% 100%, 100% 100%)" : undefined,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ── SVG Spinner Wheel ── */
function Wheel({ rotation, size }: { rotation: number; size: number }) {
  const SIZE = size;
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const R = SIZE * 0.456; // ~155/340

  return (
    <div
      className="ornate-border-circle"
      style={{
        width: SIZE + 20,
        height: SIZE + 20,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(circle, #1a0a0a 0%, #0a0a0a 100%)",
        position: "relative",
        flexShrink: 0,
      }}
    >
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: "none",
        }}
      >
        <defs>
          {PRIZES.map((p, i) => (
            <linearGradient key={`g${i}`} id={`slice-grad-${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={p.bg1} />
              <stop offset="100%" stopColor={p.bg2} />
            </linearGradient>
          ))}
          <filter id="slice-shadow">
            <feDropShadow dx="0" dy="0" stdDeviation="1" floodColor="#000" floodOpacity="0.3" />
          </filter>
          <radialGradient id="center-grad">
            <stop offset="0%" stopColor="#2a1a0a" />
            <stop offset="100%" stopColor="#1a0a0a" />
          </radialGradient>
        </defs>

        {/* Outer gold ring */}
        <circle cx={cx} cy={cy} r={R + 4} fill="none" stroke="#DAA520" strokeWidth="3" opacity="0.6" />

        {PRIZES.map((p, i) => {
          const startDeg = i * SLICE_ANGLE - 90;
          const endDeg = startDeg + SLICE_ANGLE;
          const midDeg = startDeg + SLICE_ANGLE / 2;
          const iconPos = polarToXY(cx, cy, R * 0.55, midDeg);
          const textPos = polarToXY(cx, cy, R * 0.78, midDeg);
          const iconFontSize = SIZE < 300 ? 16 : 22;
          const labelFontSize = SIZE < 300 ? 8 : 10;

          return (
            <g key={i}>
              <path
                d={describeArc(cx, cy, R, startDeg, endDeg)}
                fill={`url(#slice-grad-${i})`}
                stroke="#FFD700"
                strokeWidth="1.5"
                filter="url(#slice-shadow)"
              />
              <text
                x={iconPos.x}
                y={iconPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={iconFontSize}
                style={{ pointerEvents: "none" }}
              >
                {p.icon}
              </text>
              <text
                x={textPos.x}
                y={textPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={labelFontSize}
                fontWeight="bold"
                fill="#fff"
                stroke="#000"
                strokeWidth="0.3"
                style={{ pointerEvents: "none" }}
              >
                {p.label}
              </text>
            </g>
          );
        })}

        {/* Center hub */}
        <circle cx={cx} cy={cy} r={SIZE * 0.082} fill="url(#center-grad)" stroke="#FFD700" strokeWidth="2" />
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fill="#FFD700" fontSize={SIZE < 300 ? 9 : 11} fontWeight="bold">
          AREA
        </text>
      </svg>

      {/* Gold pointer/arrow at top */}
      <div
        style={{
          position: "absolute",
          top: -12,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
        }}
      >
        <svg width="30" height="36" viewBox="0 0 30 36">
          <polygon points="15,36 0,0 30,0" fill="#FFD700" stroke="#DAA520" strokeWidth="1.5" />
          <polygon points="15,30 5,4 25,4" fill="#B8860B" opacity="0.4" />
        </svg>
      </div>
    </div>
  );
}

/* ── Winners Ticker ── */
function WinnersTicker() {
  return (
    <div
      style={{
        overflow: "hidden",
        whiteSpace: "nowrap",
        background: "linear-gradient(90deg, rgba(139,0,0,0.3), rgba(26,10,10,0.8), rgba(139,0,0,0.3))",
        borderTop: "1px solid rgba(218,165,32,0.3)",
        borderBottom: "1px solid rgba(218,165,32,0.3)",
        padding: "10px 0",
      }}
    >
      <div className="marquee-scroll">
        {FAKE_WINNERS.concat(FAKE_WINNERS).map((w, i) => (
          <span key={i} style={{ marginRight: 40, fontSize: 14 }}>
            <span style={{ color: "#FFD700" }}>{"\ud83c\udfc6"} {w.name}</span>
            <span style={{ color: "#aaa" }}> ({w.phone}) won </span>
            <span style={{ color: "#FFD700", fontWeight: "bold" }}>{w.prize}</span>
            <span style={{ color: "#666" }}> {w.time}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Prize Card ── */
function PrizeCard({ prize, index, compact }: { prize: typeof PRIZES[0]; index: number; compact?: boolean }) {
  return (
    <div
      className="fade-in-up"
      style={{
        animationDelay: `${index * 0.08}s`,
        background: "linear-gradient(135deg, rgba(26,10,10,0.9), rgba(10,10,10,0.95))",
        border: "1px solid rgba(218,165,32,0.4)",
        borderRadius: compact ? 8 : 12,
        padding: compact ? "8px 4px" : "12px 8px",
        textAlign: "center",
        flex: "1 1 0",
        boxShadow: "0 2px 10px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,215,0,0.1)",
      }}
    >
      <div style={{ fontSize: compact ? 20 : 28, marginBottom: compact ? 2 : 4 }}>{prize.icon}</div>
      <div style={{ color: "#FFD700", fontSize: compact ? 10 : 12, fontWeight: "bold", lineHeight: 1.2 }}>
        {prize.label}
      </div>
    </div>
  );
}

/* ── UPI Payment Badges ── */
function PaymentBadges() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 10,
        marginBottom: 20,
        maxWidth: 300,
        margin: "0 auto 20px",
      }}
    >
      {/* PhonePe */}
      <div
        style={{
          background: "#5f259f",
          borderRadius: 20,
          height: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 5,
          padding: "0 12px",
          boxShadow: "0 2px 8px rgba(95,37,159,0.4)",
        }}
      >
        <span style={{ fontSize: 14 }}>📱</span>
        <span style={{ color: "#fff", fontSize: 12, fontWeight: 700, letterSpacing: 0.3 }}>PhonePe</span>
      </div>

      {/* Google Pay */}
      <div
        style={{
          background: "#fff",
          borderRadius: 20,
          height: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          padding: "0 12px",
          border: "1px solid #ddd",
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 800, lineHeight: 1 }}>
          <span style={{ color: "#4285F4" }}>G</span>
          <span style={{ color: "#EA4335" }}>o</span>
          <span style={{ color: "#FBBC05" }}>o</span>
          <span style={{ color: "#4285F4" }}>g</span>
          <span style={{ color: "#34A853" }}>l</span>
          <span style={{ color: "#EA4335" }}>e</span>
        </span>
        <span style={{ color: "#555", fontSize: 12, fontWeight: 600 }}>Pay</span>
      </div>

      {/* BHIM UPI */}
      <div
        style={{
          background: "linear-gradient(135deg, #FF6B00 0%, #e55a00 100%)",
          borderRadius: 20,
          height: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 5,
          padding: "0 12px",
          boxShadow: "0 2px 8px rgba(255,107,0,0.4)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Indian tricolor accent stripe */}
        <div style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          background: "linear-gradient(180deg, #FF9933 33%, #fff 33%, #fff 66%, #138808 66%)",
        }} />
        <span style={{ color: "#fff", fontSize: 12, fontWeight: 900, letterSpacing: 1, marginLeft: 4 }}>BHIM</span>
        <span style={{ color: "rgba(255,255,255,0.75)", fontSize: 10, fontWeight: 600 }}>UPI</span>
      </div>

      {/* Paytm */}
      <div
        style={{
          background: "linear-gradient(135deg, #002970 0%, #00457C 100%)",
          borderRadius: 20,
          height: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 5,
          padding: "0 12px",
          boxShadow: "0 2px 8px rgba(0,41,112,0.5)",
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: -0.5 }}>
          <span style={{ color: "#00BAF2" }}>Pay</span>
          <span style={{ color: "#fff" }}>tm</span>
        </span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   MAIN PAGE COMPONENT
   ══════════════════════════════════════════════ */

export default function SpinnerPage() {
  const [spinsLeft, setSpinsLeft] = useState(3);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winIndex, setWinIndex] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [coins, setCoins] = useState(0);
  const [coinBump, setCoinBump] = useState(false);
  const [claimCountdown, setClaimCountdown] = useState<number | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const animRef = useRef<number | null>(null);
  const startTimeRef = useRef(0);
  const startRotRef = useRef(0);
  const targetRotRef = useRef(0);

  // Detect mobile and listen to resize
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-increment coins
  useEffect(() => {
    const interval = setInterval(() => {
      setCoins((c) => c + 1);
      setCoinBump(true);
      setTimeout(() => setCoinBump(false), 400);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Claim countdown & redirect
  useEffect(() => {
    if (claimCountdown === null) return;
    if (claimCountdown <= 0) {
      window.location.href = "https://v0-area025.vercel.app/";
      return;
    }
    const t = setTimeout(() => setClaimCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [claimCountdown]);

  const animateSpin = useCallback((timestamp: number) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp;
    const elapsed = timestamp - startTimeRef.current;
    const duration = 5000;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeOutQuart(progress);

    const totalSpin = targetRotRef.current - startRotRef.current;
    const current = startRotRef.current + totalSpin * eased;
    setRotation(current);

    if (progress < 1) {
      animRef.current = requestAnimationFrame(animateSpin);
    } else {
      setRotation(targetRotRef.current);
      setSpinning(false);

      const normalizedAngle = ((targetRotRef.current % 360) + 360) % 360;
      const pointerAngleOnWheel = (360 - normalizedAngle) % 360;
      const idx = Math.floor(pointerAngleOnWheel / SLICE_ANGLE) % NUM;

      setWinIndex(idx);
      setShowConfetti(true);
      setTimeout(() => setShowModal(true), 400);
      setTimeout(() => setShowConfetti(false), 5000);
    }
  }, []);

  const handleSpin = useCallback(() => {
    if (spinning || spinsLeft <= 0) return;

    setSpinsLeft((s) => s - 1);
    setSpinning(true);
    setShowModal(false);
    setWinIndex(null);
    setShowConfetti(false);
    setClaimCountdown(null);

    // Always land on ₹225 (RIGGED_WIN_INDEX slice)
    const desiredMod = (360 - (RIGGED_WIN_INDEX * SLICE_ANGLE + SLICE_ANGLE / 2)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const extraRotations = (5 + Math.floor(Math.random() * 4)) * 360;
    // Small random jitter within the slice so it looks natural each spin
    const jitter = (Math.random() - 0.5) * (SLICE_ANGLE * 0.6); // slight random shift
    // Correct diff distance accounting for wrap-around
    const diff = ((desiredMod - currentMod - jitter) % 360 + 360) % 360;
    const target = rotation + extraRotations + diff;

    startRotRef.current = rotation;
    targetRotRef.current = target;
    startTimeRef.current = 0;

    animRef.current = requestAnimationFrame(animateSpin);
  }, [spinning, spinsLeft, rotation, animateSpin]);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  if (!mounted) return null;

  const wonPrize = winIndex !== null ? PRIZES[winIndex] : null;
  const WHEEL_SIZE = isMobile ? 280 : 340;

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        zIndex: 1,
        overflowX: "hidden",
        maxWidth: "100vw",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <GoldParticles />
      {showConfetti && <Confetti />}

      {/* ── Header ── */}
      <header
        style={{
          textAlign: "center",
          paddingTop: 20,
          paddingBottom: 8,
          position: "relative",
          zIndex: 2,
          width: "100%",
        }}
      >
        {/* Coins counter — top right */}
        <div
          style={{
            position: "absolute",
            top: isMobile ? 12 : 16,
            right: isMobile ? 10 : 16,
            display: "flex",
            alignItems: "center",
            gap: 4,
            background: "rgba(26,10,10,0.8)",
            border: "1px solid rgba(218,165,32,0.4)",
            borderRadius: 20,
            padding: isMobile ? "4px 10px" : "6px 14px",
          }}
        >
          <span style={{ fontSize: isMobile ? 14 : 18 }}>{"\ud83e\ude99"}</span>
          <span
            className={coinBump ? "coin-bump" : ""}
            style={{
              color: "#FFD700",
              fontWeight: "bold",
              fontSize: isMobile ? 13 : 16,
              fontFamily: "monospace",
            }}
          >
            {coins.toLocaleString()}
          </span>
        </div>

        <h1
          className="gold-gradient-text"
          style={{
            fontSize: "clamp(28px, 7vw, 56px)",
            fontWeight: 900,
            letterSpacing: 6,
            margin: 0,
            lineHeight: 1.1,
            animation: "text-glow 3s ease-in-out infinite",
            WebkitTextFillColor: "unset",
            background: "linear-gradient(90deg, #FFD700 0%, #FFF8DC 25%, #DAA520 50%, #FFD700 75%, #FFF8DC 100%)",
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text",
            WebkitTextStroke: "0px",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          AREA 025
        </h1>
        <p
          style={{
            color: "#DAA520",
            fontSize: "clamp(13px, 3vw, 20px)",
            margin: "4px 0 0 0",
            letterSpacing: 2,
            textShadow: "0 0 10px rgba(218,165,32,0.4)",
          }}
        >
          {"\u2728"} Spin & Win Big! {"\u2728"}
        </p>
      </header>

      {/* ══ DESKTOP LAYOUT: Characters left + Wheel + Character right ══ */}
      {!isMobile && (
        <section
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0,
            padding: "16px 8px",
            position: "relative",
            zIndex: 2,
            maxWidth: 700,
            width: "100%",
          }}
        >
          {/* Egyptian Character — Left */}
          <div
            className="float-char-left"
            style={{
              flexShrink: 0,
              marginRight: -30,
              zIndex: 3,
              filter: "drop-shadow(0 0 20px rgba(255,215,0,0.4)) drop-shadow(0 4px 12px rgba(0,0,0,0.6))",
            }}
          >
            <img
              src="/assets/character-egyptian.webp"
              alt="Egyptian Goddess"
              width={200}
              height={240}
              style={{ objectFit: "contain", maxHeight: 240 }}
            />
          </div>

          {/* Wheel */}
          <div style={{ position: "relative", zIndex: 2 }}>
            <Wheel rotation={rotation} size={WHEEL_SIZE} />
          </div>

          {/* Prosperity Character — Right */}
          <div
            className="float-char-right"
            style={{
              flexShrink: 0,
              marginLeft: -30,
              zIndex: 3,
              filter: "drop-shadow(0 0 20px rgba(196,30,58,0.4)) drop-shadow(0 4px 12px rgba(0,0,0,0.6))",
            }}
          >
            <img
              src="/assets/character-prosperity.webp"
              alt="Prosperity God"
              width={200}
              height={240}
              style={{ objectFit: "contain", maxHeight: 240 }}
            />
          </div>
        </section>
      )}

      {/* ══ MOBILE LAYOUT: Wheel centered, then characters below ══ */}
      {isMobile && (
        <>
          <section
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 8px 4px",
              position: "relative",
              zIndex: 2,
              width: "100%",
            }}
          >
            <Wheel rotation={rotation} size={WHEEL_SIZE} />
          </section>

          {/* Characters below wheel on mobile */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 12,
              padding: "4px 16px 8px",
              position: "relative",
              zIndex: 2,
            }}
          >
            <img
              src="/assets/character-egyptian.webp"
              alt="Egyptian Goddess"
              style={{
                objectFit: "contain",
                height: 90,
                width: "auto",
                filter: "drop-shadow(0 0 15px rgba(255,215,0,0.4))",
              }}
            />
            <img
              src="/assets/character-prosperity.webp"
              alt="Prosperity God"
              style={{
                objectFit: "contain",
                height: 90,
                width: "auto",
                filter: "drop-shadow(0 0 15px rgba(196,30,58,0.4))",
              }}
            />
          </div>
        </>
      )}

      {/* ── Spin Button ── */}
      <div
        style={{
          textAlign: "center",
          padding: isMobile ? "8px 16px 16px" : "8px 16px 20px",
          position: "relative",
          zIndex: 2,
          width: "100%",
        }}
      >
        {spinsLeft > 0 ? (
          <button
            onClick={handleSpin}
            disabled={spinning}
            className={!spinning ? "pulse-glow-anim" : ""}
            style={{
              background: spinning
                ? "linear-gradient(135deg, #555, #333)"
                : "linear-gradient(135deg, #FFD700, #DAA520, #B8860B)",
              color: spinning ? "#999" : "#1a0a0a",
              border: `3px solid ${spinning ? "#555" : "#C41E3A"}`,
              borderRadius: 50,
              padding: isMobile ? "18px 32px" : "16px 48px",
              fontSize: "clamp(16px, 4vw, 24px)",
              fontWeight: 900,
              cursor: spinning ? "not-allowed" : "pointer",
              letterSpacing: 2,
              textTransform: "uppercase",
              transition: "all 0.3s ease",
              animation: !spinning ? "pulse-btn 2s ease-in-out infinite" : "none",
              textShadow: spinning ? "none" : "0 1px 2px rgba(0,0,0,0.3)",
              width: isMobile ? "90%" : "auto",
              maxWidth: isMobile ? 320 : "none",
              display: isMobile ? "block" : "inline-block",
              margin: isMobile ? "0 auto" : undefined,
            }}
          >
            {spinning ? "Spinning..." : `\ud83c\udfb0 SPIN NOW! (${spinsLeft} left)`}
          </button>
        ) : (
          <div
            className="ornate-border"
            style={{
              display: "inline-block",
              padding: "16px 32px",
              background: "rgba(26,10,10,0.9)",
            }}
          >
            <p style={{ color: "#C41E3A", fontSize: 20, fontWeight: "bold", margin: 0 }}>
              {"\ud83d\udeab"} No Spins Left!
            </p>
            <p style={{ color: "#888", fontSize: 14, margin: "8px 0 0 0" }}>
              Visit{" "}
              <a href="https://v0-area025.vercel.app/" style={{ color: "#FFD700", textDecoration: "underline" }}>
                area025.in
              </a>{" "}
              for more chances
            </p>
          </div>
        )}
      </div>

      {/* ── Winners Ticker ── */}
      <div style={{ width: "100%", position: "relative", zIndex: 2 }}>
        <WinnersTicker />
      </div>

      {/* ── Prizes Grid ── */}
      <section
        style={{
          padding: isMobile ? "16px 12px" : "24px 16px",
          maxWidth: isMobile ? "100%" : 600,
          width: "100%",
          margin: "0 auto",
          position: "relative",
          zIndex: 2,
          boxSizing: "border-box",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            color: "#DAA520",
            fontSize: isMobile ? 15 : 18,
            fontWeight: "bold",
            marginBottom: 12,
            letterSpacing: 2,
            textShadow: "0 0 8px rgba(218,165,32,0.3)",
          }}
        >
          {"\ud83c\udfc6"} PRIZES YOU CAN WIN {"\ud83c\udfc6"}
        </h2>

        {/* Mobile: 4 columns x 2 rows grid */}
        {isMobile ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 8,
            }}
          >
            {PRIZES.map((p, i) => (
              <PrizeCard key={i} prize={p} index={i} compact />
            ))}
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              justifyContent: "center",
            }}
          >
            {PRIZES.map((p, i) => (
              <PrizeCard key={i} prize={p} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* ── Footer ── */}
      <footer
        style={{
          textAlign: "center",
          padding: "20px 16px",
          borderTop: "1px solid rgba(218,165,32,0.2)",
          position: "relative",
          zIndex: 2,
          width: "100%",
          marginTop: "auto",
        }}
      >
        <p style={{ color: "#555", fontSize: 12, margin: 0 }}>
          {"\u00a9"} 2025 Area025. Play responsibly. T&C Apply.
        </p>
      </footer>

      {/* ══════ WIN MODAL ══════ */}
      {showModal && wonPrize && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.85)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10000,
            padding: isMobile ? 10 : 16,
          }}
          onClick={() => {
            if (claimCountdown === null) {
              setShowModal(false);
              setShowConfetti(false);
            }
          }}
        >
          <div
            className="bounce-in-anim"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "linear-gradient(135deg, #1a0a0a 0%, #0a0a0a 50%, #1a0a0a 100%)",
              border: "3px solid #DAA520",
              borderRadius: 24,
              padding: isMobile ? "24px 16px" : "32px 28px",
              textAlign: "center",
              maxWidth: isMobile ? "95%" : 400,
              width: "100%",
              boxShadow:
                "0 0 40px rgba(255,215,0,0.3), 0 0 80px rgba(196,30,58,0.15), 0 20px 60px rgba(0,0,0,0.8)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Decorative gold corner accents */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: 60,
                height: 60,
                borderTop: "3px solid #FFD700",
                borderLeft: "3px solid #FFD700",
                borderRadius: "24px 0 0 0",
                opacity: 0.6,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: 60,
                height: 60,
                borderTop: "3px solid #FFD700",
                borderRight: "3px solid #FFD700",
                borderRadius: "0 24px 0 0",
                opacity: 0.6,
              }}
            />

            <div
              style={{
                fontSize: isMobile ? 12 : 14,
                color: "#DAA520",
                letterSpacing: 3,
                marginBottom: 8,
              }}
            >
              {"\u2728"} CONGRATULATIONS {"\u2728"}
            </div>

            <div style={{ fontSize: isMobile ? 52 : 64, margin: "8px 0" }}>{wonPrize.icon}</div>

            <h2
              className="gold-gradient-text"
              style={{
                fontSize: isMobile ? 26 : 32,
                fontWeight: 900,
                margin: "8px 0",
                letterSpacing: 1,
              }}
            >
              {wonPrize.label}
            </h2>

            <p
              style={{
                color: "#aaa",
                fontSize: isMobile ? 12 : 14,
                margin: "10px 0 16px",
              }}
            >
              You won{" "}
              <span style={{ color: "#FFD700", fontWeight: "bold" }}>{wonPrize.label}</span>!{" "}
              Claim your prize now.
            </p>

            {/* Real UPI Payment Badges — 2x2 grid */}
            <PaymentBadges />

            {/* Claim button */}
            {claimCountdown === null ? (
              <button
                onClick={() => setClaimCountdown(5)}
                style={{
                  background: "linear-gradient(135deg, #FFD700, #DAA520)",
                  color: "#1a0a0a",
                  border: "2px solid #C41E3A",
                  borderRadius: 50,
                  padding: isMobile ? "12px 32px" : "14px 40px",
                  fontSize: isMobile ? 16 : 18,
                  fontWeight: 900,
                  cursor: "pointer",
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  width: "100%",
                  maxWidth: 280,
                  boxShadow: "0 4px 20px rgba(255,215,0,0.3)",
                  transition: "transform 0.2s",
                  display: "block",
                  margin: "0 auto",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
              >
                {"\ud83c\udf81"} Claim Prize
              </button>
            ) : (
              <div>
                <div
                  style={{
                    background: "linear-gradient(135deg, #C41E3A, #8B0000)",
                    color: "#fff",
                    borderRadius: 50,
                    padding: isMobile ? "12px 32px" : "14px 40px",
                    fontSize: isMobile ? 16 : 18,
                    fontWeight: 900,
                    letterSpacing: 1,
                    display: "block",
                    width: "100%",
                    maxWidth: 280,
                    boxShadow: "0 4px 20px rgba(196,30,58,0.3)",
                    margin: "0 auto",
                    boxSizing: "border-box",
                  }}
                >
                  Redirecting in {claimCountdown}s...
                </div>
                <p style={{ color: "#666", fontSize: 12, marginTop: 10 }}>
                  Taking you to area025.in
                </p>
              </div>
            )}

            {/* Spin Again link */}
            {claimCountdown === null && (
              <button
                onClick={() => {
                  setShowModal(false);
                  setShowConfetti(false);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#666",
                  fontSize: 13,
                  cursor: "pointer",
                  textDecoration: "underline",
                  display: "block",
                  margin: "16px auto 0",
                }}
              >
                Spin Again
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
