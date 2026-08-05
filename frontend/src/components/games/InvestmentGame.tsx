import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { TrendingUp, TrendingDown, Shield, Zap, Flame, Info, X, Check, Coins, Building2, Layers } from "lucide-react";
import { sfx } from "@/lib/sound";
import { unlockBadge, awardXp } from "@/lib/game";

type AssetKey = "fd" | "sip" | "stocks" | "mf" | "gold" | "realestate";

type Asset = {
  key: AssetKey;
  title: string;
  risk: "Low" | "Medium" | "High";
  ret: number;
  vol: number;
  desc: string;
  Icon: React.ComponentType<{ className?: string }>;
  pros: string[];
  cons: string[];
};

const ASSETS: Asset[] = [
  {
    key: "fd", title: "Fixed Deposit", risk: "Low", ret: 0.6, vol: 0.05,
    desc: "Steady, guaranteed returns from a bank.", Icon: Shield,
    pros: ["Capital is fully protected", "Guaranteed predictable returns", "Great for short-term goals", "Zero stress, no monitoring needed"],
    cons: ["Lowest returns of the three", "Locked-in: early withdrawal has penalty", "Returns may not beat inflation"],
  },
  {
    key: "sip", title: "SIP (Equity Fund)", risk: "Medium", ret: 1.2, vol: 1.5,
    desc: "Auto-invest a fixed sum monthly into an equity fund.", Icon: Zap,
    pros: ["Diversified across many companies", "Rupee-cost averaging smooths volatility", "Good long-term wealth builder", "Managed by professionals"],
    cons: ["Returns are not guaranteed", "Short-term dips can scare new investors", "Expense ratio eats some returns"],
  },
  {
    key: "mf", title: "Mutual Fund (Hybrid)", risk: "Medium", ret: 0.95, vol: 1.0,
    desc: "Professionally-managed basket of equity + debt. Built-in diversification.", Icon: Layers,
    pros: ["Instant diversification across asset classes", "Lower volatility than pure equity", "Pro management decides allocation", "Liquid — redeem anytime"],
    cons: ["Expense ratio reduces returns", "Returns lower than pure equity in bull runs", "Tax on capital gains"],
  },
  {
    key: "gold", title: "Gold", risk: "Low", ret: 0.7, vol: 0.8,
    desc: "Inflation hedge. Shines when markets panic.", Icon: Coins,
    pros: ["Hedge against inflation & rupee fall", "Globally accepted store of value", "Low correlation with stocks"],
    cons: ["No regular income (no dividend)", "Storage / making charges if physical", "Can stay flat for years"],
  },
  {
    key: "realestate", title: "Real Estate", risk: "Medium", ret: 0.9, vol: 0.6,
    desc: "Property / REITs. Slow but tangible growth.", Icon: Building2,
    pros: ["Tangible asset, dual benefit (rent + appreciation)", "Hedge against inflation", "Leverage via home loan possible"],
    cons: ["Highly illiquid — hard to exit fast", "Large ticket size", "Maintenance & legal hassles"],
  },
  {
    key: "stocks", title: "Direct Stocks", risk: "High", ret: 2.0, vol: 4.5,
    desc: "Buy individual company shares directly.", Icon: Flame,
    pros: ["Highest potential returns", "Full control over picks", "No fund management fees", "Liquidity — sell any trading day"],
    cons: ["Can lose a large chunk fast", "Requires research and time", "Emotional rollercoaster", "Single bad pick can wipe you out"],
  },
];

const SEEN_KEY = "bb_invest_seen_v2";
const ZERO_HOLD: Record<AssetKey, number> = { fd: 0, sip: 0, stocks: 0, mf: 0, gold: 0, realestate: 0 };
const ZERO_SEEN: Record<AssetKey, boolean> = { fd: false, sip: false, stocks: false, mf: false, gold: false, realestate: false };

export function InvestmentGame() {
  const [available, setAvailable] = useState(1500);
  const [holdings, setHoldings] = useState<Record<AssetKey, number>>({ ...ZERO_HOLD });
  const [history, setHistory] = useState<{ month: string; value: number }[]>([{ month: "M0", value: 0 }]);
  const [month, setMonth] = useState(0);
  const [seen, setSeen] = useState<Record<AssetKey, boolean>>({ ...ZERO_SEEN });
  const [info, setInfo] = useState<Asset | null>(null);

  // Load seen flags
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const s = JSON.parse(localStorage.getItem(SEEN_KEY) || "{}");
      const next = { ...ZERO_SEEN };
      (Object.keys(next) as AssetKey[]).forEach((k) => { next[k] = !!s[k]; });
      setSeen(next);
    } catch {}
  }, []);

  const invested = (Object.values(holdings) as number[]).reduce((a, b) => a + b, 0);
  const currentValue = history[history.length - 1].value || invested;
  const pl = currentValue - invested;
  const data = useMemo(() => history, [history]);

  function markSeen(key: AssetKey) {
    const next = { ...seen, [key]: true };
    setSeen(next);
    if (typeof window !== "undefined") localStorage.setItem(SEEN_KEY, JSON.stringify(next));
  }

  function invest(asset: Asset, amount: number) {
    if (amount <= 0 || amount > available) return;
    setAvailable(available - amount);
    const newHoldings = { ...holdings, [asset.key]: holdings[asset.key] + amount };
    setHoldings(newHoldings);
    // refresh chart baseline
    const total = (Object.values(newHoldings) as number[]).reduce((a, b) => a + b, 0);
    setHistory([...history.slice(0, -1), { month: history[history.length - 1].month, value: total }]);

    // Gamification — small XP per buy, capped via one-time bonuses below.
    awardXp(5, `Invested in ${asset.title}`);
    unlockBadge("first_investment");
    if (asset.key === "mf") unlockBadge("mf_explorer");
    const distinct = (Object.values(newHoldings) as number[]).filter((v) => v > 0).length;
    if (distinct >= 2) unlockBadge("investment_rookie");
    if (distinct >= 3) {
      awardXp(15, "Diversified across 3 assets");
      unlockBadge("diversifier");
    }
    if (total >= 5000) unlockBadge("wealth_builder");
    if (total >= 10000) unlockBadge("investment_guru");

    if (!seen[asset.key]) {
      markSeen(asset.key);
      setInfo(asset);
    }
  }

  function simulate() {
    const next: Record<AssetKey, number> = { ...holdings };
    let total = 0;
    (Object.keys(next) as AssetKey[]).forEach((k) => {
      const a = ASSETS.find((x) => x.key === k)!;
      const r = (a.ret + (Math.random() * 2 - 1) * a.vol) / 100;
      next[k] = next[k] * (1 + r);
      total += next[k];
    });
    setHoldings(next);
    setMonth(month + 1);
    const newTotal = Math.round(total);
    setHistory([...history, { month: `M${month + 1}`, value: newTotal }]);
    // Sound + XP feedback
    const delta = newTotal - currentValue;
    if (delta > 0) { sfx.profit(); awardXp(8, `Portfolio grew this month (+${delta})`); }
    else if (delta < 0) { sfx.loss(); }
    else sfx.click();
  }

  return (
    <div>
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl">Investment Simulator</h2>
          <p className="text-sm text-muted-foreground">Allocate coins, simulate months, learn the risk-return trade-off.</p>
        </div>
        <div className="flex gap-3">
          <Stat label="Available" value={available} />
          <Stat label="Invested" value={Math.round(invested)} />
          <Stat label="Value" value={Math.round(currentValue)} tone={pl >= 0 ? "success" : "danger"} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ASSETS.map((a) => (
          <InvestmentCard
            key={a.key}
            asset={a}
            held={holdings[a.key]}
            available={available}
            onInvest={(amt) => invest(a, amt)}
            onInfo={() => setInfo(a)}
          />
        ))}
      </div>

      <div className="mt-8 rounded-3xl border bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <h3 className="text-xl">Portfolio over time</h3>
          <span className={`flex items-center gap-1 text-sm font-semibold ${pl >= 0 ? "text-success" : "text-destructive"}`}>
            {pl >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            {pl >= 0 ? "+" : ""}{Math.round(pl)} coins
          </span>
        </div>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" />
              <YAxis stroke="var(--muted-foreground)" />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="var(--honey-deep)" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <Button onClick={simulate} size="lg" className="mt-4 rounded-full" disabled={invested === 0}>
          Simulate Month {month + 1}
        </Button>
      </div>

      {info && <ProsConsModal asset={info} onClose={() => setInfo(null)} />}
    </div>
  );
}

function Stat({ label, value, tone = "default" }: { label: string; value: number; tone?: "default" | "success" | "danger" }) {
  const cls = tone === "success" ? "text-success" : tone === "danger" ? "text-destructive" : "text-foreground";
  return (
    <div className="rounded-2xl border bg-card px-4 py-2 shadow-soft">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={`text-lg font-bold tabular-nums ${cls}`}>{value.toLocaleString()}</div>
    </div>
  );
}

function InvestmentCard({
  asset, held, available, onInvest, onInfo,
}: {
  asset: Asset; held: number; available: number;
  onInvest: (amt: number) => void; onInfo: () => void;
}) {
  const [amt, setAmt] = useState(100);
  const tone =
    asset.risk === "Low" ? "bg-success text-success-foreground"
    : asset.risk === "Medium" ? "bg-gradient-honey text-primary-foreground"
    : "bg-destructive text-destructive-foreground";
  return (
    <div className="rounded-3xl border bg-card p-6 shadow-soft transition-transform hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent">
          <asset.Icon className="h-5 w-5" />
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{asset.risk} risk</span>
          <button
            onClick={onInfo}
            aria-label="View pros and cons"
            className="rounded-full border p-1.5 hover:bg-accent"
            title="Pros & cons"
          >
            <Info className="h-4 w-4" />
          </button>
        </div>
      </div>
      <h3 className="mt-4 text-xl">{asset.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground" title={asset.desc}>{asset.desc}</p>

      {/* Expected return range + risk meter */}
      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
        <div>
          <div className="font-semibold uppercase tracking-wider text-muted-foreground">Expected / mo</div>
          <div className="mt-0.5 text-sm font-bold tabular-nums">
            {(asset.ret - asset.vol).toFixed(1)}% – {(asset.ret + asset.vol).toFixed(1)}%
          </div>
        </div>
        <div>
          <div className="font-semibold uppercase tracking-wider text-muted-foreground">Risk</div>
          <RiskMeter risk={asset.risk} />
        </div>
      </div>
      <div className="mt-2 text-xs text-muted-foreground">Currently held: {Math.round(held)} coins</div>
      <div className="mt-4 flex items-center gap-2">
        <input
          type="number" value={amt} min={0} step={50}
          onChange={(e) => setAmt(Math.max(0, Number(e.target.value) || 0))}
          className="w-24 rounded-lg border bg-background px-2 py-2 text-right text-sm tabular-nums outline-none focus:ring-2 focus:ring-ring"
        />
        <Button className="flex-1 rounded-full" onClick={() => { sfx.coin(); onInvest(amt); }} disabled={available <= 0 || amt > available}>
          Invest
        </Button>
      </div>
    </div>
  );
}

function ProsConsModal({ asset, onClose }: { asset: Asset; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border bg-card p-6 shadow-glow">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent">
              <asset.Icon className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{asset.risk} risk</div>
              <h2 className="text-2xl">{asset.title}</h2>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full p-1 hover:bg-accent" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-success/10 p-4">
            <div className="mb-2 flex items-center gap-2 font-semibold text-success">
              <Check className="h-4 w-4" /> Pros
            </div>
            <ul className="space-y-2 text-sm">
              {asset.pros.map((p) => (
                <li key={p} className="flex gap-2"><span className="text-success">+</span><span>{p}</span></li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-destructive/10 p-4">
            <div className="mb-2 flex items-center gap-2 font-semibold text-destructive">
              <X className="h-4 w-4" /> Cons
            </div>
            <ul className="space-y-2 text-sm">
              {asset.cons.map((c) => (
                <li key={c} className="flex gap-2"><span className="text-destructive">−</span><span>{c}</span></li>
              ))}
            </ul>
          </div>
        </div>

        <Button onClick={onClose} className="mt-5 w-full rounded-full">Got it</Button>
      </div>
    </div>
  );
}

function RiskMeter({ risk }: { risk: "Low" | "Medium" | "High" }) {
  const level = risk === "Low" ? 1 : risk === "Medium" ? 2 : 3;
  const tone = risk === "Low" ? "bg-success" : risk === "Medium" ? "bg-gradient-honey" : "bg-destructive";
  return (
    <div className="mt-1 space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= level ? tone : "bg-muted"}`} />
        ))}
      </div>
      <div className="text-[11px] font-semibold tabular-nums">{risk}</div>
    </div>
  );
}
