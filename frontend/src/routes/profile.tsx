import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Award, Coins, Flame, Trophy, Calendar } from "lucide-react";
import { Bee } from "@/components/Bee";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — BudgetBees" }] }),
  component: Profile,
});

const badges = [
  { name: "Saver Bee", desc: "Saved 10% for 3 months", earned: true, icon: Coins },
  { name: "Investor Bee", desc: "Diversified portfolio", earned: true, icon: Trophy },
  { name: "Crisis Survivor", desc: "Survived a crisis", earned: false, icon: Flame },
  { name: "Streak Master", desc: "7-day streak", earned: false, icon: Calendar },
];

function Profile() {
  return (
    <AppLayout coins={6100}>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-honey shadow-glow">
              <Bee className="h-16 w-16" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-3xl">Worker Bee</h1>
              <p className="text-muted-foreground">worker.bee@budgetbees.app</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold">Level 4</span>
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold">Joined 2026</span>
              </div>
            </div>
            <Link to="/settings">
              <Button variant="outline" className="rounded-full">Edit profile</Button>
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Stat label="Total coins earned" value="14,820" />
            <Stat label="Months simulated" value="3" />
            <Stat label="Badges" value="2 / 4" />
          </div>
        </div>

        <h2 className="mt-10 text-2xl">Badges</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {badges.map((b) => (
            <div
              key={b.name}
              className={`rounded-2xl border p-5 shadow-soft ${b.earned ? "bg-card" : "bg-muted opacity-60"}`}
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${b.earned ? "bg-gradient-honey text-primary-foreground" : "bg-secondary"}`}>
                <b.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-semibold">{b.name}</h3>
              <p className="text-xs text-muted-foreground">{b.desc}</p>
              <div className="mt-2 text-xs font-semibold">
                {b.earned ? <span className="text-success">Unlocked</span> : <span className="text-muted-foreground">Locked</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-muted p-4 text-center">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{value}</div>
    </div>
  );
}
