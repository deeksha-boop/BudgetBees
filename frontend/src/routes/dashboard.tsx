import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, useEffect, useRef } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Home, UtensilsCrossed, Bus, Receipt, Film, Wallet, PiggyBank, AlertTriangle, Sparkles, Lightbulb } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useSalary } from "@/hooks/use-salary";
import { ProgressRing } from "@/components/ProgressRing";
import { XpBar } from "@/components/XpBar";
import { unlockBadge, useGameState, awardXp } from "@/lib/game";
import { sfx } from "@/lib/sound";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — BudgetBees" }] }),
  component: Dashboard,
});

// Suggested allocations as % of income (real-life 50/30/20-ish breakdown)
const BUCKETS = [
  { key: "rent", label: "Rent", icon: Home, pct: 0.30 },
  { key: "food", label: "Food", icon: UtensilsCrossed, pct: 0.16 },
  { key: "transport", label: "Transport", icon: Bus, pct: 0.08 },
  { key: "bills", label: "Bills", icon: Receipt, pct: 0.10 },
  { key: "entertainment", label: "Entertainment", icon: Film, pct: 0.06 },
] as const;

const COLORS = [
  "var(--honey-deep)",
  "var(--honey)",
  "oklch(0.65 0.16 145)",
  "oklch(0.55 0.15 250)",
  "oklch(0.62 0.22 28)",
];

function Dashboard() {
  const STARTING = useSalary();
  const [alloc, setAlloc] = useState<Record<string, number>>({});

  // Recompute suggested allocations whenever salary changes
  useEffect(() => {
    setAlloc(Object.fromEntries(BUCKETS.map((b) => [b.key, Math.round(STARTING * b.pct)])));
  }, [STARTING]);

  const total = useMemo(() => Object.values(alloc).reduce((a, b) => a + b, 0), [alloc]);
  const remaining = STARTING - total;
  const stress = Math.min(100, Math.max(0, Math.round((total / Math.max(1, STARTING)) * 100)));
  const savingsRate = Math.max(0, Math.round((remaining / Math.max(1, STARTING)) * 100));
  // Health score: rewards a 20% savings rate and balanced expense load
  const healthScore = Math.max(0, Math.min(100, Math.round(40 + savingsRate * 2 - Math.max(0, stress - 80) * 1.5)));

  const data = BUCKETS.map((b) => ({ name: b.label, value: alloc[b.key] || 0 }));
  const { badges } = useGameState();

  // First-saver triggers only after a meaningful balanced budget (XP gate prevents instant unlock).
  const interactedRef = useRef(false);
  useEffect(() => {
    if (total > 0) interactedRef.current = true;
    if (interactedRef.current && remaining > 0 && total >= STARTING * 0.5) {
      awardXp(15, "Built a balanced monthly budget");
      unlockBadge("first_saver");
      if (savingsRate >= 20) unlockBadge("budget_master");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, total, STARTING]);

  // Audio cue when health crosses thresholds
  const lastHealth = useRef(healthScore);
  useEffect(() => {
    const prev = lastHealth.current;
    if (Math.abs(healthScore - prev) >= 10) {
      if (healthScore > prev) sfx.healthUp();
      else sfx.healthDown();
      lastHealth.current = healthScore;
    }
  }, [healthScore]);

  // Personalized recommendations
  const recs: { icon: typeof Lightbulb; text: string }[] = [];
  if (savingsRate < 20) recs.push({ icon: AlertTriangle, text: `Aim for at least 20% savings — you're at ${savingsRate}%.` });
  if ((alloc.rent || 0) / Math.max(1, STARTING) > 0.4) recs.push({ icon: Home, text: "Rent over 40% of income — risky. Negotiate or downsize." });
  if (savingsRate >= 30) recs.push({ icon: Sparkles, text: "Strong saver! Move surplus into SIP for compounding." });
  if (remaining < 0) recs.push({ icon: AlertTriangle, text: `Over budget by ${Math.abs(remaining)} coins. Trim wants first.` });
  if (recs.length === 0) recs.push({ icon: Lightbulb, text: "Looking great. Try the Investment game with your savings." });

  return (
    <AppLayout coins={remaining}>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl">Monthly Budget Dashboard</h1>
            <p className="text-muted-foreground">
              Reminder: <span className="font-semibold text-foreground">1 coin = ₹1</span>. Split your income across categories.
              Whatever's left becomes savings you can invest.
            </p>
          </div>
          <Link to="/onboarding">
            <Button variant="outline" className="rounded-full">Change salary</Button>
          </Link>
        </div>

        {/* Money flow summary */}
        <div className="rounded-3xl border bg-card p-6 shadow-soft">
          <div className="grid gap-4 sm:grid-cols-3">
            <FlowCard label="Monthly Income" value={STARTING} hint="Your salary in coins" tone="honey" />
            <FlowCard label="Allocated to Expenses" value={total} hint={`${BUCKETS.length} categories below`} tone="muted" />
            <FlowCard
              label={remaining < 0 ? "Over Budget" : "Left for Savings"}
              value={remaining}
              hint={remaining < 0 ? "Reduce some categories" : "Available to invest"}
              tone={remaining < 0 ? "danger" : "success"}
            />
          </div>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs text-muted-foreground">
              <span>Spent {total} of {STARTING}</span>
              <span>{Math.round((total / STARTING) * 100)}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full transition-all ${remaining < 0 ? "bg-destructive" : "bg-gradient-honey"}`}
                style={{ width: `${Math.min(100, (total / STARTING) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Premium scorecards: Health, Savings, XP, Recommendations */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="glass rounded-3xl p-6 shadow-soft animate-fade-up">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Financial Health</div>
                <div className="text-sm text-muted-foreground">Higher is healthier</div>
              </div>
              <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold">Score</span>
            </div>
            <div className="mt-4 flex items-center gap-5">
              <ProgressRing
                value={healthScore}
                label="/ 100"
                tone={healthScore >= 75 ? "success" : healthScore >= 45 ? "honey" : "danger"}
              />
              <div className="space-y-1 text-sm">
                <div>Savings rate: <span className="font-semibold tabular-nums">{savingsRate}%</span></div>
                <div>Spending load: <span className="font-semibold tabular-nums">{stress}%</span></div>
                <div>Badges: <span className="font-semibold tabular-nums">{badges.length} / 7</span></div>
              </div>
            </div>
          </div>

          <div className="glass rounded-3xl p-6 shadow-soft animate-fade-up">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Savings Rate</div>
            <div className="text-sm text-muted-foreground">Pay yourself first.</div>
            <div className="mt-4 flex items-center justify-center">
              <ProgressRing value={savingsRate} label="%" sub="of income" tone={savingsRate >= 20 ? "success" : "danger"} />
            </div>
          </div>

          <div className="glass rounded-3xl p-6 shadow-soft animate-fade-up">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Game progress</div>
            <div className="text-sm text-muted-foreground">Invest smart. Watch your hive grow.</div>
            <div className="mt-4"><XpBar /></div>
          </div>
        </div>

        {/* Personalized recommendations */}
        <div className="mt-6 glass rounded-3xl p-6 shadow-soft animate-fade-up">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-honey-deep" />
            <h2 className="text-lg">Smart suggestions for you</h2>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {recs.map((r, i) => (
              <li key={i} className="flex items-start gap-3 rounded-2xl border bg-background/60 p-3 text-sm">
                <r.icon className="mt-0.5 h-4 w-4 shrink-0 text-honey-deep" />
                <span>{r.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Top stats */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={Wallet} label="Wallet" value={`${remaining} coins`} tone="honey" />
          <Stat icon={PiggyBank} label="Savings" value={`${Math.max(0, remaining)} coins`} tone="success" />
          <Stat icon={Receipt} label="Debt" value="0 coins" tone="muted" />
          <Stat
            icon={AlertTriangle}
            label="Stress"
            value={`${stress}%`}
            tone={stress > 90 ? "danger" : stress > 70 ? "honey" : "success"}
          />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Allocations */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl">Allocate this month's coins</h2>
              <span className={`text-sm font-semibold ${remaining < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                {remaining < 0 ? `Over by ${Math.abs(remaining)}` : `${remaining} left`}
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {BUCKETS.map((b) => (
                <BucketCard
                  key={b.key}
                  label={b.label}
                  Icon={b.icon}
                  value={alloc[b.key]}
                  max={STARTING}
                  total={STARTING}
                  onChange={(v) => setAlloc({ ...alloc, [b.key]: v })}
                />
              ))}
            </div>
          </div>

          {/* Chart */}
          <aside className="rounded-3xl border bg-card p-6 shadow-soft">
            <h3 className="text-lg">Distribution</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={2}>
                    {data.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 space-y-2 text-sm">
              {data.map((d, i) => (
                <div key={d.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ background: COLORS[i] }} />
                    {d.name}
                  </span>
                  <span className="font-semibold tabular-nums">{d.value}</span>
                </div>
              ))}
            </div>

            <Link to="/invest" className="mt-6 block">
              <Button size="lg" className="w-full rounded-full" disabled={remaining < 0}>
                Proceed to Investments
              </Button>
            </Link>
          </aside>
        </div>
      </div>
    </AppLayout>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone: "honey" | "success" | "danger" | "muted";
}) {
  const toneClass = {
    honey: "bg-gradient-honey text-primary-foreground",
    success: "bg-success text-success-foreground",
    danger: "bg-destructive text-destructive-foreground",
    muted: "bg-secondary text-secondary-foreground",
  }[tone];
  return (
    <div className="rounded-3xl border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-full ${toneClass}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 text-2xl font-bold tabular-nums">{value}</div>
    </div>
  );
}

function FlowCard({
  label, value, hint, tone,
}: { label: string; value: number; hint: string; tone: "honey" | "success" | "danger" | "muted" }) {
  const toneClass = {
    honey: "border-[var(--honey-deep)] bg-gradient-honey text-primary-foreground",
    success: "border-success bg-success/10 text-foreground",
    danger: "border-destructive bg-destructive/10 text-foreground",
    muted: "border-border bg-muted/30 text-foreground",
  }[tone];
  return (
    <div className={`rounded-2xl border-2 p-4 ${toneClass}`}>
      <div className="text-xs font-semibold uppercase tracking-wider opacity-80">{label}</div>
      <div className="mt-1 text-3xl font-bold tabular-nums">{value.toLocaleString()}</div>
      <div className="mt-1 text-xs opacity-75">{hint}</div>
    </div>
  );
}

function BucketCard({
  label, Icon, value, max, total, onChange,
}: {
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  value: number;
  max: number;
  total: number;
  onChange: (v: number) => void;
}) {
  const pct = Math.min(100, (value / max) * 100);
  const sharePct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent">
            <Icon className="h-4 w-4" />
          </span>
          <div>
            <div className="font-semibold">{label}</div>
            <div className="text-xs text-muted-foreground">{sharePct}% of income</div>
          </div>
        </div>
        <input
          type="number" value={value} min={0} max={max}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="w-24 rounded-lg border bg-background px-2 py-1 text-right text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      <input
        type="range" min={0} max={max} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 w-full accent-[var(--honey-deep)]"
      />
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-gradient-honey transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 text-xs text-muted-foreground">{value} coins (₹{value})</div>
    </div>
  );
}
