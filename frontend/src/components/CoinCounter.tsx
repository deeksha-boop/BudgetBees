import { useEffect, useRef, useState } from "react";
import { Coins } from "lucide-react";

type Props = { value: number; label?: string; className?: string };

export function CoinCounter({ value, label, className = "" }: Props) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const start = prev.current;
    const diff = value - start;
    if (diff === 0) return;
    setPulse(true);
    const dur = 600;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(start + diff * eased));
      if (p < 1) raf = requestAnimationFrame(step);
      else {
        prev.current = value;
        setTimeout(() => setPulse(false), 300);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full bg-gradient-honey px-4 py-2 font-bold text-primary-foreground shadow-soft transition-transform ${
        pulse ? "scale-110" : ""
      } ${className}`}
    >
      <Coins className="h-5 w-5" />
      <span className="tabular-nums">{display.toLocaleString()}</span>
      {label && <span className="text-xs font-medium opacity-80">{label}</span>}
    </div>
  );
}
