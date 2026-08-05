import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { SpendingGame } from "@/components/games/SpendingGame";
import { InvestmentGame } from "@/components/games/InvestmentGame";
import { CrisisGame } from "@/components/games/CrisisGame";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { ShoppingBag, TrendingUp, AlertTriangle, Clock, Award, Target, PlayCircle } from "lucide-react";

export const Route = createFileRoute("/games")({
  head: () => ({
    meta: [
      { title: "Games — BudgetBees" },
      { name: "description", content: "Play BudgetBees money-skill games: spending, investing, and crisis decisions." },
    ],
  }),
  component: Games,
});

type GameKey = "spending" | "invest" | "crisis";

type GameMeta = {
  key: GameKey;
  title: string;
  short: string;
  objective: string;
  difficulty: "Easy" | "Medium" | "Hard";
  duration: string;
  xp: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  rules: string[];
};

const GAMES: GameMeta[] = [
  {
    key: "spending",
    title: "Impulse Spending Challenge",
    short: "Resist the dopamine. Buy only what you actually need.",
    objective: "Learn to separate wants from needs in real time.",
    difficulty: "Easy",
    duration: "15 sec",
    xp: "+50–230 XP",
    icon: ShoppingBag,
    accent: "from-amber-400 to-orange-500",
    rules: [
      "An item appears every couple of seconds.",
      "Tap Buy for needs, Save Money for wants.",
      "Score 85%+ to unlock Impulse Master.",
    ],
  },
  {
    key: "invest",
    title: "Investment Simulator",
    short: "Build a portfolio across FD, SIP, MF, Gold, Real Estate, Stocks.",
    objective: "Understand risk vs return and the power of diversification.",
    difficulty: "Medium",
    duration: "5–10 min",
    xp: "+5 XP / trade",
    icon: TrendingUp,
    accent: "from-emerald-400 to-teal-500",
    rules: [
      "Allocate coins across asset classes.",
      "Simulate months and watch the chart move.",
      "Hold 3+ assets to unlock Diversifier.",
    ],
  },
  {
    key: "crisis",
    title: "Crisis Challenge",
    short: "20+ random life events. Pick wisely under pressure.",
    objective: "Build the instinct to use savings before debt.",
    difficulty: "Hard",
    duration: "1 min / round",
    xp: "+40–100 XP",
    icon: AlertTriangle,
    accent: "from-rose-400 to-red-500",
    rules: [
      "A random crisis is revealed in a popup.",
      "Choose: Use Savings, Cut Expenses, or Loan.",
      "Survive 3 to unlock Crisis Survivor.",
    ],
  },
];

function Games() {
  const [open, setOpen] = useState<GameKey | null>(null);

  return (
    <AppLayout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold">
            <PlayCircle className="h-3.5 w-3.5" /> Games Hub
          </span>
          <h1 className="mt-3 text-4xl">Pick a game. Build a money skill.</h1>
          <p className="text-muted-foreground">Every game is replayable, awards XP, and unlocks badges.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {GAMES.map((g) => (
            <GameCard key={g.key} g={g} onStart={() => setOpen(g.key)} />
          ))}
        </div>

        <Dialog open={open !== null} onOpenChange={(v) => !v && setOpen(null)}>
          <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">
                {open ? GAMES.find((g) => g.key === open)?.title : ""}
              </DialogTitle>
              <DialogDescription>
                {open ? GAMES.find((g) => g.key === open)?.objective : ""}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-2">
              {open === "spending" && <SpendingGame autoStart />}
              {open === "invest" && <InvestmentGame />}
              {open === "crisis" && <CrisisGame />}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}

function GameCard({ g, onStart }: { g: GameMeta; onStart: () => void }) {
  const Icon = g.icon;
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-3xl border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-glow">
      <div className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-br opacity-20 ${g.accent}`} />
      <div className="relative flex items-start justify-between">
        <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-soft ${g.accent}`}>
          <Icon className="h-6 w-6" />
        </span>
        <span className="rounded-full bg-accent px-2 py-1 text-[10px] font-bold uppercase tracking-wider">
          {g.difficulty}
        </span>
      </div>

      <h3 className="mt-4 text-xl font-semibold">{g.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{g.short}</p>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <Meta icon={Target} label="Goal" value="Skill" />
        <Meta icon={Clock} label="Time" value={g.duration} />
        <Meta icon={Award} label="Reward" value={g.xp} />
      </div>

      <div className="mt-4 rounded-2xl bg-accent/60 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">How it works</div>
        <ul className="mt-2 space-y-1 text-sm">
          {g.rules.map((r, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-honey-deep">•</span>
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </div>

      <Button onClick={onStart} size="lg" className="mt-5 w-full rounded-full">
        <PlayCircle className="mr-2 h-4 w-4" /> Start Game
      </Button>
    </div>
  );
}

function Meta({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-background p-2">
      <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div className="text-xs font-semibold">{value}</div>
    </div>
  );
}
