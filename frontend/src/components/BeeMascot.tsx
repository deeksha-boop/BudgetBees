import { useEffect, useRef, useState } from "react";
import { Coins } from "lucide-react";

/**
 * Premium animated bee mascot:
 * - mouse parallax
 * - floating motion
 * - wing flutter
 * - soft golden glow
 * - coin sparkles drifting upward
 */
export function BeeMascot({ size = 320 }: { size?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = (e.clientX - cx) / window.innerWidth;
      const dy = (e.clientY - cy) / window.innerHeight;
      setTilt({ x: dx * 18, y: dy * 14 });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Random sparkles
  const sparkles = Array.from({ length: 8 }).map((_, i) => ({
    id: i,
    left: 10 + Math.random() * 80,
    delay: Math.random() * 2.4,
    scale: 0.6 + Math.random() * 0.8,
  }));

  return (
    <div
      ref={wrap}
      className="relative mx-auto"
      style={{ width: size, height: size }}
    >
      {/* Glow */}
      <div
        className="absolute inset-6 rounded-full animate-glow"
        style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--honey) 55%, transparent) 0%, transparent 65%)" }}
      />

      {/* Sparkles */}
      <div className="pointer-events-none absolute inset-0 overflow-visible">
        {sparkles.map((s) => (
          <div
            key={s.id}
            className="absolute bottom-4 animate-sparkle text-honey-deep"
            style={{
              left: `${s.left}%`,
              animationDelay: `${s.delay}s`,
              transform: `scale(${s.scale})`,
            }}
          >
            <Coins className="h-4 w-4 drop-shadow" />
          </div>
        ))}
      </div>

      {/* Bee with tilt + float */}
      <div
        className="relative h-full w-full animate-float will-change-transform transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0)` }}
      >
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_18px_30px_rgba(180,120,0,0.35)]" aria-hidden="true">
          <defs>
            <linearGradient id="bee-body-pro" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="oklch(0.92 0.16 90)" />
              <stop offset="100%" stopColor="oklch(0.7 0.18 65)" />
            </linearGradient>
            <radialGradient id="wing-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="white" stopOpacity="0.95" />
              <stop offset="100%" stopColor="white" stopOpacity="0.4" />
            </radialGradient>
          </defs>
          {/* Wings — flutter */}
          <g className="animate-wing" style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
            <ellipse cx="22" cy="20" rx="12" ry="8" fill="url(#wing-grad)" stroke="oklch(0.18 0.01 80)" strokeWidth="1.5" />
            <ellipse cx="42" cy="20" rx="12" ry="8" fill="url(#wing-grad)" stroke="oklch(0.18 0.01 80)" strokeWidth="1.5" />
          </g>
          {/* Body */}
          <ellipse cx="32" cy="38" rx="18" ry="14" fill="url(#bee-body-pro)" stroke="oklch(0.18 0.01 80)" strokeWidth="2" />
          <path d="M22 32 Q32 38 42 32" stroke="oklch(0.18 0.01 80)" strokeWidth="3" fill="none" />
          <path d="M20 40 Q32 48 44 40" stroke="oklch(0.18 0.01 80)" strokeWidth="3" fill="none" />
          <circle cx="26" cy="34" r="1.6" fill="oklch(0.18 0.01 80)" />
          <circle cx="38" cy="34" r="1.6" fill="oklch(0.18 0.01 80)" />
          <path d="M28 22 Q26 14 22 12" stroke="oklch(0.18 0.01 80)" strokeWidth="1.5" fill="none" />
          <path d="M36 22 Q38 14 42 12" stroke="oklch(0.18 0.01 80)" strokeWidth="1.5" fill="none" />
          <circle cx="22" cy="12" r="1.6" fill="oklch(0.18 0.01 80)" />
          <circle cx="42" cy="12" r="1.6" fill="oklch(0.18 0.01 80)" />
        </svg>
      </div>
    </div>
  );
}
