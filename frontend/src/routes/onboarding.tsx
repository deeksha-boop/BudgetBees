import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { Bee } from "@/components/Bee";
import { CoinCounter } from "@/components/CoinCounter";
import { Button } from "@/components/ui/button";
import { getSalary, setSalary } from "@/hooks/use-salary";
import { ArrowRight, Coins, Sparkles, Wallet } from "lucide-react";
import { sfx } from "@/lib/sound";
import { awardXpOnce } from "@/lib/game";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [{ title: "Set up your salary — BudgetBees" }] }),
  component: Onboarding,
});

function Onboarding() {
  const navigate = useNavigate();
  // String-backed input — avoids "0" prefix issue and lets the user clear/type cleanly.
  const [raw, setRaw] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    const v = getSalary();
    return v > 0 ? String(v) : "";
  });
  const [celebrating, setCelebrating] = useState(false);
  const [counted, setCounted] = useState(0);
  const salary = Math.max(0, Math.min(10_000_000, Number(raw.replace(/[^\d]/g, "")) || 0));
  const coins = salary;

  function setS(v: number) {
    setRaw(String(Math.max(0, Math.round(v))));
  }

  function celebrate() {
    if (salary <= 0) return;
    setSalary(salary);
    setCelebrating(true);
    setCounted(0);
    sfx.convert();
    confetti({
      particleCount: 140, spread: 75, origin: { y: 0.6 },
      colors: ["#F4C542", "#E0A82E", "#FFD972", "#fff7d6"],
    });
    awardXpOnce("salary_convert", 20, "Salary converted to BeeCoins");

    // Count up animation 0 -> coins
    const dur = 1600;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setCounted(Math.round(coins * eased));
      if (p < 1) requestAnimationFrame(tick);
      else {
        sfx.coin();
        setTimeout(() => navigate({ to: "/dashboard" }), 1400);
      }
    };
    requestAnimationFrame(tick);
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div className="grid w-full max-w-4xl items-center gap-10 rounded-3xl glass p-8 shadow-soft md:grid-cols-2 md:p-12">
        <div>
          <Bee className="h-24 w-24 animate-float" />
          <h1 className="mt-4 text-3xl">Let's set your salary</h1>
          <p className="mt-2 text-muted-foreground">
            Enter your monthly salary in INR. We'll convert it to{" "}
            <span className="font-semibold text-foreground">Bee Coins</span> —{" "}
            <span className="font-semibold text-foreground">₹1 = 1 BeeCoin</span>.
          </p>
          <p className="mt-4 rounded-2xl bg-accent p-3 text-sm">
            🐝 <span className="font-semibold">Turn every rupee into progress.</span> Your coins fuel every game.
          </p>

          <div className="mt-6 rounded-2xl border bg-background/60 p-4">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Live conversion</div>
            <div className="mt-2 flex items-center gap-3 text-lg font-semibold">
              <span className="tabular-nums">₹{salary.toLocaleString()}</span>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <span className="flex items-center gap-1 text-honey-deep">
                <Coins className="h-5 w-5" />
                <span className="tabular-nums">{coins.toLocaleString()}</span>
                <span className="text-xs font-medium text-muted-foreground">Bee Coins</span>
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              <Quick label="₹25k" v={25000} onClick={setS} />
              <Quick label="₹50k" v={50000} onClick={setS} />
              <Quick label="₹1L" v={100000} onClick={setS} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-muted/40 p-6">
          <label className="text-sm font-medium">Monthly salary (INR)</label>
          <div className="mt-2 flex items-center rounded-xl border bg-background px-3">
            <span className="text-muted-foreground">₹</span>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]*"
              placeholder="Enter your salary"
              value={raw}
              onChange={(e) => {
                // Strip non-digits + drop leading zeros so "098765" never appears.
                const cleaned = e.target.value.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "");
                setRaw(cleaned);
              }}
              onFocus={(e) => e.target.select()}
              className="w-full bg-transparent px-2 py-3 text-lg font-semibold tabular-nums outline-none placeholder:text-muted-foreground/60"
            />
          </div>
          <input
            type="range" min={0} max={500000} step={1000}
            value={Math.min(500000, salary)}
            onChange={(e) => setS(Number(e.target.value))}
            className="mt-4 w-full accent-[var(--honey-deep)]"
          />

          <div className="mt-6 flex flex-col items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">You'll start with</span>
            <CoinCounter value={coins} label="Bee Coins" />
          </div>

          <Button onClick={celebrate} size="lg" className="mt-6 w-full rounded-full" disabled={salary <= 0}>
            <Sparkles className="mr-2 h-4 w-4" /> Convert to BeeCoins
          </Button>
        </div>
      </div>

      {/* Celebration overlay */}
      {celebrating && <CoinFlight coins={coins} counted={counted} />}
    </div>
  );
}

function CoinFlight({ coins, counted }: { coins: number; counted: number }) {
  const flying = useRef(Array.from({ length: 18 }).map((_, i) => ({
    id: i,
    left: 20 + Math.random() * 60,
    delay: Math.random() * 0.6,
  })));
  useEffect(() => { sfx.coin(); }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-md">
      {/* Flying coins */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {flying.current.map((f) => (
          <div
            key={f.id}
            className="absolute bottom-10 text-honey-deep"
            style={{
              left: `${f.left}%`,
              animation: `sparkle-float 1.6s ${f.delay}s ease-out forwards`,
            }}
          >
            <Coins className="h-6 w-6 drop-shadow" />
          </div>
        ))}
      </div>

      <div className="glass-strong relative z-10 flex flex-col items-center rounded-3xl p-10 text-center shadow-glow animate-fade-up">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-honey shadow-glow animate-coin-flip">
          <Wallet className="h-9 w-9 text-primary-foreground" />
        </div>
        <div className="mt-5 text-sm uppercase tracking-widest text-muted-foreground">Wallet credited</div>
        <div className="mt-2 text-6xl font-bold tabular-nums text-gradient-honey">
          {counted.toLocaleString()}
        </div>
        <div className="mt-1 text-sm text-muted-foreground">BeeCoins</div>
        <div className="mt-4 max-w-xs text-lg font-semibold">
          Your monthly salary becomes {coins.toLocaleString()} BeeCoins! 🐝
        </div>
      </div>
    </div>
  );
}

function Quick({ label, v, onClick }: { label: string; v: number; onClick: (v: number) => void }) {
  return (
    <button onClick={() => onClick(v)} className="rounded-lg border bg-card px-2 py-1.5 font-medium hover:bg-accent">
      {label}
    </button>
  );
}
