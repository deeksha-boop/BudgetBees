import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line } from "recharts";
import { Flame, TrendingUp, Target } from "lucide-react";
import { XpBar } from "@/components/XpBar";
import { BadgeGallery } from "@/components/BadgeGallery";
import { BADGES, useGameState } from "@/lib/game";

export const Route = createFileRoute("/progress")({
  head: () => ({ meta: [{ title: "Progress — BudgetBees" }] }),
  component: Progress,
});

const monthly = [
  { month: "M1", saved: 1200, spent: 3800 },
  { month: "M2", saved: 1400, spent: 3600 },
  { month: "M3", saved: 1800, spent: 3200 },
];
const score = [
  { month: "M1", score: 58 }, { month: "M2", score: 70 }, { month: "M3", score: 78 },
];

function Progress() {
  const { badges } = useGameState();
  return (
    <AppLayout coins={6100}>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold">
            <Flame className="h-3.5 w-3.5" /> Your financial journey, gamified
          </span>
          <h1 className="mt-3 text-4xl">Your Progress</h1>
          <p className="text-muted-foreground">Earn BeeCoins. Build wealth. Level up life.</p>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2"><XpBar /></div>
          <Stat icon={Flame} label="Current streak" value="7 days" tone="honey" />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat icon={TrendingUp} label="Avg monthly savings" value="1,467 coins" tone="success" />
          <Stat icon={Target} label="Goal completion" value="78%" tone="muted" />
          <Stat icon={Flame} label="Badges unlocked" value={`${badges.length} / ${BADGES.length}`} tone="honey" />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card title="Saved vs Spent">
            <div className="h-64">
              <ResponsiveContainer><BarChart data={monthly}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" />
                <Tooltip />
                <Bar dataKey="saved" fill="var(--honey-deep)" radius={[8, 8, 0, 0]} />
                <Bar dataKey="spent" fill="oklch(0.62 0.22 28)" radius={[8, 8, 0, 0]} />
              </BarChart></ResponsiveContainer>
            </div>
          </Card>
          <Card title="Health score trend">
            <div className="h-64">
              <ResponsiveContainer><LineChart data={score}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="var(--honey-deep)" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart></ResponsiveContainer>
            </div>
          </Card>
        </div>

        <div className="mt-6 glass rounded-3xl p-6 shadow-soft">
          <h2 className="text-2xl">Badge Collection</h2>
          <p className="text-sm text-muted-foreground">Complete actions across the app to earn badges and XP.</p>
          <div className="mt-5"><BadgeGallery unlocked={badges} /></div>
        </div>

        <div className="mt-6 glass rounded-3xl p-6 shadow-soft">
          <h2 className="text-xl">Goals</h2>
          <div className="mt-4 space-y-4">
            {[
              { label: "Save 5,000 coins", pct: 76 },
              { label: "Invest in 3 asset classes", pct: 100 },
              { label: "Survive 1 crisis", pct: 0 },
            ].map((g) => (
              <div key={g.label}>
                <div className="flex justify-between text-sm">
                  <span>{g.label}</span>
                  <span className="font-semibold">{g.pct}%</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-gradient-honey transition-all" style={{ width: `${g.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-3xl p-6 shadow-soft">
      <h2 className="text-xl">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, tone }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; tone: "honey" | "success" | "muted" }) {
  const cls = { honey: "bg-gradient-honey text-primary-foreground", success: "bg-success text-success-foreground", muted: "bg-secondary text-secondary-foreground" }[tone];
  return (
    <div className="glass rounded-2xl p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-full ${cls}`}><Icon className="h-4 w-4" /></span>
      </div>
      <div className="mt-3 text-2xl font-bold tabular-nums">{value}</div>
    </div>
  );
}
