type Props = {
  value: number; // 0-100
  size?: number;
  stroke?: number;
  label?: string;
  sub?: string;
  tone?: "honey" | "success" | "danger";
};

export function ProgressRing({ value, size = 140, stroke = 12, label, sub, tone = "honey" }: Props) {
  const v = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (v / 100) * c;
  const color = tone === "success" ? "var(--success)" : tone === "danger" ? "var(--destructive)" : "url(#ring-honey)";
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring-honey" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--honey)" />
            <stop offset="100%" stopColor="var(--honey-deep)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color}
          strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
          style={{ transition: "stroke-dasharray 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="text-3xl font-bold tabular-nums">{Math.round(v)}</div>
        {label && <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>}
        {sub && <div className="mt-0.5 text-[11px] text-muted-foreground">{sub}</div>}
      </div>
    </div>
  );
}
