type Props = { className?: string };

export function Bee({ className = "h-10 w-10" }: Props) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="bee-body" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.92 0.16 90)" />
          <stop offset="100%" stopColor="oklch(0.72 0.17 70)" />
        </linearGradient>
      </defs>
      {/* wings */}
      <ellipse cx="22" cy="20" rx="12" ry="8" fill="white" opacity="0.85" stroke="oklch(0.18 0.01 80)" strokeWidth="1.5" />
      <ellipse cx="42" cy="20" rx="12" ry="8" fill="white" opacity="0.85" stroke="oklch(0.18 0.01 80)" strokeWidth="1.5" />
      {/* body */}
      <ellipse cx="32" cy="38" rx="18" ry="14" fill="url(#bee-body)" stroke="oklch(0.18 0.01 80)" strokeWidth="2" />
      {/* stripes */}
      <path d="M22 32 Q32 38 42 32" stroke="oklch(0.18 0.01 80)" strokeWidth="3" fill="none" />
      <path d="M20 40 Q32 48 44 40" stroke="oklch(0.18 0.01 80)" strokeWidth="3" fill="none" />
      {/* eyes */}
      <circle cx="26" cy="34" r="1.6" fill="oklch(0.18 0.01 80)" />
      <circle cx="38" cy="34" r="1.6" fill="oklch(0.18 0.01 80)" />
      {/* antennae */}
      <path d="M28 22 Q26 14 22 12" stroke="oklch(0.18 0.01 80)" strokeWidth="1.5" fill="none" />
      <path d="M36 22 Q38 14 42 12" stroke="oklch(0.18 0.01 80)" strokeWidth="1.5" fill="none" />
      <circle cx="22" cy="12" r="1.6" fill="oklch(0.18 0.01 80)" />
      <circle cx="42" cy="12" r="1.6" fill="oklch(0.18 0.01 80)" />
    </svg>
  );
}
