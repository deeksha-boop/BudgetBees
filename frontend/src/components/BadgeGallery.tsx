import { Lock } from "lucide-react";
import { Badge, BADGES, BadgeId, RARITY_STYLES } from "@/lib/game";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function BadgeGallery({ unlocked }: { unlocked: BadgeId[] }) {
  return (
    <TooltipProvider delayDuration={150}>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {BADGES.map((b) => (
          <BadgeCard key={b.id} b={b} unlocked={unlocked.includes(b.id)} />
        ))}
      </div>
    </TooltipProvider>
  );
}

function BadgeCard({ b, unlocked }: { b: Badge; unlocked: boolean }) {
  const r = RARITY_STYLES[b.rarity];
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={`group relative overflow-hidden rounded-2xl border p-4 transition-all duration-300 ${
            unlocked
              ? `glass shadow-soft hover:-translate-y-1 hover:scale-[1.02] ${r.ring} ${r.glow} animate-fade-in`
              : "bg-muted/40 grayscale opacity-60 hover:opacity-80 hover:grayscale-0"
          }`}
        >
          {!unlocked && (
            <div className="absolute right-2 top-2 rounded-full bg-background/80 p-1 backdrop-blur">
              <Lock className="h-3 w-3 text-muted-foreground" />
            </div>
          )}
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl transition-transform ${
                unlocked ? "bg-gradient-honey group-hover:scale-110 group-hover:rotate-6" : "bg-muted"
              }`}
            >
              <span>{b.emoji}</span>
            </div>
            <div className="min-w-0">
              <div className="truncate font-semibold">{b.name}</div>
              <div className="truncate text-xs text-muted-foreground">{b.desc}</div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${r.chip}`}>
              {b.rarity}
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-honey-deep">
              {unlocked ? `+${b.xp} XP` : `Locked`}
            </span>
          </div>
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs">
        <div className="space-y-1">
          <div className="font-semibold">{b.name} — {b.rarity}</div>
          <div className="text-xs opacity-90">How to unlock: {b.criteria}</div>
          {!unlocked && b.minXp > 0 && (
            <div className="text-xs opacity-80">Requires {b.minXp.toLocaleString()} total XP.</div>
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
