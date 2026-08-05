import { useGameState, levelFromXp } from "@/lib/game";
import { Sparkles } from "lucide-react";

export function XpBar({ compact = false }: { compact?: boolean }) {
  const { xp } = useGameState();
  const { level, into, need, pct } = levelFromXp(xp);

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-gradient-honey px-2 py-0.5 text-[11px] font-bold text-primary-foreground">L{level}</span>
        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-gradient-honey transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border glass p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-honey-deep" />
          <span className="text-sm font-semibold">Level {level}</span>
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">{into} / {need} XP</span>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-gradient-honey transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 text-xs text-muted-foreground">Total XP: <span className="font-semibold tabular-nums text-foreground">{xp}</span></div>
    </div>
  );
}
