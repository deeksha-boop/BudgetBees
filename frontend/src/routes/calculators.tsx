import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid } from "recharts";
import { Calculator, Wallet, Target, PiggyBank, ShieldAlert, TrendingDown, Coins } from "lucide-react";
import { sfx } from "@/lib/sound";
import { trackCalculator, unlockBadge } from "@/lib/game";

export const Route = createFileRoute("/calculators")({
  head: () => ({ meta: [
    { title: "Financial Calculators — BudgetBees" },
    { name: "description", content: "Free EMI, SIP, savings, expense, emergency, and debt-payoff calculators." },
  ] }),
  component: () => (
    <AppLayout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <header className="mb-6 animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold">
            <Calculator className="h-3.5 w-3.5" /> Smart Money Tools
          </span>
          <h1 className="mt-3 text-4xl">Financial Calculators</h1>
          <p className="text-muted-foreground">Budget smarter. Grow faster. Real-time results as you type.</p>
        </header>

        <Tabs defaultValue="emi" onValueChange={(v) => { sfx.click(); trackCalculator(v); if (v === "debt") unlockBadge("debt_destroyer"); if (v === "emergency") unlockBadge("emergency_hero"); unlockBadge("calculator_wiz"); }}>
          <TabsList className="mb-6 grid w-full grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-6">
            <TabsTrigger value="emi"><Wallet className="mr-1 h-4 w-4" />EMI</TabsTrigger>
            <TabsTrigger value="sip"><TrendingDown className="mr-1 h-4 w-4 rotate-180" />SIP</TabsTrigger>
            <TabsTrigger value="goal"><Target className="mr-1 h-4 w-4" />Goal</TabsTrigger>
            <TabsTrigger value="split"><Coins className="mr-1 h-4 w-4" />Split</TabsTrigger>
            <TabsTrigger value="emergency"><ShieldAlert className="mr-1 h-4 w-4" />Emergency</TabsTrigger>
            <TabsTrigger value="debt"><PiggyBank className="mr-1 h-4 w-4" />Debt</TabsTrigger>
          </TabsList>

          <TabsContent value="emi"><EMICalc /></TabsContent>
          <TabsContent value="sip"><SIPCalc /></TabsContent>
          <TabsContent value="goal"><GoalCalc /></TabsContent>
          <TabsContent value="split"><SplitCalc /></TabsContent>
          <TabsContent value="emergency"><EmergencyCalc /></TabsContent>
          <TabsContent value="debt"><DebtCalc /></TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  ),
});

function Shell({ title, subtitle, inputs, summary, chart }: {
  title: string; subtitle: string;
  inputs: React.ReactNode; summary: React.ReactNode; chart?: React.ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-3 animate-fade-up">
      <div className="glass rounded-3xl p-6 shadow-soft lg:col-span-1">
        <h2 className="text-xl">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        <div className="mt-5 space-y-4">{inputs}</div>
      </div>
      <div className="glass rounded-3xl p-6 shadow-soft lg:col-span-2">
        {summary}
        {chart && <div className="mt-6 h-64">{chart}</div>}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, suffix = "₹", min = 0, max = 10000000, step = 1000 }: {
  label: string; value: number; onChange: (v: number) => void;
  suffix?: string; min?: number; max?: number; step?: number;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <label className="font-medium">{label}</label>
        <span className="font-semibold tabular-nums">{suffix}{value.toLocaleString()}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--honey-deep)]"
      />
      <input
        type="number" value={value} min={min} max={max} step={step}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="mt-2 w-full rounded-lg border bg-background/70 px-3 py-2 text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}

function Stat({ label, value, tone = "honey" }: { label: string; value: string; tone?: "honey" | "success" | "danger" }) {
  const cls = {
    honey: "bg-gradient-honey text-primary-foreground",
    success: "bg-success text-success-foreground",
    danger: "bg-destructive text-destructive-foreground",
  }[tone];
  return (
    <div className={`rounded-2xl p-4 ${cls}`}>
      <div className="text-xs font-semibold uppercase tracking-wider opacity-80">{label}</div>
      <div className="mt-1 text-3xl font-bold tabular-nums">{value}</div>
    </div>
  );
}

/* ---------- EMI ---------- */
function EMICalc() {
  const [P, setP] = useState(500000);
  const [r, setR] = useState(9);
  const [n, setN] = useState(60);
  const { emi, total, interest, schedule } = useMemo(() => {
    const i = r / 12 / 100;
    const emi = i === 0 ? P / n : (P * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
    const total = emi * n; const interest = total - P;
    let bal = P; const schedule: { m: string; principal: number; interest: number }[] = [];
    for (let k = 1; k <= n; k++) {
      const intP = bal * i; const prinP = emi - intP; bal -= prinP;
      if (k === 1 || k % Math.ceil(n / 12) === 0 || k === n)
        schedule.push({ m: `${k}`, principal: Math.round(emi - intP), interest: Math.round(intP) });
    }
    return { emi, total, interest, schedule };
  }, [P, r, n]);

  return (
    <Shell title="EMI Calculator" subtitle="Equal Monthly Installments on a loan."
      inputs={<>
        <Field label="Loan amount" value={P} onChange={setP} max={10000000} step={10000} />
        <Field label="Interest rate (% p.a.)" value={r} onChange={setR} suffix="" min={1} max={30} step={0.1} />
        <Field label="Tenure (months)" value={n} onChange={setN} suffix="" min={3} max={360} step={1} />
      </>}
      summary={<div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Monthly EMI" value={`₹${Math.round(emi).toLocaleString()}`} />
        <Stat label="Total interest" value={`₹${Math.round(interest).toLocaleString()}`} tone="danger" />
        <Stat label="Total payable" value={`₹${Math.round(total).toLocaleString()}`} tone="success" />
      </div>}
      chart={<ResponsiveContainer><BarChart data={schedule}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="m" stroke="var(--muted-foreground)" />
        <YAxis stroke="var(--muted-foreground)" />
        <Tooltip />
        <Bar dataKey="principal" stackId="a" fill="var(--honey-deep)" />
        <Bar dataKey="interest" stackId="a" fill="oklch(0.62 0.22 28)" />
      </BarChart></ResponsiveContainer>}
    />
  );
}

/* ---------- SIP ---------- */
function SIPCalc() {
  const [m, setM] = useState(5000);
  const [r, setR] = useState(12);
  const [y, setY] = useState(10);
  const { fv, invested, gain, series } = useMemo(() => {
    const i = r / 12 / 100; const n = y * 12;
    const fv = m * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    const invested = m * n;
    const series: { y: string; value: number; invested: number }[] = [];
    for (let yr = 1; yr <= y; yr++) {
      const k = yr * 12;
      const v = m * ((Math.pow(1 + i, k) - 1) / i) * (1 + i);
      series.push({ y: `Y${yr}`, value: Math.round(v), invested: m * k });
    }
    return { fv, invested, gain: fv - invested, series };
  }, [m, r, y]);

  return (
    <Shell title="SIP Calculator" subtitle="Power of monthly investing + compounding."
      inputs={<>
        <Field label="Monthly investment" value={m} onChange={setM} max={200000} step={500} />
        <Field label="Expected return (% p.a.)" value={r} onChange={setR} suffix="" min={1} max={30} step={0.5} />
        <Field label="Duration (years)" value={y} onChange={setY} suffix="" min={1} max={40} step={1} />
      </>}
      summary={<div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Invested" value={`₹${Math.round(invested).toLocaleString()}`} tone="honey" />
        <Stat label="Estimated returns" value={`₹${Math.round(gain).toLocaleString()}`} tone="success" />
        <Stat label="Future value" value={`₹${Math.round(fv).toLocaleString()}`} tone="success" />
      </div>}
      chart={<ResponsiveContainer><LineChart data={series}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="y" stroke="var(--muted-foreground)" /><YAxis stroke="var(--muted-foreground)" />
        <Tooltip />
        <Line type="monotone" dataKey="invested" stroke="var(--muted-foreground)" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="value" stroke="var(--honey-deep)" strokeWidth={3} dot={false} />
      </LineChart></ResponsiveContainer>}
    />
  );
}

/* ---------- Savings Goal ---------- */
function GoalCalc() {
  const [goal, setGoal] = useState(1000000);
  const [years, setYears] = useState(5);
  const [r, setR] = useState(8);
  const monthly = useMemo(() => {
    const i = r / 12 / 100; const n = years * 12;
    return i === 0 ? goal / n : (goal * i) / (Math.pow(1 + i, n) - 1) / (1 + i);
  }, [goal, years, r]);
  return (
    <Shell title="Savings Goal Calculator" subtitle="How much to save monthly to reach a target."
      inputs={<>
        <Field label="Goal amount" value={goal} onChange={setGoal} max={50000000} step={10000} />
        <Field label="Years to goal" value={years} onChange={setYears} suffix="" min={1} max={30} step={1} />
        <Field label="Expected return (% p.a.)" value={r} onChange={setR} suffix="" min={0} max={20} step={0.5} />
      </>}
      summary={<div className="grid gap-4 sm:grid-cols-2">
        <Stat label="Save every month" value={`₹${Math.round(monthly).toLocaleString()}`} />
        <Stat label="Goal" value={`₹${goal.toLocaleString()}`} tone="success" />
      </div>}
    />
  );
}

/* ---------- Expense Split (50/30/20) ---------- */
function SplitCalc() {
  const [income, setIncome] = useState(50000);
  const needs = income * 0.5, wants = income * 0.3, savings = income * 0.2;
  return (
    <Shell title="Expense Split Calculator" subtitle="The classic 50/30/20 rule applied to your income."
      inputs={<Field label="Monthly income" value={income} onChange={setIncome} max={1000000} step={1000} />}
      summary={<div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Needs (50%)" value={`₹${needs.toLocaleString()}`} />
        <Stat label="Wants (30%)" value={`₹${wants.toLocaleString()}`} tone="success" />
        <Stat label="Savings (20%)" value={`₹${savings.toLocaleString()}`} tone="success" />
      </div>}
    />
  );
}

/* ---------- Emergency Fund ---------- */
function EmergencyCalc() {
  const [exp, setExp] = useState(30000);
  const [months, setMonths] = useState(6);
  const total = exp * months;
  return (
    <Shell title="Emergency Fund Calculator" subtitle="A safety net of 3–6 months of expenses."
      inputs={<>
        <Field label="Monthly expenses" value={exp} onChange={setExp} max={500000} step={1000} />
        <Field label="Months of cushion" value={months} onChange={setMonths} suffix="" min={3} max={12} step={1} />
      </>}
      summary={<div className="grid gap-4 sm:grid-cols-2">
        <Stat label="Target fund" value={`₹${total.toLocaleString()}`} />
        <Stat label="Per month for 1 year" value={`₹${Math.round(total / 12).toLocaleString()}`} tone="success" />
      </div>}
    />
  );
}

/* ---------- Debt Payoff (avalanche style) ---------- */
function DebtCalc() {
  const [bal, setBal] = useState(200000);
  const [r, setR] = useState(18);
  const [pay, setPay] = useState(8000);
  const { months, interest, ok } = useMemo(() => {
    const i = r / 12 / 100;
    let b = bal, m = 0, totalInt = 0;
    while (b > 0 && m < 600) {
      const intP = b * i;
      if (pay <= intP) return { months: Infinity, interest: 0, ok: false };
      b = b + intP - pay; totalInt += intP; m++;
    }
    return { months: m, interest: totalInt, ok: true };
  }, [bal, r, pay]);
  return (
    <Shell title="Debt Payoff Calculator" subtitle="See how fast you can become debt-free."
      inputs={<>
        <Field label="Outstanding balance" value={bal} onChange={setBal} max={5000000} step={5000} />
        <Field label="Interest rate (% p.a.)" value={r} onChange={setR} suffix="" min={1} max={48} step={0.5} />
        <Field label="Monthly payment" value={pay} onChange={setPay} max={500000} step={500} />
      </>}
      summary={<div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Months to clear" value={ok ? `${months}` : "Never"} tone={ok ? "honey" : "danger"} />
        <Stat label="Years" value={ok ? (months / 12).toFixed(1) : "—"} />
        <Stat label="Interest paid" value={ok ? `₹${Math.round(interest).toLocaleString()}` : "—"} tone="danger" />
      </div>}
    />
  );
}
