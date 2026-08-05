import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Trophy, X } from "lucide-react";

export function LevelUpModal() {
  const [level, setLevel] = useState<number | null>(null);
  useEffect(() => {
    const h = (e: Event) => {
      const lvl = (e as CustomEvent).detail as number;
      setLevel(lvl);
      confetti({
        particleCount: 180, spread: 90, origin: { y: 0.5 },
        colors: ["#F4C542", "#E0A82E", "#FFD972", "#fff7d6"],
      });
    };
    window.addEventListener("bb:levelup", h as EventListener);
    return () => window.removeEventListener("bb:levelup", h as EventListener);
  }, []);
  if (level == null) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/70 p-4 backdrop-blur-md animate-fade-up">
      <div className="glass-strong relative w-full max-w-md rounded-3xl p-8 text-center shadow-glow">
        <button onClick={() => setLevel(null)} className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-accent" aria-label="Close">
          <X className="h-5 w-5" />
        </button>
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-honey shadow-glow animate-coin-flip">
          <Trophy className="h-11 w-11 text-primary-foreground" />
        </div>
        <div className="mt-5 text-xs uppercase tracking-widest text-muted-foreground">Level Up</div>
        <div className="mt-1 text-6xl font-bold text-gradient-honey">L{level}</div>
        <p className="mt-3 text-lg font-semibold">Your hive just grew. 🐝</p>
        <p className="mt-1 text-sm text-muted-foreground">Keep budgeting, investing, learning.</p>
      </div>
    </div>
  );
}
