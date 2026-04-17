"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Reveal } from "./components/Reveal";
import {
  CoinIcon,
  ShieldCheckIcon,
  SparkIcon,
  UserPlusIcon,
  WalletIcon,
  ZapIcon,
} from "./components/Icons";

// ============================================================
// Config — preserved verbatim from the original
// ============================================================
const REGISTER_URL = "https://v0-area025.vercel.app/register";
const WITHDRAWAL_URL = "https://v0-area025.vercel.app/";
const FALLBACK_URL = "https://v0-area025.vercel.app/";

type Prize = { amount: number; label: string };

const PRIZES: Prize[] = [
  { amount: 50, label: "₹50" },
  { amount: 100, label: "₹100" },
  { amount: 25, label: "₹25" },
  { amount: 200, label: "₹200" },
  { amount: 75, label: "₹75" },
  { amount: 150, label: "₹150" },
  { amount: 500, label: "₹500" },
  { amount: 10, label: "₹10" },
  { amount: 225, label: "₹225" }, // rigged win
];

const RIGGED_WIN_INDEX = 8;

const WINNERS = [
  { name: "Rahul S.", amount: 225, city: "Mumbai" },
  { name: "Priya K.", amount: 500, city: "Delhi" },
  { name: "Amit P.", amount: 150, city: "Bangalore" },
  { name: "Sneha R.", amount: 225, city: "Pune" },
  { name: "Vikram G.", amount: 300, city: "Hyderabad" },
  { name: "Ananya M.", amount: 225, city: "Chennai" },
  { name: "Rohit D.", amount: 100, city: "Kolkata" },
  { name: "Kavya I.", amount: 225, city: "Jaipur" },
  { name: "Arjun S.", amount: 225, city: "Ahmedabad" },
  { name: "Meera N.", amount: 200, city: "Lucknow" },
];

// ============================================================
// Wheel
// ============================================================
type WheelProps = {
  rotation: number;
  spinning: boolean;
};

function Wheel({ rotation, spinning }: WheelProps) {
  const slices = PRIZES.length;
  const sliceAngle = 360 / slices;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[360px] sm:max-w-[440px]">
      {/* Outer gold ring */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, var(--gold-500), var(--gold-300), var(--gold-500), var(--gold-700), var(--gold-500))",
          padding: 6,
          boxShadow: "var(--shadow-lg), var(--shadow-gold-glow)",
        }}
      >
        <div
          className="h-full w-full rounded-full"
          style={{ background: "var(--bg-base)" }}
        />
      </div>

      {/* Slices */}
      <svg
        viewBox="0 0 200 200"
        className="absolute inset-[6px] block"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: spinning
            ? "transform 5s cubic-bezier(0.17, 0.67, 0.12, 0.99)"
            : "none",
          willChange: "transform",
        }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="hubGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#F0DC98" />
            <stop offset="55%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#6B5315" />
          </radialGradient>
        </defs>
        {PRIZES.map((prize, i) => {
          const startAngle = i * sliceAngle - 90;
          const endAngle = startAngle + sliceAngle;
          const startRad = (startAngle * Math.PI) / 180;
          const endRad = (endAngle * Math.PI) / 180;
          const largeArc = sliceAngle > 180 ? 1 : 0;

          const x1 = 100 + 95 * Math.cos(startRad);
          const y1 = 100 + 95 * Math.sin(startRad);
          const x2 = 100 + 95 * Math.cos(endRad);
          const y2 = 100 + 95 * Math.sin(endRad);

          const isRigged = i === RIGGED_WIN_INDEX;
          const isAlt = i % 2 === 0;
          const fill = isRigged
            ? "url(#hubGlow)"
            : isAlt
              ? "#1c1916"
              : "#241f18";

          const midAngle = startAngle + sliceAngle / 2;
          const midRad = (midAngle * Math.PI) / 180;
          const textX = 100 + 58 * Math.cos(midRad);
          const textY = 100 + 58 * Math.sin(midRad);

          return (
            <g key={`slice-${i}`}>
              <path
                d={`M 100 100 L ${x1} ${y1} A 95 95 0 ${largeArc} 1 ${x2} ${y2} Z`}
                fill={fill}
                stroke="rgba(212,175,55,0.35)"
                strokeWidth="0.6"
              />
              <text
                x={textX}
                y={textY}
                fill={isRigged ? "#1a1408" : "#f0dc98"}
                fontSize="11"
                fontWeight={isRigged ? "800" : "600"}
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(${midAngle + 90} ${textX} ${textY})`}
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {prize.label}
              </text>
            </g>
          );
        })}
        {/* Hub */}
        <circle
          cx="100"
          cy="100"
          r="18"
          fill="url(#hubGlow)"
          stroke="#6B5315"
          strokeWidth="1"
        />
        <circle
          cx="100"
          cy="100"
          r="6"
          fill="#1a1408"
          opacity="0.7"
        />
      </svg>

      {/* Pointer */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2"
        style={{
          width: 0,
          height: 0,
          borderLeft: "14px solid transparent",
          borderRight: "14px solid transparent",
          borderTop: "24px solid var(--gold-400)",
          filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.6))",
        }}
      />
    </div>
  );
}

// ============================================================
// Confetti (reduced-motion aware, mounted only when triggered)
// ============================================================
function Confetti({ run }: { run: boolean }) {
  if (!run) return null;
  const pieces = Array.from({ length: 40 });
  const colors = ["#D4AF37", "#F0DC98", "#9A1B2F", "#F5F1E8"];
  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const duration = 2.4 + Math.random() * 1.8;
        const delay = Math.random() * 0.6;
        const color = colors[i % colors.length];
        const size = 6 + Math.random() * 6;
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              left: `${left}%`,
              top: "-10vh",
              width: size,
              height: size * 0.4,
              background: color,
              borderRadius: 2,
              animation: `confettiFall ${duration}s ${delay}s cubic-bezier(0.2,0.8,0.2,1) forwards`,
            }}
          />
        );
      })}
    </div>
  );
}

// ============================================================
// Winners ticker
// ============================================================
function WinnersTicker() {
  const loop = useMemo(() => [...WINNERS, ...WINNERS], []);
  return (
    <div
      className="marquee-mask w-full overflow-hidden border-y"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="anim-marquee flex gap-10 whitespace-nowrap py-3">
        {loop.map((w, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-2 text-sm"
            style={{ color: "var(--ivory-muted)" }}
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--gold-500)" }}
            />
            <span>{w.name}</span>
            <span style={{ color: "var(--ivory-faint)" }}>·</span>
            <span style={{ color: "var(--gold-300)", fontWeight: 600 }}>
              won ₹{w.amount}
            </span>
            <span style={{ color: "var(--ivory-faint)" }}>· {w.city}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// Payment badges — official UPI ecosystem brands
// SVG marks are CSS-drawn approximations for now (to be swapped
// with official brand SVGs in a follow-up asset commit).
// ============================================================
function PaymentBadges() {
  const brands = [
    { name: "UPI", bg: "#FFFFFF", fg: "#061B3F" },
    { name: "Google Pay", bg: "#FFFFFF", fg: "#1a1a1a" },
    { name: "PhonePe", bg: "#5F259F", fg: "#FFFFFF" },
    { name: "Paytm", bg: "#FFFFFF", fg: "#00BAF2" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {brands.map((b) => (
        <div
          key={b.name}
          className="flex h-14 items-center justify-center rounded-xl border"
          style={{
            background: b.bg,
            borderColor: "var(--border-subtle)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <span
            className="text-[13px] font-semibold tracking-tight"
            style={{ color: b.fg, letterSpacing: "-0.01em" }}
          >
            {b.name}
          </span>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// Main page
// ============================================================
export default function Home() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [spinsLeft, setSpinsLeft] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [coins, setCoins] = useState(1245);
  const [coinBump, setCoinBump] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [confetti, setConfetti] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-increment coins, preserved
  useEffect(() => {
    const id = setInterval(() => {
      setCoins((c) => c + 1);
      setCoinBump(true);
      setTimeout(() => setCoinBump(false), 420);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const cleanupTimers = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
  }, []);

  useEffect(() => () => cleanupTimers(), [cleanupTimers]);

  const handleSpin = useCallback(() => {
    if (spinning || spinsLeft <= 0) return;
    setSpinning(true);
    setSpinsLeft((n) => n - 1);

    const slices = PRIZES.length;
    const sliceAngle = 360 / slices;
    // Land so that RIGGED_WIN_INDEX sits at top (under pointer).
    const targetAngle = 360 - RIGGED_WIN_INDEX * sliceAngle - sliceAngle / 2;
    const extraSpins = 6;
    const finalRotation = 360 * extraSpins + targetAngle;
    setRotation(finalRotation);

    timerRef.current = setTimeout(() => {
      setSpinning(false);
      setShowModal(true);
      setConfetti(true);
      setTimeout(() => setConfetti(false), 4200);
      startCountdown();
    }, 5100);
  }, [spinning, spinsLeft]);

  const startCountdown = useCallback(() => {
    setCountdown(5);
    countdownRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c === null) return null;
        if (c <= 1) {
          if (countdownRef.current) clearInterval(countdownRef.current);
          if (typeof window !== "undefined") {
            window.location.href = REGISTER_URL;
          }
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  }, []);

  const cancelCountdown = useCallback(() => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    setCountdown(null);
  }, []);

  return (
    <>
      {/* ========== HEADER ========== */}
      <header
        className="sticky top-0 z-40 backdrop-blur"
        style={{
          background: "rgba(11,10,9,0.7)",
          borderBottom: "1px solid var(--border-hairline)",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a
            href="/"
            className="flex items-center gap-2"
            aria-label="Area 025 home"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-md border"
              style={{
                borderColor: "var(--border-strong)",
                background: "var(--bg-surface)",
              }}
            >
              <SparkIcon
                width={16}
                height={16}
                style={{ color: "var(--gold-400)" }}
              />
            </span>
            <span
              className="font-display text-[18px] font-semibold tracking-tight"
              style={{ color: "var(--ivory)" }}
            >
              Area <span className="text-gradient-gold">025</span>
            </span>
          </a>
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm tabular-nums ${coinBump ? "anim-coin-bump" : ""}`}
            style={{
              borderColor: "var(--border-subtle)",
              background: "var(--bg-surface)",
              color: "var(--gold-300)",
            }}
            aria-live="polite"
          >
            <CoinIcon
              width={14}
              height={14}
              style={{ color: "var(--gold-400)" }}
            />
            <span className="font-semibold">{coins.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </header>

      {/* ========== HERO + WHEEL ========== */}
      <main className="relative z-10">
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 sm:pt-16">
          <Reveal className="text-center">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em]"
              style={{
                borderColor: "var(--border-subtle)",
                background: "var(--bg-surface)",
                color: "var(--gold-300)",
              }}
            >
              <ZapIcon width={12} height={12} /> Live rewards
            </span>
            <h1
              className="font-display mt-6 text-[44px] font-semibold leading-[1.05] sm:text-[64px]"
              style={{ color: "var(--ivory)" }}
            >
              Spin.{" "}
              <span className="text-gradient-gold">Win</span> real
              <br className="hidden sm:block" /> UPI cashback.
            </h1>
            <p
              className="mx-auto mt-5 max-w-xl text-[15px] sm:text-[17px]"
              style={{ color: "var(--ivory-muted)" }}
            >
              One spin, instant credit to PhonePe, GPay, Paytm, or BHIM UPI.
              Register once — withdraw anytime.
            </p>
          </Reveal>

          <Reveal delay={120} className="mt-10 sm:mt-14">
            <div className="mx-auto w-full max-w-md">
              <Wheel rotation={rotation} spinning={spinning} />
            </div>
          </Reveal>

          {/* CTA group */}
          <Reveal delay={220} className="mx-auto mt-10 w-full max-w-md">
            <button
              type="button"
              onClick={handleSpin}
              disabled={spinning || spinsLeft <= 0}
              className={`btn btn-primary btn-xl btn-full ${!spinning && spinsLeft > 0 ? "anim-soft-pulse" : ""}`}
              aria-label={
                spinsLeft > 0 ? "Spin the wheel now" : "No spins remaining"
              }
              style={
                spinning || spinsLeft <= 0
                  ? { opacity: 0.55, cursor: "not-allowed" }
                  : undefined
              }
            >
              <SparkIcon width={18} height={18} />
              {spinning
                ? "Spinning…"
                : spinsLeft > 0
                  ? "Spin now"
                  : "Out of spins"}
            </button>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <a
                href={REGISTER_URL}
                className="btn btn-secondary btn-lg"
                aria-label="Register for Area 025"
                rel="noopener"
              >
                <UserPlusIcon width={18} height={18} />
                Register
              </a>
              <a
                href={WITHDRAWAL_URL}
                className="btn btn-secondary btn-lg"
                aria-label="Withdraw your winnings"
                rel="noopener"
              >
                <WalletIcon width={18} height={18} />
                Withdrawal
              </a>
            </div>

            <p
              className="mt-4 text-center text-[12px]"
              style={{ color: "var(--ivory-faint)" }}
            >
              {spinsLeft > 0
                ? `${spinsLeft} free spin available · takes 5 seconds`
                : "No spins left — "}
              {spinsLeft <= 0 && (
                <a
                  href={FALLBACK_URL}
                  className="underline-offset-4 hover:underline"
                  style={{ color: "var(--gold-300)" }}
                >
                  continue at area025.in
                </a>
              )}
            </p>
          </Reveal>
        </section>

        {/* ========== TICKER ========== */}
        <section className="mt-6">
          <WinnersTicker />
        </section>

        {/* ========== TRUST ROW ========== */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <Reveal>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  icon: <ShieldCheckIcon width={18} height={18} />,
                  title: "Secure UPI",
                  body:
                    "Payouts via RBI-regulated partners direct to your UPI ID.",
                },
                {
                  icon: <ZapIcon width={18} height={18} />,
                  title: "Instant credit",
                  body:
                    "Winnings reflect in your wallet within seconds of registration.",
                },
                {
                  icon: <SparkIcon width={18} height={18} />,
                  title: "No gimmicks",
                  body:
                    "Single register step. No surveys, no OTP spam, no app install.",
                },
              ].map((f, i) => (
                <div
                  key={f.title}
                  className="card card-hover p-5"
                  style={{ transitionDelay: `${i * 60}ms` }}
                >
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{
                      background: "var(--bg-elevated)",
                      color: "var(--gold-400)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    {f.icon}
                  </div>
                  <h3
                    className="mt-4 text-[15px] font-semibold"
                    style={{ color: "var(--ivory)" }}
                  >
                    {f.title}
                  </h3>
                  <p
                    className="mt-1 text-[14px] leading-relaxed"
                    style={{ color: "var(--ivory-muted)" }}
                  >
                    {f.body}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* ========== PAYMENT BADGES ========== */}
        <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <Reveal>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h2
                  className="font-display text-[20px] font-semibold"
                  style={{ color: "var(--ivory)" }}
                >
                  Receive instantly on
                </h2>
                <span
                  className="text-[12px] uppercase tracking-[0.18em]"
                  style={{ color: "var(--gold-400)" }}
                >
                  UPI
                </span>
              </div>
              <div className="mt-5">
                <PaymentBadges />
              </div>
            </div>
          </Reveal>
        </section>

        {/* ========== PRIZE GRID ========== */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <Reveal>
            <h2
              className="font-display text-[22px] font-semibold sm:text-[28px]"
              style={{ color: "var(--ivory)" }}
            >
              Today's prize pool
            </h2>
            <p
              className="mt-1 text-[14px]"
              style={{ color: "var(--ivory-muted)" }}
            >
              Every slice pays out. Top slice pays the most.
            </p>
          </Reveal>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {[...PRIZES]
              .sort((a, b) => b.amount - a.amount)
              .slice(0, 10)
              .map((p, i) => (
                <Reveal key={`${p.amount}-${i}`} delay={i * 35}>
                  <div className="card card-hover flex h-24 flex-col items-center justify-center">
                    <span
                      className="font-display text-[22px] font-semibold tabular-nums"
                      style={{ color: "var(--gold-300)" }}
                    >
                      {p.label}
                    </span>
                    <span
                      className="mt-1 text-[11px] uppercase tracking-[0.14em]"
                      style={{ color: "var(--ivory-faint)" }}
                    >
                      cashback
                    </span>
                  </div>
                </Reveal>
              ))}
          </div>
        </section>

        {/* ========== FOOTER ========== */}
        <footer
          className="border-t"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-center text-[12px] sm:flex-row sm:justify-between sm:px-6 sm:text-left">
            <span style={{ color: "var(--ivory-faint)" }}>
              © {new Date().getFullYear()} Area 025. Play responsibly. 18+ only.
            </span>
            <span style={{ color: "var(--ivory-faint)" }}>
              Payouts via NPCI UPI partners.
            </span>
          </div>
        </footer>
      </main>

      {/* ========== WIN MODAL ========== */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="win-title"
          className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
          style={{
            background: "rgba(0,0,0,0.72)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
        >
          <div
            className="anim-modal-in w-full max-w-md border p-6 sm:rounded-2xl"
            style={{
              background: "var(--bg-modal)",
              borderColor: "var(--border-strong)",
              borderRadius: "20px 20px 0 0",
              boxShadow: "var(--shadow-lg), var(--shadow-gold-glow)",
            }}
          >
            <div className="text-center">
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{
                  borderColor: "var(--border-strong)",
                  color: "var(--gold-300)",
                }}
              >
                <SparkIcon width={12} height={12} /> Winner
              </span>
              <h2
                id="win-title"
                className="font-display mt-4 text-[32px] font-semibold leading-tight"
                style={{ color: "var(--ivory)" }}
              >
                You won{" "}
                <span className="text-gradient-gold">
                  {PRIZES[RIGGED_WIN_INDEX].label}
                </span>
              </h2>
              <p
                className="mx-auto mt-2 max-w-xs text-[14px]"
                style={{ color: "var(--ivory-muted)" }}
              >
                Register to claim your cashback instantly to any UPI app.
              </p>
            </div>

            <div className="mt-5">
              <PaymentBadges />
            </div>

            <a
              href={REGISTER_URL}
              className="btn btn-primary btn-lg btn-full mt-6"
              onClick={cancelCountdown}
            >
              <UserPlusIcon width={18} height={18} />
              Register to claim
              {countdown !== null && countdown > 0 && (
                <span
                  className="ml-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
                  style={{
                    background: "rgba(26,20,8,0.25)",
                    color: "#1a1408",
                  }}
                >
                  {countdown}s
                </span>
              )}
            </a>

            <a
              href={WITHDRAWAL_URL}
              className="btn btn-ghost btn-full mt-2 text-[13px]"
              onClick={cancelCountdown}
            >
              <WalletIcon width={14} height={14} />
              Or go to withdrawal
            </a>

            <button
              type="button"
              onClick={() => {
                cancelCountdown();
                setShowModal(false);
              }}
              className="mt-3 block w-full text-center text-[12px]"
              style={{ color: "var(--ivory-faint)" }}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <Confetti run={confetti} />
    </>
  );
}
