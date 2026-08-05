import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Award, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/results")({
  head: () => ({ meta: [{ title: "Your Results — BudgetBees" }] }),
  component: Results,
});

const series = [
  { month: "Start", balance: 5000 },
  { month: "M1", balance: 5400 },
  { month: "M2", balance: 4800 },
  { month: "M3", balance: 6100 },
];

const score = 78;
const badge = score >= 80 ? "Investor Bee" : score >= 60 ? "Balanced Bee" : score >= 40 ? "Saver Bee" : "Reckless Bee";

const insights = [
  "You kept rent under 30% — solid foundation.",
  "SIPs grew steadily; one stock dip cost you 8%.",
  "Impulse score dropped from 64 to 28 over 3 months.",
];

function Results() {
  return (
    <AppLayout coins={6100}>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-3xl">Your 3-Month Report</h1>
        <p className="text-muted-foreground">Here's how the journey went.</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border bg-card p-6 text-center shadow-soft">
            <div className="text-sm text-muted-foreground">Financial Health Score</div>
            <div className="mt-2 text-6xl font-bold text-gradient-honey">{score}</div>
            <div className="mt-2 text-xs text-muted-foreground">out of 100</div>
          </div>

          <div className="rounded-3xl bg-gradient-honey p-6 text-center text-primary-foreground shadow-glow">
            <Award className="mx-auto h-10 w-10" />
            <div className="mt-2 text-sm opacity-80">Badge unlocked</div>
            <div className="mt-1 text-2xl font-bold">{badge}</div>
            <p className="mt-2 text-xs opacity-90">For balanced budgeting and steady investing.</p>
          </div>

          <div className="rounded-3xl border bg-card p-6 shadow-soft">
            <div className="text-sm text-muted-foreground">Final Balance</div>
            <div className="mt-2 text-4xl font-bold tabular-nums">6,100</div>
            <div className="text-sm text-success">+1,100 coins</div>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border bg-card p-6 shadow-soft">
          <h2 className="text-xl">Balance over time</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" />
                <Tooltip />
                <Line type="monotone" dataKey="balance" stroke="var(--honey-deep)" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border bg-card p-6 shadow-soft">
            <h3 className="text-lg">Key Insights</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {insights.map((i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-honey-deep" />
                  {i}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border bg-card p-6 shadow-soft">
            <h3 className="text-lg">What's next</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Replay with a tougher salary, or jump into the crisis challenge.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/onboarding">
                <Button className="rounded-full">
                  <RotateCcw className="mr-2 h-4 w-4" /> Play Again
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" className="rounded-full">
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
